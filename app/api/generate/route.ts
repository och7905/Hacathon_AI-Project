import { NextRequest, NextResponse } from "next/server";
import { buildFallbackPrescription } from "@/lib/fallbackPrescription";
import {
  DaejeonContextData,
  MarketingPrescription,
  StoreProfile,
  TrendTrigger,
} from "@/types/marketing";

interface GenerateRequestBody {
  store: StoreProfile;
  trend: TrendTrigger;
  daejeonContext: DaejeonContextData;
}

/**
 * Model Fallback Chain (Google AI Studio v1beta verified live models):
 * 1순위: gemini-3.5-flash-lite (초고속·경량 실시간 응답)
 * 2순위: gemini-flash-lite-latest
 * 3순위: gemini-3.6-flash
 * 4순위: gemini-3.5-flash
 */
const GEMINI_MODELS = [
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

function isValidPrescription(data: unknown): data is MarketingPrescription {
  if (!data || typeof data !== "object") return false;
  const obj = data as Record<string, unknown>;

  if (typeof obj.alertTitle !== "string" || typeof obj.whyNow !== "string") {
    return false;
  }

  const offer = obj.recommendedOffer as Record<string, unknown> | undefined;
  if (
    !offer ||
    typeof offer.menuOrEvent !== "string" ||
    typeof offer.executionTip !== "string"
  ) {
    return false;
  }

  const reels = obj.reelsGuide as Record<string, unknown> | undefined;
  if (
    !reels ||
    typeof reels.concept !== "string" ||
    typeof reels.audioStyle !== "string" ||
    !Array.isArray(reels.cuts) ||
    reels.cuts.length < 3
  ) {
    return false;
  }

  const cutsValid = reels.cuts.every(
    (c) =>
      c &&
      typeof c === "object" &&
      typeof (c as Record<string, unknown>).time === "string" &&
      typeof (c as Record<string, unknown>).shot === "string" &&
      typeof (c as Record<string, unknown>).caption === "string"
  );
  if (!cutsValid) return false;

  const copy = obj.copyPasteTexts as Record<string, unknown> | undefined;
  if (
    !copy ||
    typeof copy.instagramCaption !== "string" ||
    typeof copy.storePopText !== "string"
  ) {
    return false;
  }

  return true;
}

function buildPrompt(
  store: StoreProfile,
  trend: TrendTrigger,
  daejeonContext: DaejeonContextData
): string {
  return `당신은 대전광역시 소상공인 전담 AI 로컬 마케팅 닥터입니다.
추상적이거나 뻔한 조언("SNS 홍보를 강화하세요", "친절한 서비스를 제공하세요" 등)은 절대 쓰지 마세요.
사장님이 오늘 당장 매장에서 실행할 수 있는 초구체적 게릴라 오퍼, 15초 릴스/쇼츠 촬영 콘티, 바로 복붙 가능한 인스타 본문과 손글씨 POP 문구를 JSON으로만 작성하세요.

[매장 정보]
- 가게 이름: ${store.name}
- 위치/상권: ${store.location}
- 업종: ${store.category}
- 주력 메뉴: ${store.mainMenu}
- 가게 특징 및 타겟: ${store.features}

[발생한 실시간 트렌드]
- 시나리오: ${trend.numberLabel} - ${trend.title}
- 유형/지역: ${trend.category} / ${trend.area}
- 상황 설명: ${trend.summary}
- 핵심 타겟층: ${trend.targetAudience}
- 골든타임: ${trend.goldenTime}
- 관련 해시태그: ${trend.hashtags.join(", ")}

[대전 로컬 컨텍스트 참고]
${JSON.stringify(daejeonContext, null, 2)}

반드시 아래 JSON 스키마만 정확히 출력하세요 (마크다운 코드블록 없이 순수 JSON):
{
  "alertTitle": "스마트폰 푸시 알림용 후킹 제목 (공백 포함 35자 이내, 이모지 1~2개 포함)",
  "whyNow": "이 트렌드와 대전 로컬 맥락이 우리 가게와 왜 딱 맞는지 정확히 2문장 설명",
  "recommendedOffer": {
    "menuOrEvent": "오늘 바로 밀어야 할 추천 메뉴 또는 게릴라 이벤트명",
    "executionTip": "구체적인 실행 방법 (예: 조건, 할인 금액/혜택, 시간대, 안내 방식 포함)"
  },
  "reelsGuide": {
    "concept": "15초 숏폼 영상 핵심 컨셉 한 줄",
    "audioStyle": "추천 배경음 분위기 및 트렌드 음원 스타일",
    "cuts": [
      { "time": "0~3초", "shot": "촬영 구도 및 행동 지시", "caption": "화면에 넣을 자막" },
      { "time": "3~8초", "shot": "촬영 구도 및 행동 지시", "caption": "화면에 넣을 자막" },
      { "time": "8~15초", "shot": "촬영 구도 및 행동 지시", "caption": "화면에 넣을 자막" }
    ]
  },
  "copyPasteTexts": {
    "instagramCaption": "인스타그램/릴스 업로드용 본문 + 대전 로컬 해시태그 정확히 5개",
    "storePopText": "가게 입구나 테이블에 당장 써붙일 손글씨 POP 문구"
  }
}`;
}

function summarizeApiError(status: number, rawBody: string, model: string): string {
  try {
    const parsed = JSON.parse(rawBody) as {
      error?: { message?: string; status?: string };
    };
    const msg = parsed.error?.message ?? rawBody;
    if (status === 400 || status === 401 || status === 403) {
      return `${status} API 키 오류 (${msg.slice(0, 80)})`;
    }
    if (status === 404) {
      return `404 모델 에러 (${model})`;
    }
    if (status === 429) {
      return `429 할당량 초과 (${model})`;
    }
    if (status === 503) {
      return `503 일시 혼잡 (${model})`;
    }
    return `HTTP ${status} (${model}): ${msg.slice(0, 80)}`;
  } catch {
    return `HTTP ${status} (${model})`;
  }
}

async function callGeminiModel(
  model: string,
  apiKey: string,
  prompt: string
): Promise<MarketingPrescription> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.75,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      throw new Error(summarizeApiError(res.status, errBody, model));
    }

    const json = (await res.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{ text?: string; thought?: boolean }>;
        };
      }>;
    };

    const parts = json.candidates?.[0]?.content?.parts ?? [];
    const rawText =
      parts.find((p) => !p.thought && typeof p.text === "string")?.text ??
      parts.map((p) => p.text ?? "").join("");

    if (!rawText.trim()) {
      throw new Error(`빈 응답 (${model})`);
    }

    const cleaned = stripMarkdownAndExtractJson(rawText);
    let parsed: unknown;
    try {
      parsed = JSON.parse(cleaned);
    } catch (parseErr) {
      const msg =
        parseErr instanceof Error ? parseErr.message : "JSON parse error";
      throw new Error(`JSON 파싱 오류 (${model}: ${msg})`);
    }

    if (!isValidPrescription(parsed)) {
      throw new Error(`응답 스키마 불일치 (${model})`);
    }

    const chars = Array.from(parsed.alertTitle.trim());
    const alertTitle =
      chars.length <= 35
        ? parsed.alertTitle.trim()
        : `${chars.slice(0, 34).join("")}…`;

    return {
      ...parsed,
      alertTitle,
      reelsGuide: {
        ...parsed.reelsGuide,
        cuts: parsed.reelsGuide.cuts.slice(0, 3),
      },
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(request: NextRequest) {
  let body: GenerateRequestBody | null = null;

  try {
    body = (await request.json()) as GenerateRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body" },
      { status: 400 }
    );
  }

  if (!body?.store || !body?.trend || !body?.daejeonContext) {
    return NextResponse.json(
      { error: "store, trend, daejeonContext are required" },
      { status: 400 }
    );
  }

  const { store, trend, daejeonContext } = body;
  const rawKey = process.env.GEMINI_API_KEY;
  const apiKey = rawKey?.trim().replace(/^["']|["']$/g, "");

  if (!apiKey || apiKey === "여기에_복사한_키") {
    const reason = "GEMINI_API_KEY 누락 또는 기본값 미교체";
    console.error("[/api/generate] Fallback activated:", reason);
    const fallback = buildFallbackPrescription(store, trend);
    return NextResponse.json(fallback, {
      status: 200,
      headers: {
        "X-AI-Source": "fallback",
        "X-AI-Error": encodeURIComponent(reason),
      },
    });
  }

  const prompt = buildPrompt(store, trend, daejeonContext);
  const errors: string[] = [];

  for (let i = 0; i < GEMINI_MODELS.length; i++) {
    const model = GEMINI_MODELS[i];
    try {
      const prescription = await callGeminiModel(model, apiKey, prompt);
      return NextResponse.json(prescription, {
        status: 200,
        headers: {
          "X-AI-Source": "gemini",
          "X-AI-Model": model,
        },
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.name === "AbortError"
            ? `시간 초과 (${model})`
            : err.message
          : `알 수 없는 오류 (${model})`;
      errors.push(msg);
      const nextModel = GEMINI_MODELS[i + 1];
      console.error(
        `[/api/generate] Model ${model} failed (${msg})${
          nextModel ? ` -> retrying ${nextModel}` : ""
        }`
      );
    }
  }

  const combinedReason = errors.join(" / ");
  const finalReason =
    combinedReason.length > 140
      ? `${combinedReason.slice(0, 139)}…`
      : combinedReason || "Gemini API 호출 실패";
  console.error("[/api/generate] All Gemini models failed -> Fallback:", errors);

  const fallback = buildFallbackPrescription(store, trend);
  return NextResponse.json(fallback, {
    status: 200,
    headers: {
      "X-AI-Source": "fallback",
      "X-AI-Error": encodeURIComponent(finalReason),
    },
  });
}
