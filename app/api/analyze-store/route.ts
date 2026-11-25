import { NextRequest, NextResponse } from "next/server";
import { StoreProfile } from "@/types/marketing";

interface AnalyzeStoreRequest {
  urlOrName?: string;
  storeQuery?: string;
}

interface KakaoPlaceDocument {
  place_name: string;
  address_name: string;
  road_address_name: string;
  category_name: string;
  category_group_code?: string;
  category_group_name: string;
  phone?: string;
  place_url?: string;
}

const ALLOWED_GROUP_CODES = new Set(["FD6", "CE7", "CS2"]);
const ALLOWED_CATEGORY_KEYWORDS = [
  "음식점",
  "카페",
  "간식",
  "술집",
  "베이커리",
  "디저트",
  "식당",
] as const;
const BLOCKED_CATEGORY_KEYWORDS = [
  "학원",
  "학교",
  "교육",
  "병원",
  "의원",
  "약국",
  "관공서",
  "은행",
  "아파트",
] as const;

const NON_SMALL_BUSINESS_MESSAGE =
  "소상공인 매장(음식점·카페·소매점)만 등록할 수 있습니다. 매장명을 다시 확인해 주세요!";

const ANALYZE_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-3.6-flash",
  "gemini-3.5-flash",
] as const;

const URL_BLOCKED_MESSAGE =
  "URL 링크는 네이버 보안 정책상 직접 조회가 불가합니다. '가게 이름 + 동네'(예: 대흥동 성심당)를 입력해 주세요!";

interface DistrictRule {
  keywords: string[];
  location: string;
  areaContext: string;
}

const DAEJEON_DISTRICT_RULES: DistrictRule[] = [
  {
    keywords: ["소제동", "대동", "자양동", "가오동", "용운동", "판암", "동구"],
    location: "동구 (대전역·소제동·용운동 상권)",
    areaContext: "대전역 여행객과 대학가(대전대·우송대)·주거지 단골 유입이 활발한 상권",
  },
  {
    keywords: ["은행동", "대흥동", "선화동", "부사동", "중촌동", "오류동", "중구"],
    location: "중구 (은행동·대흥동 원도심)",
    areaContext: "성심당 빵지순례 관광객과 원도심 데이트·야구팬 방문이 집중되는 상권",
  },
  {
    keywords: ["둔산동", "탄방동", "갈마동", "월평동", "관저동", "도안", "서구"],
    location: "서구 (둔산동·갈마동 상권)",
    areaContext: "직장인 오피스 점심·퇴근 모임과 2030 트렌드 소비가 활발한 핵심 상권",
  },
  {
    keywords: ["궁동", "봉명동", "어은동", "죽동", "전민동", "노은", "반석", "유성구", "유성"],
    location: "유성구 (궁동·봉명동 상권)",
    areaContext: "충남대·KAIST 대학가와 유성온천·갑천 산책객 수요가 어우러진 상권",
  },
  {
    keywords: ["송촌동", "신탄진", "중리동", "오정동", "법동", "대덕구"],
    location: "대덕구 (송촌동·신탄진 상권)",
    areaContext: "단골 주민과 인근 직장인·가족 단위 외식 고객 비중이 높은 생활 밀착 상권",
  },
];

function stripMarkdownAndExtractJson(raw: string): string {
  const withoutFences = raw
    .replace(/```(?:json)?\s*/gi, "")
    .replace(/```/g, "")
    .trim();

  const firstBrace = withoutFences.indexOf("{");
  const lastBrace = withoutFences.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return withoutFences.slice(firstBrace, lastBrace + 1);
  }
  return withoutFences;
}

function isValidStoreProfile(data: unknown): data is StoreProfile {
  if (!data || typeof data !== "object") return false;
  const o = data as Record<string, unknown>;
  return (
    typeof o.name === "string" &&
    o.name.trim().length > 0 &&
    typeof o.location === "string" &&
    o.location.trim().length > 0 &&
    typeof o.category === "string" &&
    o.category.trim().length > 0 &&
    typeof o.mainMenu === "string" &&
    o.mainMenu.trim().length > 0 &&
    typeof o.features === "string" &&
    o.features.trim().length > 0
  );
}

function summarizeError(status: number, bodyText: string, model: string): string {
  try {
    const parsed = JSON.parse(bodyText) as { error?: { message?: string } };
    const msg = parsed.error?.message ?? bodyText;
    if (status === 429) return `429 할당량 초과 (${model})`;
    if (status === 404) return `404 모델 미지원 (${model})`;
    if (status === 401 || status === 403) return `${status} API 키 권한 오류`;
    return `HTTP ${status} (${model}): ${msg.slice(0, 90)}`;
  } catch {
    return `HTTP ${status} (${model})`;
  }
}

function hasBlockedCategory(place: KakaoPlaceDocument): boolean {
  const catText = `${place.category_name ?? ""} ${place.category_group_name ?? ""}`;
  return BLOCKED_CATEGORY_KEYWORDS.some((kw) => catText.includes(kw));
}

function isValidSmallBusinessPlace(place: KakaoPlaceDocument): boolean {
  if (hasBlockedCategory(place)) return false;
  if (place.category_group_code && ALLOWED_GROUP_CODES.has(place.category_group_code)) {
    return true;
  }
  const catName = place.category_name ?? "";
  return ALLOWED_CATEGORY_KEYWORDS.some((kw) => catName.includes(kw));
}

type KakaoSearchResult =
  | { status: "found"; place: KakaoPlaceDocument }
  | { status: "blocked" }
  | { status: "error" };

async function queryKakaoKeyword(
  storeQuery: string,
  restApiKey: string,
  categoryGroupCode?: "FD6" | "CE7"
): Promise<KakaoPlaceDocument[] | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const categoryParam = categoryGroupCode
      ? `&category_group_code=${categoryGroupCode}`
      : "";
    const endpoint = `https://dapi.kakao.com/v2/local/search/keyword.json?query=${encodeURIComponent(
      storeQuery
    )}&size=10${categoryParam}`;

    const res = await fetch(endpoint, {
      method: "GET",
      signal: controller.signal,
      headers: {
        Authorization: `KakaoAK ${restApiKey}`,
      },
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      console.error(
        `[/api/analyze-store] Kakao Local API HTTP ${res.status}:`,
        errBody.slice(0, 150)
      );
      return null;
    }

    const data = (await res.json()) as {
      documents?: KakaoPlaceDocument[];
    };
    return data.documents ?? [];
  } catch (err) {
    console.error(
      "[/api/analyze-store] Kakao Local API error:",
      err instanceof Error ? err.message : err
    );
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchKakaoPlace(
  storeQuery: string,
  restApiKey: string
): Promise<KakaoSearchResult> {
  const docs = await queryKakaoKeyword(storeQuery, restApiKey);
  if (docs === null) {
    return { status: "error" };
  }

  // If the primary match itself is explicitly a blocked non-target institution (academy, school, hospital, bank, apt, gov)
  if (docs.length > 0 && hasBlockedCategory(docs[0])) {
    return { status: "blocked" };
  }

  const validFromGeneral = docs.find(isValidSmallBusinessPlace);
  if (validFromGeneral) {
    return { status: "found", place: validFromGeneral };
  }

  // Fallback priority lookup explicitly scoped to FD6 (음식점) and CE7 (카페)
  const [fd6Docs, ce7Docs] = await Promise.all([
    queryKakaoKeyword(storeQuery, restApiKey, "FD6"),
    queryKakaoKeyword(storeQuery, restApiKey, "CE7"),
  ]);

  const combinedPriority = [...(fd6Docs ?? []), ...(ce7Docs ?? [])];
  const validFromPriority = combinedPriority.find(isValidSmallBusinessPlace);
  if (validFromPriority) {
    return { status: "found", place: validFromPriority };
  }

  return { status: "blocked" };
}

function formatKakaoLocation(place: KakaoPlaceDocument): string {
  const jibun = place.address_name?.trim() ?? "";
  const road = place.road_address_name?.trim() ?? "";

  const guDongMatch = jibun.match(
    /(동구|중구|서구|유성구|대덕구)\s+([가-힣0-9]+동)/
  );
  const cleanRoad = road.replace(/^대전광역시\s*/, "").replace(/^대전\s*/, "").trim();

  if (guDongMatch && cleanRoad) {
    const shortRoad = cleanRoad.replace(
      new RegExp(`^${guDongMatch[1]}\\s*`),
      ""
    );
    return `${guDongMatch[1]} ${guDongMatch[2]} (${shortRoad})`;
  }
  return cleanRoad || jibun.replace(/^대전광역시\s*/, "").trim() || "대전";
}

function formatKakaoCategory(place: KakaoPlaceDocument): string {
  const parts = (place.category_name || "")
    .split(">")
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[1]}·${parts[parts.length - 1]}`.replace(
      /^(.+)·\1$/,
      "$1"
    );
  }
  return place.category_group_name || parts[0] || "로컬 매장";
}

function inferMenusAndFeaturesForCategory(
  categoryText: string,
  locationText: string,
  storeName: string
): { mainMenu: string; features: string } {
  const lower = `${categoryText} ${storeName}`.toLowerCase();
  const matchedRule = DAEJEON_DISTRICT_RULES.find((r) =>
    r.keywords.some((kw) => locationText.includes(kw))
  );
  const areaContext =
    matchedRule?.areaContext ??
    "지역 단골과 인근 방문객 유입이 꾸준한 대전 로컬 상권";

  if (lower.includes("성심당")) {
    return {
      mainMenu: "튀김소보로, 판타롱부추빵, 계절 시루 케이크",
      features: `전국 빵지순례 관광객과 주말 오픈런 대기가 이어지는 대전 대표 베이커리 · ${areaContext}`,
    };
  }
  if (lower.includes("카페") || lower.includes("커피") || lower.includes("디저트")) {
    return {
      mainMenu: "아메리카노, 시그니처 크림 라떼, 수제 디저트",
      features: `${locationText} 인근 감성 휴식·카공·데이트 수요에 맞춘 로스터리/디저트 카페 · ${areaContext}`,
    };
  }
  if (lower.includes("칼국수") || lower.includes("국수")) {
    return {
      mainMenu: "얼큰 칼국수, 손만두·수육",
      features: `따끈한 국물과 푸짐한 인심으로 점심·저녁 및 비 오는 날 방문율이 높은 한식 매장 · ${areaContext}`,
    };
  }
  if (lower.includes("한식") || lower.includes("국밥") || lower.includes("백반")) {
    return {
      mainMenu: "대표 국밥·정식 메뉴, 수제 밑반찬",
      features: `인근 직장인·주민 단골 비중이 높고 재방문율이 탄탄한 한식 전문점 · ${areaContext}`,
    };
  }
  if (lower.includes("양식") || lower.includes("이탈리아") || lower.includes("파스타") || lower.includes("브런치")) {
    return {
      mainMenu: "시그니처 파스타, 수제 리조또·브런치 플레이트",
      features: `감각적인 플레이팅으로 2030 데이트·모임 인증샷 수요가 높은 양식 매장 · ${areaContext}`,
    };
  }
  if (lower.includes("일식") || lower.includes("라멘") || lower.includes("초밥") || lower.includes("돈가스")) {
    return {
      mainMenu: "시그니처 덮밥·라멘, 바삭한 카츠 정식",
      features: `1인 혼밥부터 커플 식사까지 깔끔하게 즐기기 좋은 일식 매장 · ${areaContext}`,
    };
  }
  if (lower.includes("호프") || lower.includes("주점") || lower.includes("맥주") || lower.includes("술집") || lower.includes("펍")) {
    return {
      mainMenu: "시그니처 안주 플래터, 수제맥주·하이볼",
      features: `저녁 퇴근 모임과 2차 뒤풀이 고객이 몰리는 활기찬 주점 · ${areaContext}`,
    };
  }
  if (lower.includes("빵") || lower.includes("제과") || lower.includes("베이커리")) {
    return {
      mainMenu: "갓 구운 시그니처 소금빵, 식사빵·구움과자",
      features: `포장·간식 수요와 주말 나들이객 방문이 활발한 베이커리 · ${areaContext}`,
    };
  }

  return {
    mainMenu: `${storeName} 대표 시그니처 메뉴`,
    features: `${locationText}에 실제 등록된 '${storeName}'(${categoryText}) · ${areaContext}`,
  };
}

function buildSmartAutoFillStore(
  storeQuery: string,
  kakaoPlace: KakaoPlaceDocument | null
): StoreProfile {
  if (kakaoPlace) {
    const location = formatKakaoLocation(kakaoPlace);
    const category = formatKakaoCategory(kakaoPlace);
    const { mainMenu, features } = inferMenusAndFeaturesForCategory(
      `${kakaoPlace.category_name} ${category}`,
      location,
      kakaoPlace.place_name
    );

    return {
      name: kakaoPlace.place_name,
      location,
      category,
      mainMenu,
      features,
    };
  }

  const trimmed = storeQuery.trim();
  const tokens = trimmed.split(/\s+/);

  let matchedRule: DistrictRule | null = null;
  let specificDong = "";

  for (const rule of DAEJEON_DISTRICT_RULES) {
    for (const kw of rule.keywords) {
      if (trimmed.includes(kw)) {
        matchedRule = rule;
        if (
          kw.endsWith("동") ||
          kw === "신탄진" ||
          kw === "판암" ||
          kw === "도안" ||
          kw === "노은" ||
          kw === "반석"
        ) {
          specificDong = kw;
        }
        break;
      }
    }
    if (matchedRule) break;
  }

  const locationPrefixes = new Set([
    "대전",
    "대전시",
    "대전광역시",
    "동구",
    "중구",
    "서구",
    "유성구",
    "대덕구",
    "유성",
    ...DAEJEON_DISTRICT_RULES.flatMap((r) => r.keywords),
  ]);

  const nonLocationTokens = tokens.filter((t) => !locationPrefixes.has(t));
  const cleanName =
    nonLocationTokens.length > 0 ? nonLocationTokens.join(" ") : trimmed;

  const districtGu = matchedRule ? matchedRule.location.split(" ")[0] : "중구";
  const location = specificDong
    ? `${districtGu} ${specificDong}`
    : matchedRule
      ? matchedRule.location
      : "대전 중구 은행동·대흥동";

  const { mainMenu, features } = inferMenusAndFeaturesForCategory(
    trimmed,
    location,
    cleanName
  );

  return {
    name: cleanName,
    location,
    category: "로컬 매장",
    mainMenu,
    features,
  };
}

async function callGeminiWithKakaoPlace(
  model: string,
  apiKey: string,
  storeQuery: string,
  kakaoPlace: KakaoPlaceDocument | null
): Promise<StoreProfile> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  const kakaoSection = kakaoPlace
    ? `[카카오 로컬 API 실제 조회 결과 — 아래 실제 가게명·주소·업종을 최우선 기준으로 사용하세요]
- 실제 가게 이름(place_name): ${kakaoPlace.place_name}
- 실제 도로명 주소(road_address_name): ${kakaoPlace.road_address_name || "(없음)"}
- 실제 지번 주소(address_name): ${kakaoPlace.address_name || "(없음)"}
- 실제 업종 카테고리(category_name): ${kakaoPlace.category_name} (${kakaoPlace.category_group_name})`
    : `[카카오 로컬 검색 결과 없음 — 입력된 검색어("${storeQuery}")를 기반으로 대전 상권 지식을 활용해 분석하세요]`;

  const prompt = `당신은 카카오 로컬 검색 데이터를 바탕으로 대전 소상공인 매장 프로필을 정밀 구조화하는 AI 매장 분석가입니다.

[사용자 입력 검색어]
${storeQuery}

${kakaoSection}

임무:
위 실제 매장 정보(가게명, 주소, 업종 카테고리)를 바탕으로, 해당 실제 업종과 대전 상권 특성에 맞는 대표 메뉴와 매장 특징을 자연스럽게 요약해 아래 순수 JSON으로만 응답하세요.
요구사항:
1. "name": 카카오 결과의 실제 가게 이름(place_name)을 그대로 사용하세요.
2. "location": 실제 주소의 행정 구/동과 도로명 주소를 간결히 조합하세요 (예: "동구 용운동 (대학로50번길 22-7)").
3. "category": 실제 카테고리(category_name)를 깔끔하게 정리하세요 (예: "카페·커피전문점", "한식·칼국수").
4. "mainMenu": 해당 실제 업종과 매장에 어울리는 대표 메뉴 2~3가지 (쉼표로 구분).
5. "features": 해당 동네/상권 특성(대학가, 역세권, 원도심, 오피스 등)과 업종 분위기에 맞는 손님 타겟 및 매장 특징 요약 (1~2문장).

반드시 마크다운 코드블록 없이 순수 JSON 객체만 출력하세요:
{
  "name": "실제 가게 이름",
  "location": "실제 대전 위치/주소",
  "category": "실제 업종",
  "mainMenu": "대표 메뉴 2~3가지",
  "features": "상권 특성, 매장 분위기 및 타겟층 요약"
}`;

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.25,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(summarizeError(res.status, errText, model));
    }

    const json = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string; thought?: boolean }> };
      }>;
    };

    const parts = json.candidates?.[0]?.content?.parts ?? [];
    const rawText =
      parts.find((p) => !p.thought && typeof p.text === "string")?.text ??
      parts.map((p) => p.text ?? "").join("");

    if (!rawText.trim()) {
      throw new Error(`빈 응답 (${model})`);
    }

    const parsed: unknown = JSON.parse(stripMarkdownAndExtractJson(rawText));
    if (!isValidStoreProfile(parsed)) {
      throw new Error(`응답 스키마 불일치 (${model})`);
    }

    return {
      name: kakaoPlace ? kakaoPlace.place_name : parsed.name.trim(),
      location: parsed.location.trim(),
      category: parsed.category.trim(),
      mainMenu: parsed.mainMenu.trim(),
      features: parsed.features.trim(),
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(request: NextRequest) {
  let body: AnalyzeStoreRequest | null = null;

  try {
    body = (await request.json()) as AnalyzeStoreRequest;
  } catch {
    return NextResponse.json(
      { error: "잘못된 요청 형식입니다." },
      { status: 400 }
    );
  }

  const storeQuery = (body?.urlOrName ?? body?.storeQuery ?? "").trim();
  if (!storeQuery) {
    return NextResponse.json(
      { error: "가게 이름과 동네를 입력해 주세요." },
      { status: 400 }
    );
  }

  if (/^https?:\/\//i.test(storeQuery)) {
    return NextResponse.json({ error: URL_BLOCKED_MESSAGE }, { status: 400 });
  }

  const kakaoRestKey = process.env.KAKAO_REST_API_KEY?.trim().replace(
    /^["']|["']$/g,
    ""
  );
  let kakaoPlace: KakaoPlaceDocument | null = null;

  if (kakaoRestKey) {
    const kakaoResult = await fetchKakaoPlace(storeQuery, kakaoRestKey);
    if (kakaoResult.status === "blocked") {
      return NextResponse.json(
        { error: NON_SMALL_BUSINESS_MESSAGE },
        { status: 400 }
      );
    }
    if (kakaoResult.status === "found") {
      kakaoPlace = kakaoResult.place;
    }
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim().replace(/^["']|["']$/g, "");
  if (apiKey && apiKey !== "여기에_복사한_키") {
    for (const model of ANALYZE_MODELS) {
      try {
        const store = await callGeminiWithKakaoPlace(
          model,
          apiKey,
          storeQuery,
          kakaoPlace
        );
        return NextResponse.json(store, {
          status: 200,
          headers: {
            "X-Analyze-Source": kakaoPlace ? "kakao+gemini" : "gemini",
            "X-Analyze-Model": model,
          },
        });
      } catch (err) {
        console.error(
          `[/api/analyze-store] Model ${model} failed:`,
          err instanceof Error ? err.message : err
        );
      }
    }
  }

  const smartStore = buildSmartAutoFillStore(storeQuery, kakaoPlace);
  return NextResponse.json(smartStore, {
    status: 200,
    headers: {
      "X-Analyze-Source": kakaoPlace ? "kakao-only" : "smart-autofill",
    },
  });
}
