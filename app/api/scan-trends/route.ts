import { NextRequest, NextResponse } from "next/server";
import { buildFallbackScanResult } from "@/lib/fallbackTrendScanner";
import {
  classifyStoreType,
  computeStoreTrendSynergy,
  isTrendCompatibleWithStore,
} from "@/lib/trendMatcher";
import {
  DaejeonContextData,
  ScannedTrendsResponse,
  StoreProfile,
  TrendTrigger,
} from "@/types/marketing";

interface ScanRequestBody {
  store: StoreProfile;
  daejeonContext: DaejeonContextData;
}

const SCAN_GEMINI_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-3.6-flash",
  "gemini-3.5-flash",
] as const;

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

async function fetchPublicDaejeonRssHeadlines(): Promise<string[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);

  try {
    const rssUrl =
      "https://news.google.com/rss/search?q=%EB%8C%80%EC%A0%84+%EC%83%81%EA%B6%8C+OR+%EB%8C%80%EC%A0%84+%EB%A7%9B%EC%A7%91+OR+%EC%87%BC%EC%B8%A0+%EC%9C%A0%ED%96%89&hl=ko&gl=KR&ceid=KR:ko";
    const res = await fetch(rssUrl, {
      signal: controller.signal,
      headers: { "User-Agent": "DaejeonMarketingDoctor/1.0" },
    });
    if (!res.ok) return [];

    const xml = await res.text();
    const titles: string[] = [];
    const regex =
      /<item>[\s\S]*?<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/g;
    let match: RegExpExecArray | null;
    while ((match = regex.exec(xml)) !== null && titles.length < 6) {
      const clean = match[1].replace(/<[^>]+>/g, "").trim();
      if (clean) titles.push(clean);
    }
    return titles;
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

function isValidTrendTrigger(
  t: unknown
): t is Omit<TrendTrigger, "id" | "numberLabel"> {
  if (!t || typeof t !== "object") return false;
  const o = t as Record<string, unknown>;
  return (
    typeof o.title === "string" &&
    typeof o.category === "string" &&
    typeof o.area === "string" &&
    typeof o.summary === "string" &&
    typeof o.targetAudience === "string" &&
    typeof o.goldenTime === "string" &&
    Array.isArray(o.hashtags)
  );
}

async function scanWithGemini(
  model: string,
  apiKey: string,
  store: StoreProfile,
  daejeonContext: DaejeonContextData,
  rssHeadlines: string[]
): Promise<ScannedTrendsResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  const today = new Date().toISOString().slice(0, 10);
  const storeType = classifyStoreType(store);

  const categoryConstraint =
    storeType === "cafe_dessert"
      ? `[업종 엄격 제한 - 카페·디저트 매장]
- 현재 매장은 카페/베이커리/디저트 업종입니다.
- 반드시 카페·디저트·음료·휴식 공간·빵지순례·디저트 밈 등 카페 업종과 100% 어울리는 트렌드를 포함하고 그것을 "matchedIndex"로 선택하세요. 국밥·해장·수육·술집 안주 트렌드는 절대 매칭하지 마세요.`
      : storeType === "pub_bar"
        ? `[업종 엄격 제한 - 주점·호프·펍 매장]
- 현재 매장은 주점/호프/요리주점 업종입니다.
- 반드시 야구 경기 뒤풀이, 퇴근 후 회식·소모임, 하이볼·수제맥주, 비 오는 날 실내 모임 트렌드를 포함하고 그것을 "matchedIndex"로 선택하세요. 두바이 쫀득 쿠키·카페·디저트 트렌드는 절대 매칭하지 마세요.`
        : `[업종 엄격 제한 - 한식·분식·국밥·식사 매장]
- 현재 매장은 '${store.category}'(주력 메뉴: '${store.mainMenu}') 식사/외식 업종입니다.
- 절대 '두바이 쫀득 쿠키', '디저트 반갈샷', '카페 신상 음료', '빵지순례' 같은 카페·디저트 트렌드를 이 매장에 매칭하지 마세요!
- 대신 '비 오는 날·추운 날 따끈한 국물/국밥', '야구 경기 직후 식사·뒤풀이', '대학가·직장인 가성비 점심·해장', '로컬 노포·오픈런 맛집' 등 식사·외식·날씨·스포츠 트렌드를 반드시 생성하고 "matchedIndex"로 선택하세요.`;

  const rssSection =
    rssHeadlines.length > 0
      ? `[방금 수집된 공개 뉴스·트렌드 헤드라인]\n${rssHeadlines
          .map((h, i) => `${i + 1}. ${h}`)
          .join("\n")}`
      : `[공개 RSS 미연결 상태 - 오늘(${today}) 계절감·SNS 유행·대전 상권 데이터를 기반으로 실시간 탐지 시뮬레이션 생성]`;

  const prompt = `당신은 대한민국 SNS(유튜브 쇼츠, 인스타그램 릴스) 급상승 키워드와 대전 지역 상권·문화·날씨 이슈를 실시간으로 수집하고 매장에 최적 매칭하는 AI 트렌드 스캐너입니다.

오늘 날짜: ${today}
${rssSection}

[현재 타겟 매장]
- 가게 이름: ${store.name}
- 위치/상권: ${store.location}
- 업종: ${store.category}
- 주력 메뉴: ${store.mainMenu}
- 특징: ${store.features}

${categoryConstraint}

[대전 로컬 컨텍스트]
${JSON.stringify(daejeonContext.culturalKeywords)}

임무:
1. 오늘(${today}) 기준 대한민국 SNS 숏폼 유행 및 대전 최신 계절·문화·상권 이슈 5가지를 수집해 "candidates" 배열(정확히 5개)로 작성하세요.
2. 5개 중 현재 타겟 매장의 **업종(${store.category})**과 **주력 메뉴(${store.mainMenu})**, **위치(${store.location})**에 가장 적합하고 시너지가 높은 1개를 골라 "matchedIndex"(0~4 정수)와 "matchReason"(1~2문장 선정 이유)을 작성하세요.

반드시 아래 순수 JSON 형식으로만 응답하세요:
{
  "candidates": [
    {
      "title": "트렌드 제목 (28자 이내)",
      "category": "트렌드 분야 (예: 계절 날씨·식사, 대전 상권 이슈, 스포츠 뒤풀이)",
      "area": "관련 대전 지역 (예: 중구 은행동, 유성구 궁동, 대전 전역)",
      "summary": "트렌드 핵심 요약 1~2문장",
      "targetAudience": "핵심 타겟층",
      "goldenTime": "추천 골든타임",
      "hashtags": ["#해시태그1", "#해시태그2", "#해시태그3"]
    }
  ],
  "matchedIndex": 0,
  "matchReason": "이 트렌드가 왜 현재 매장의 업종·주력메뉴·위치와 가장 시너지가 높은지 1~2문장 설명"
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
          temperature: 0.65,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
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
      throw new Error("Empty scan response");
    }

    const parsed = JSON.parse(stripMarkdownAndExtractJson(rawText)) as {
      candidates?: unknown[];
      matchedIndex?: number;
      matchReason?: string;
    };

    if (
      !Array.isArray(parsed.candidates) ||
      parsed.candidates.length < 3 ||
      !parsed.candidates.every(isValidTrendTrigger) ||
      typeof parsed.matchReason !== "string"
    ) {
      throw new Error("Invalid scan schema");
    }

    const normalizedCandidates: TrendTrigger[] = parsed.candidates
      .slice(0, 5)
      .map((c, idx) => ({
        id: `auto-scan-${Date.now()}-${idx}`,
        numberLabel: "자동 탐지",
        title: c.title,
        category: c.category,
        area: c.area,
        summary: c.summary,
        targetAudience: c.targetAudience,
        goldenTime: c.goldenTime,
        hashtags: c.hashtags.slice(0, 4),
      }));

    // Strictly enforce store-category compatibility on the chosen matchedIndex
    let safeIdx =
      typeof parsed.matchedIndex === "number" &&
      parsed.matchedIndex >= 0 &&
      parsed.matchedIndex < normalizedCandidates.length
        ? parsed.matchedIndex
        : 0;

    if (!isTrendCompatibleWithStore(normalizedCandidates[safeIdx], store)) {
      const compatibleScored = normalizedCandidates
        .map((c, idx) => ({
          idx,
          score: computeStoreTrendSynergy(c, store),
          compatible: isTrendCompatibleWithStore(c, store),
        }))
        .filter((entry) => entry.compatible)
        .sort((a, b) => b.score - a.score);

      if (compatibleScored.length > 0) {
        safeIdx = compatibleScored[0].idx;
      } else {
        // None of the AI candidates matched the store's business type; use curated strict pool
        return buildFallbackScanResult(store, rssHeadlines);
      }
    }

    return {
      scannedAt: new Date().toISOString(),
      scanSource: rssHeadlines.length > 0 ? "rss+gemini" : "gemini",
      candidates: normalizedCandidates,
      matchedTrend: normalizedCandidates[safeIdx],
      matchReason: parsed.matchReason,
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(request: NextRequest) {
  let body: ScanRequestBody | null = null;

  try {
    body = (await request.json()) as ScanRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body" },
      { status: 400 }
    );
  }

  if (!body?.store || !body?.daejeonContext) {
    return NextResponse.json(
      { error: "store and daejeonContext are required" },
      { status: 400 }
    );
  }

  const { store, daejeonContext } = body;
  const rssHeadlines = await fetchPublicDaejeonRssHeadlines();
  const apiKey = process.env.GEMINI_API_KEY?.trim().replace(/^["']|["']$/g, "");

  if (apiKey && apiKey !== "여기에_복사한_키") {
    for (const model of SCAN_GEMINI_MODELS) {
      try {
        const result = await scanWithGemini(
          model,
          apiKey,
          store,
          daejeonContext,
          rssHeadlines
        );
        return NextResponse.json(result, { status: 200 });
      } catch (err) {
        console.error(
          `[/api/scan-trends] Model ${model} failed:`,
          err instanceof Error ? err.message : err
        );
      }
    }
  }

  const fallbackResult = buildFallbackScanResult(store, rssHeadlines);
  return NextResponse.json(fallbackResult, { status: 200 });
}
