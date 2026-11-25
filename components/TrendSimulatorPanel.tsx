"use client";

import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Hash,
  Loader2,
  MapPin,
  Radar,
  Radio,
  Sparkles,
  Users,
} from "lucide-react";
import { TREND_TRIGGERS } from "@/data/mockData";
import {
  ScannedTrendsResponse,
  StoreProfile,
  TrendTrigger,
} from "@/types/marketing";

const QUICK_CUSTOM_KEYWORDS = [
  "#대전0시축제개막",
  "#두바이쫀득쿠키열풍",
  "#꿈돌이라면출시",
] as const;

const AUTO_SCAN_LOGS = [
  { step: 1, text: "1. 유튜브·인스타 급상승 키워드 수집 중..." },
  { step: 2, text: "2. 대전 지역 상권 이슈 교차 검증 중..." },
  { step: 3, text: "3. 우리 가게 최적 트렌드 매칭 완료!" },
] as const;

interface TrendSimulatorPanelProps {
  storeProfile: StoreProfile;
  selectedTrendId: string | null;
  isGenerating: boolean;
  isAutoScanning: boolean;
  autoScanStep: 0 | 1 | 2 | 3;
  lastScanResult: ScannedTrendsResponse | null;
  lastDispatched: {
    trendId: string;
    storeName: string;
    source: "gemini" | "fallback";
    modelName?: string;
    errorReason?: string;
  } | null;
  onSelectTrend: (trendId: string) => void;
  onDispatchTrend: (trend: TrendTrigger) => void;
  onRunAutoScan: () => void;
}

export default function TrendSimulatorPanel({
  storeProfile,
  selectedTrendId,
  isGenerating,
  isAutoScanning,
  autoScanStep,
  lastScanResult,
  lastDispatched,
  onSelectTrend,
  onDispatchTrend,
  onRunAutoScan,
}: TrendSimulatorPanelProps) {
  const [customInput, setCustomInput] = useState("");
  const isBusy = isGenerating || isAutoScanning;

  const selectedTrend =
    TREND_TRIGGERS.find((item) => item.id === selectedTrendId) ?? null;

  const handleDispatchCustomTrend = () => {
    const trimmed = customInput.trim();
    if (!trimmed || isBusy) return;

    const matchedTags = trimmed.match(/#[^\s#]+/g) ?? [];
    const cleanedTitle = trimmed.replace(/^#/, "").trim();
    const shortTitle =
      cleanedTitle.length > 36
        ? `${cleanedTitle.slice(0, 35)}…`
        : cleanedTitle;

    const customTrend: TrendTrigger = {
      id: `custom-trend-${Date.now()}`,
      numberLabel: "직접 입력",
      title: shortTitle,
      category: "사용자 직접 입력",
      area: storeProfile.location,
      summary: trimmed,
      targetAudience: `${storeProfile.location} 일대 실시간 이슈 관심 고객층`,
      goldenTime: "지금 즉시 (실시간 이슈 발생)",
      hashtags:
        matchedTags.length > 0
          ? matchedTags.slice(0, 4)
          : ["#대전로컬트렌드", "#실시간이슈", "#대전핫플"],
    };

    onDispatchTrend(customTrend);
  };

  return (
    <aside className="flex w-full flex-col justify-between bg-slate-900 text-slate-100 lg:h-full lg:w-[40%] lg:border-r lg:border-slate-800">
      {/* Top Section: Header */}
      <div className="border-b border-slate-800/80 px-6 pt-5 pb-4 lg:px-7">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-800/70 px-3 py-1 text-xs font-medium text-indigo-300">
          <Radio className="h-3.5 w-3.5 animate-pulse text-emerald-400" />
          <span>Daejeon AI Local Marketing · Autonomous Radar</span>
        </div>

        <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
          🎯 발표 시연용: 실시간 트렌드 시뮬레이터
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-slate-400">
          AI가 SNS·대전 상권 이슈를 자동 탐지해 우리 가게에 딱 맞는 1개를
          골라 처방전까지 발송하거나, 아래 시나리오로 직접 테스트할 수 있습니다.
        </p>

        {/* Primary Auto-Detect & Match Button */}
        <button
          type="button"
          disabled={isBusy}
          onClick={onRunAutoScan}
          className={`mt-3.5 flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-xs font-extrabold tracking-tight shadow-lg transition-all sm:text-sm ${
            isAutoScanning
              ? "cursor-wait bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-emerald-950/50"
              : isGenerating
                ? "cursor-wait bg-slate-800 text-slate-400"
                : "bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-slate-950 shadow-emerald-950/50 hover:brightness-110 active:scale-[0.99]"
          }`}
        >
          {isAutoScanning ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>실시간 SNS·대전 이슈 자동 탐지 중...</span>
            </>
          ) : (
            <>
              <Radar className="h-4 w-4 shrink-0" />
              <span>📡 실시간 SNS·대전 이슈 자동 탐지 및 매칭 실행</span>
            </>
          )}
        </button>

        {/* Progressive Live Scan Logs & Matched Result */}
        {(isAutoScanning || autoScanStep > 0) && (
          <div className="mt-3 rounded-2xl border border-emerald-500/30 bg-slate-950/80 p-3 text-[11px]">
            <div className="space-y-1.5">
              {AUTO_SCAN_LOGS.map((logItem) => {
                if (autoScanStep < logItem.step) return null;
                const isDone =
                  autoScanStep > logItem.step ||
                  (!isAutoScanning && autoScanStep === 3);
                return (
                  <div
                    key={logItem.step}
                    className={`animate-toast-pop-up flex items-center gap-2 ${
                      isDone ? "text-emerald-300" : "font-semibold text-cyan-200"
                    }`}
                  >
                    {isDone ? (
                      <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    ) : (
                      <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-cyan-400" />
                    )}
                    <span>{logItem.text}</span>
                  </div>
                );
              })}
            </div>

            {lastScanResult && autoScanStep === 3 && (
              <div className="mt-2.5 border-t border-slate-800 pt-2.5">
                <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400">
                  <span>
                    탐지된 이슈 {lastScanResult.candidates.length}건 중{" "}
                    <strong className="text-emerald-300">최적 1건 매칭</strong>
                  </span>
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 font-medium text-slate-300">
                    {lastScanResult.scanSource === "curated-pool"
                      ? "실시간 풀 매칭"
                      : "실시간 AI 탐지"}
                  </span>
                </div>

                <div className="mt-1.5 flex flex-wrap gap-1">
                  {lastScanResult.candidates.map((cand) => {
                    const isMatch = cand.id === lastScanResult.matchedTrend.id;
                    return (
                      <span
                        key={cand.id}
                        className={`max-w-full truncate rounded-md px-2 py-0.5 text-[10px] ${
                          isMatch
                            ? "border border-emerald-400/50 bg-emerald-500/20 font-bold text-emerald-200"
                            : "bg-slate-900 text-slate-500"
                        }`}
                      >
                        {isMatch ? "★ " : ""}
                        {cand.title}
                      </span>
                    );
                  })}
                </div>

                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                  <strong className="text-emerald-300">매칭 근거:</strong>{" "}
                  {lastScanResult.matchReason}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Middle Section: Custom Input Box + 4 Vertical Trend Trigger Cards */}
      <div className="flex-1 overflow-y-auto px-6 py-4 lg:px-7">
        {/* Custom Trend Direct Input Box */}
        <div className="mb-5 rounded-2xl border border-indigo-500/35 bg-slate-800/75 p-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-bold text-white sm:text-sm">
              ✍️ 실시간 트렌드 / 이슈 직접 입력
            </h2>
            <span className="rounded-md bg-indigo-500/20 px-2 py-0.5 text-[10px] font-semibold text-indigo-300">
              커스텀 시연
            </span>
          </div>

          <textarea
            rows={2}
            value={customInput}
            disabled={isBusy}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="예: 대전 0시 축제 개막 인파 몰림, 요즘 유행하는 두바이 쫀득 쿠키 밈"
            className="mt-2.5 w-full resize-none rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-2 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-indigo-400 focus:outline-none disabled:opacity-60"
          />

          {/* Quick Example Keyword Chips */}
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-medium text-slate-400">
              빠른 예시:
            </span>
            {QUICK_CUSTOM_KEYWORDS.map((keyword) => (
              <button
                key={keyword}
                type="button"
                disabled={isBusy}
                onClick={() => setCustomInput(keyword)}
                className="rounded-full border border-slate-700 bg-slate-900/80 px-2.5 py-1 text-[10px] font-semibold text-indigo-200 transition hover:border-indigo-400/70 hover:bg-indigo-500/20 hover:text-white disabled:opacity-50"
              >
                {keyword}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={!customInput.trim() || isBusy}
            onClick={handleDispatchCustomTrend}
            className={`mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition-all ${
              isGenerating && !isAutoScanning
                ? "cursor-wait bg-indigo-600/80 text-white"
                : customInput.trim() && !isBusy
                  ? "bg-indigo-500 text-white shadow-md shadow-indigo-950/50 hover:bg-indigo-400 active:scale-[0.99]"
                  : "cursor-not-allowed border border-slate-700/80 bg-slate-900/70 text-slate-500"
            }`}
          >
            {isGenerating && !isAutoScanning ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>AI 마케팅 처방전 생성 중...</span>
              </>
            ) : (
              <span>⚡ 직접 입력한 트렌드로 AI 알림 발송</span>
            )}
          </button>
        </div>

        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
            로컬 트렌드 트리거 (4종)
          </span>
          <span className="text-xs text-slate-500">
            {selectedTrend
              ? `${selectedTrend.numberLabel} 활성화됨`
              : "시나리오를 선택하세요"}
          </span>
        </div>

        <div className="flex flex-col gap-3">
          {TREND_TRIGGERS.map((trend) => {
            const isSelected = selectedTrendId === trend.id;
            return (
              <button
                key={trend.id}
                type="button"
                disabled={isBusy}
                onClick={() => onSelectTrend(trend.id)}
                aria-pressed={isSelected}
                className={`group relative w-full rounded-2xl border p-4 text-left transition-all duration-200 ${
                  isSelected
                    ? "border-indigo-400 bg-slate-800 shadow-[0_0_0_1px_rgba(129,140,248,0.45),0_12px_28px_-10px_rgba(79,70,229,0.45)]"
                    : "border-slate-800 bg-slate-800/45 hover:border-slate-700 hover:bg-slate-800/80"
                } ${isBusy ? "cursor-wait opacity-75" : ""}`}
              >
                {/* Top Meta Row */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-bold ${
                        isSelected
                          ? "bg-indigo-500 text-white"
                          : "bg-slate-700/80 text-slate-300"
                      }`}
                    >
                      {trend.numberLabel}
                    </span>
                    <span className="rounded-md border border-slate-700 bg-slate-900/60 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                      {trend.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                      <MapPin className="h-3 w-3 text-slate-500" />
                      {trend.area}
                    </span>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                      isSelected
                        ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40"
                        : "bg-slate-900/70 text-slate-400 group-hover:text-slate-200"
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <CheckCircle2 className="h-3 w-3" />
                        활성 선택됨
                      </>
                    ) : (
                      <>
                        선택하기
                        <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                      </>
                    )}
                  </span>
                </div>

                {/* Title & Summary */}
                <h2 className="mt-2.5 text-sm font-bold text-white">
                  {trend.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {trend.summary}
                </p>

                {/* Structured Target, Golden Time & Hashtags */}
                <div
                  className={`mt-3 space-y-1.5 rounded-xl border px-3 py-2.5 text-[11px] transition-colors ${
                    isSelected
                      ? "border-indigo-500/30 bg-slate-900/80"
                      : "border-slate-800/90 bg-slate-900/50"
                  }`}
                >
                  <div className="flex items-start gap-1.5 text-slate-300">
                    <Users className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-400" />
                    <span>
                      <strong className="font-semibold text-slate-200">
                        핵심 타겟:
                      </strong>{" "}
                      {trend.targetAudience}
                    </span>
                  </div>
                  <div className="flex items-start gap-1.5 text-slate-300">
                    <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <span>
                      <strong className="font-semibold text-slate-200">
                        골든타임:
                      </strong>{" "}
                      {trend.goldenTime}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1 pt-0.5">
                    <Hash className="h-3 w-3 shrink-0 text-emerald-400" />
                    {trend.hashtags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-indigo-200"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dispatch Action Area + Bottom Store Status Bar */}
      <div className="border-t border-slate-800 bg-slate-950/75">
        <div className="px-6 pt-3.5 pb-3 lg:px-7">
          <button
            type="button"
            disabled={!selectedTrend || isBusy}
            onClick={() => selectedTrend && onDispatchTrend(selectedTrend)}
            className={`flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-bold transition-all sm:text-sm ${
              isGenerating
                ? "cursor-wait bg-indigo-600/80 text-white shadow-lg shadow-indigo-950/60"
                : selectedTrend && !isBusy
                  ? "bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-600 text-white shadow-lg shadow-indigo-950/60 hover:brightness-110 active:scale-[0.99]"
                  : "cursor-not-allowed border border-slate-800 bg-slate-900 text-slate-500"
            }`}
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>AI 마케팅 처방전 생성 중...</span>
              </>
            ) : (
              <span>🚀 선택한 트렌드로 AI 알림 발송하기</span>
            )}
          </button>

          {lastDispatched && !isBusy && (
            <div
              className={`mt-2.5 rounded-xl border px-3 py-2 text-[11px] ${
                lastDispatched.source === "gemini"
                  ? "border-emerald-500/30 bg-emerald-950/40 text-emerald-200"
                  : "border-amber-500/30 bg-amber-950/35 text-amber-200"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {lastDispatched.source === "gemini" ? (
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                  )}
                  <span>
                    <strong className="font-semibold text-white">
                      {lastDispatched.storeName}
                    </strong>
                    에 AI 푸시 알림을 발송했습니다!
                  </span>
                </div>
                <span
                  className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                    lastDispatched.source === "gemini"
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-amber-500/20 text-amber-300"
                  }`}
                >
                  {lastDispatched.source === "gemini"
                    ? `Gemini 실시간 (${lastDispatched.modelName ?? "flash"})`
                    : "시연 안전모드"}
                </span>
              </div>

              {lastDispatched.source === "fallback" &&
                lastDispatched.errorReason && (
                  <p className="mt-1 text-[10px] text-amber-300/90">
                    사유: {lastDispatched.errorReason}
                  </p>
                )}
            </div>
          )}
        </div>

        {/* Store Status Bar */}
        <div className="border-t border-slate-800/80 px-6 py-3 lg:px-7">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex min-w-0 items-center gap-2">
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </span>
              <span className="shrink-0 text-slate-400">선택 매장:</span>
              <span className="truncate font-bold text-white">
                {storeProfile.name}
              </span>
              <span className="shrink-0 rounded-md bg-indigo-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-300">
                {storeProfile.category}
              </span>
            </div>

            <div className="flex items-center gap-1.5 rounded-md bg-slate-800/80 px-2 py-1 text-[11px] text-slate-300">
              <Activity className="h-3 w-3 text-emerald-400" />
              <span className="max-w-[170px] truncate">
                {storeProfile.location}
              </span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
