"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Camera,
  Disc3,
  Heart,
  MapPin,
  MessageCircle,
  Music,
  Pause,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Tag,
} from "lucide-react";
import { AlertNotificationItem, StoreProfile } from "@/types/marketing";

interface ShortformPreviewPlayerProps {
  activeNotification: AlertNotificationItem | null;
  storeProfile: StoreProfile;
}

const TOTAL_DURATION_MS = 15000;
const SCENE_1_END_MS = 4000; // 0~4초: 후킹 컷
const SCENE_2_END_MS = 10000; // 4~10초: 메인 메뉴 클로즈업 컷

function formatClock(ms: number): string {
  const totalSec = Math.min(15, Math.floor(ms / 1000));
  return `00:${String(totalSec).padStart(2, "0")}`;
}

export default function ShortformPreviewPlayer({
  activeNotification,
  storeProfile,
}: ShortformPreviewPlayerProps) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [liked, setLiked] = useState(false);

  // Reset & autoplay whenever the selected prescription changes
  useEffect(() => {
    setElapsedMs(0);
    setIsPlaying(true);
  }, [activeNotification?.id]);

  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setElapsedMs((prev) => {
        const next = prev + 50;
        return next >= TOTAL_DURATION_MS ? 0 : next;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [isPlaying]);

  const currentScene: 1 | 2 | 3 =
    elapsedMs < SCENE_1_END_MS
      ? 1
      : elapsedMs < SCENE_2_END_MS
        ? 2
        : 3;

  const storeName = activeNotification?.storeName ?? storeProfile.name;
  const storeLocation =
    activeNotification?.storeLocation ?? storeProfile.location;
  const storeMainMenu =
    activeNotification?.storeMainMenu ?? storeProfile.mainMenu;

  const trendTitle =
    activeNotification?.trendTitle ?? "대전 로컬 실시간 상권 트렌드";
  const prescription = activeNotification?.prescription ?? null;

  const cuts = prescription?.reelsGuide.cuts ?? [
    {
      time: "0~3초",
      shot: "매장 입구 또는 시그니처 메뉴 클로즈업 줌인",
      caption: `${storeLocation}에서 지금 가장 주목받는 곳!`,
    },
    {
      time: "3~8초",
      shot: "45도 항공샷 / 김 모락모락 클로즈업 패닝",
      caption: `${storeMainMenu.split(",")[0]?.trim() || "대표 메뉴"}, 이 비주얼 실화? 🤤`,
    },
    {
      time: "8~15초",
      shot: "매장 전체 분위기 & 오늘의 혜택 안내 풀샷",
      caption: `${storeName}에서 오늘 바로 만나보세요!`,
    },
  ];

  const hashtags = useMemo(() => {
    const captionTags =
      prescription?.copyPasteTexts.instagramCaption.match(/#[^\s#]+/g) ?? [];
    if (captionTags.length > 0) return captionTags.slice(0, 4);
    if (activeNotification?.trendHashtags?.length) {
      return activeNotification.trendHashtags.slice(0, 4);
    }
    return ["#대전맛집", "#대전로컬핫플", `#${storeName.replace(/\s+/g, "")}`];
  }, [
    prescription?.copyPasteTexts.instagramCaption,
    activeNotification?.trendHashtags,
    storeName,
  ]);

  const audioStyle =
    prescription?.reelsGuide.audioStyle ??
    "경쾌하고 트렌디한 릴스/쇼츠 브이로그 BGM";

  const offerTitle =
    prescription?.recommendedOffer.menuOrEvent ??
    `${storeMainMenu.split(",")[0]?.trim() || "대표 메뉴"} 오늘의 스페셜 오퍼`;

  const offerTip =
    prescription?.recommendedOffer.executionTip ??
    `${storeLocation} 방문 고객 대상 오늘 한정 특별 혜택을 만나보세요!`;

  const seg1Progress = Math.min(100, (elapsedMs / SCENE_1_END_MS) * 100);
  const seg2Progress =
    elapsedMs <= SCENE_1_END_MS
      ? 0
      : Math.min(
          100,
          ((elapsedMs - SCENE_1_END_MS) / (SCENE_2_END_MS - SCENE_1_END_MS)) *
            100
        );
  const seg3Progress =
    elapsedMs <= SCENE_2_END_MS
      ? 0
      : Math.min(
          100,
          ((elapsedMs - SCENE_2_END_MS) / (TOTAL_DURATION_MS - SCENE_2_END_MS)) *
            100
        );

  const handleRestart = () => {
    setElapsedMs(0);
    setIsPlaying(true);
  };

  const sceneBgClass =
    currentScene === 1
      ? "from-slate-950 via-indigo-950 to-slate-900"
      : currentScene === 2
        ? "from-stone-950 via-amber-950/90 to-slate-950"
        : "from-indigo-950 via-violet-950 to-slate-950";

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-3.5 shadow-xs">
      {/* Player Section Header */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-rose-500 to-indigo-600 text-white">
            <Play className="h-3 w-3 fill-current" />
          </span>
          <div>
            <h3 className="text-xs font-bold text-slate-900">
              15초 숏폼 프리뷰 플레이어
            </h3>
            <p className="text-[10px] text-slate-500">
              AI 콘티 기반 릴스·쇼츠 자동 시뮬레이션
            </p>
          </div>
        </div>

        <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600">
          9:16 REELS
        </span>
      </div>

      {/* 9:16 Vertical Reels Player */}
      <div
        className={`relative mx-auto flex aspect-[9/16] w-[276px] flex-col justify-between overflow-hidden rounded-[28px] bg-gradient-to-br ${sceneBgClass} p-3.5 text-white shadow-[0_18px_40px_-12px_rgba(15,23,42,0.55)] ring-1 ring-white/15 transition-colors duration-500`}
      >
        {/* Decorative Ambient Glow */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -top-12 -right-10 h-44 w-44 rounded-full blur-3xl transition-colors duration-500 ${
            currentScene === 1
              ? "bg-indigo-500/30"
              : currentScene === 2
                ? "bg-amber-500/25"
                : "bg-fuchsia-500/30"
          }`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 -left-10 h-40 w-40 rounded-full bg-cyan-500/20 blur-3xl"
        />

        {/* Top HUD: 3-Segment Story Progress Bar + Controls */}
        <div className="relative z-10 space-y-2.5">
          {/* 3-Segment Progress Bar */}
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 1, pct: seg1Progress, jumpMs: 0 },
              { id: 2, pct: seg2Progress, jumpMs: SCENE_1_END_MS },
              { id: 3, pct: seg3Progress, jumpMs: SCENE_2_END_MS },
            ].map((seg) => (
              <button
                key={seg.id}
                type="button"
                aria-label={`Scene ${seg.id}로 이동`}
                onClick={() => setElapsedMs(seg.jumpMs)}
                className="h-1 overflow-hidden rounded-full bg-white/25 transition hover:bg-white/40"
              >
                <div
                  className="h-full rounded-full bg-white transition-[width] duration-75"
                  style={{ width: `${seg.pct}%` }}
                />
              </button>
            ))}
          </div>

          {/* Time & Playback Controls */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-bold tracking-tight text-white backdrop-blur-sm">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-400" />
                {formatClock(elapsedMs)} / 00:15
              </span>
              <span className="rounded-full bg-white/15 px-2 py-0.5 text-[9px] font-semibold text-indigo-100">
                SCENE 0{currentScene}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label={isPlaying ? "일시정지" : "재생"}
                onClick={() => setIsPlaying((prev) => !prev)}
                className="flex h-6 w-6 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition hover:bg-white/25"
              >
                {isPlaying ? (
                  <Pause className="h-3 w-3" />
                ) : (
                  <Play className="h-3 w-3 fill-current" />
                )}
              </button>
              <button
                type="button"
                aria-label="처음부터 다시 재생"
                onClick={handleRestart}
                className="flex h-6 w-6 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition hover:bg-white/25"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Center Dynamic Scene Stage */}
        <div className="relative z-10 my-auto pr-9">
          {currentScene === 1 && (
            <div key="scene-1" className="animate-scene-zoom-in space-y-2.5">
              <span className="inline-block rounded-full bg-rose-500 px-2.5 py-1 text-[10px] font-extrabold tracking-tight text-white shadow-md">
                🚨 지금 대전에서 난리 난 트렌드!
              </span>

              <div className="rounded-2xl border border-white/15 bg-black/35 p-3 backdrop-blur-sm">
                <p className="text-[10px] font-semibold text-indigo-200">
                  <MapPin className="mr-1 inline h-3 w-3 text-rose-400" />
                  {storeLocation} · {storeName}
                </p>
                <h4 className="mt-1 text-[15px] leading-snug font-extrabold text-white">
                  {trendTitle}
                </h4>
              </div>

              <div className="inline-block rounded-xl bg-white px-2.5 py-1.5 text-[11px] font-extrabold text-slate-950 shadow-lg">
                &ldquo;{cuts[0]?.caption}&rdquo;
              </div>

              <p className="flex items-center gap-1 text-[10px] text-indigo-200/90">
                <Camera className="h-3 w-3 shrink-0" />
                <span className="line-clamp-2">{cuts[0]?.shot}</span>
              </p>
            </div>
          )}

          {currentScene === 2 && (
            <div key="scene-2" className="animate-scene-pan space-y-2.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-[10px] font-extrabold text-slate-950 shadow-md">
                <Sparkles className="h-3 w-3" />
                대표 메뉴 클로즈업 컷 (4~10초)
              </span>

              <div className="rounded-2xl border border-amber-300/30 bg-black/40 p-3 backdrop-blur-sm">
                <p className="text-[10px] font-semibold text-amber-200">
                  {storeName} 시그니처
                </p>
                <h4 className="mt-1 text-base leading-snug font-extrabold text-white">
                  {storeMainMenu}
                </h4>
              </div>

              <div className="space-y-1.5">
                <span className="inline-block rounded-xl bg-amber-300 px-2.5 py-1 text-[11px] font-extrabold text-slate-950 shadow-md">
                  이 비주얼 실화? 🤤
                </span>
                <p className="rounded-xl bg-black/45 px-2.5 py-1.5 text-[11px] font-bold text-white backdrop-blur-sm">
                  &ldquo;{cuts[1]?.caption}&rdquo;
                </p>
              </div>

              <p className="flex items-start gap-1 text-[10px] text-amber-100/90">
                <Camera className="mt-0.5 h-3 w-3 shrink-0 text-amber-300" />
                <span className="line-clamp-2">
                  촬영 구도 팁: {cuts[1]?.shot}
                </span>
              </p>
            </div>
          )}

          {currentScene === 3 && (
            <div key="scene-3" className="animate-scene-pop-cta space-y-2.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400 px-2.5 py-1 text-[10px] font-extrabold text-slate-950 shadow-md">
                <Tag className="h-3 w-3" />
                오늘의 방문 혜택 (10~15초)
              </span>

              <div className="rounded-2xl border border-emerald-300/40 bg-black/45 p-3 backdrop-blur-sm">
                <p className="text-[10px] font-bold text-emerald-300">
                  🎁 지금 실행 오퍼
                </p>
                <h4 className="mt-1 text-sm leading-snug font-extrabold text-white">
                  {offerTitle}
                </h4>
                <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-slate-200">
                  {offerTip}
                </p>
              </div>

              <div className="inline-block rounded-xl bg-gradient-to-r from-indigo-500 to-rose-500 px-3 py-1.5 text-[11px] font-extrabold text-white shadow-lg">
                지금 바로 저장하고 방문하기 👇
              </div>

              <div className="flex flex-wrap gap-1 pt-0.5">
                {hashtags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-white/15 px-1.5 py-0.5 text-[9px] font-semibold text-indigo-100"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Side Reels Engagement Icons */}
        <div className="absolute right-2.5 bottom-14 z-10 flex flex-col items-center gap-3">
          <button
            type="button"
            aria-label="좋아요"
            onClick={() => setLiked((prev) => !prev)}
            className="flex flex-col items-center gap-0.5 text-white transition active:scale-125"
          >
            <Heart
              className={`h-5 w-5 drop-shadow ${
                liked ? "fill-rose-500 text-rose-500" : "text-white"
              }`}
            />
            <span className="text-[9px] font-semibold">
              {liked ? "1.3k" : "1.2k"}
            </span>
          </button>

          <div className="flex flex-col items-center gap-0.5 text-white/90">
            <MessageCircle className="h-5 w-5 drop-shadow" />
            <span className="text-[9px] font-semibold">48</span>
          </div>

          <div className="flex flex-col items-center gap-0.5 text-white/90">
            <Send className="h-4 w-4 drop-shadow" />
            <span className="text-[9px] font-semibold">공유</span>
          </div>
        </div>

        {/* Bottom HUD: Account Handle + BGM Audio Equalizer Bar */}
        <div className="relative z-10 space-y-2 border-t border-white/10 pt-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-amber-400 to-rose-500 text-[9px] font-extrabold text-white">
                {storeName.slice(0, 1)}
              </span>
              <span className="truncate text-[11px] font-bold text-white">
                {storeName}
              </span>
            </div>
            <span className="shrink-0 rounded border border-white/40 px-1.5 py-0.5 text-[9px] font-semibold text-white">
              팔로우
            </span>
          </div>

          {/* BGM Equalizer Bar */}
          <div className="flex items-center justify-between gap-2 rounded-xl bg-black/45 px-2.5 py-1.5 backdrop-blur-sm">
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex h-3 items-end gap-0.5">
                <span
                  className={`h-full w-0.5 origin-bottom rounded-full bg-emerald-400 ${
                    isPlaying ? "animate-eq-1" : "scale-y-50"
                  }`}
                />
                <span
                  className={`h-full w-0.5 origin-bottom rounded-full bg-cyan-400 ${
                    isPlaying ? "animate-eq-2" : "scale-y-75"
                  }`}
                />
                <span
                  className={`h-full w-0.5 origin-bottom rounded-full bg-indigo-400 ${
                    isPlaying ? "animate-eq-3" : "scale-y-40"
                  }`}
                />
                <span
                  className={`h-full w-0.5 origin-bottom rounded-full bg-rose-400 ${
                    isPlaying ? "animate-eq-4" : "scale-y-60"
                  }`}
                />
              </div>
              <Music className="h-3 w-3 shrink-0 text-amber-300" />
              <span className="truncate text-[10px] font-medium text-slate-100">
                {audioStyle}
              </span>
            </div>

            <Disc3
              className={`h-3.5 w-3.5 shrink-0 text-slate-300 ${
                isPlaying ? "animate-spin" : ""
              }`}
              style={{ animationDuration: "3s" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
