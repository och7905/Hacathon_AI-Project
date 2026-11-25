"use client";

import {
  Camera,
  Clapperboard,
  Clock,
  Layers,
  MessageSquareText,
  Music,
  Sparkles,
} from "lucide-react";
import ShortformPreviewPlayer from "@/components/ShortformPreviewPlayer";
import { TIMELINE_PLACEHOLDERS } from "@/data/mockData";
import { AlertNotificationItem, StoreProfile } from "@/types/marketing";

interface FilmingGuideTabProps {
  notifications: AlertNotificationItem[];
  selectedPrescriptionId: string | null;
  storeProfile: StoreProfile;
  onSelectPrescription: (id: string) => void;
}

export default function FilmingGuideTab({
  notifications,
  selectedPrescriptionId,
  storeProfile,
  onSelectPrescription,
}: FilmingGuideTabProps) {
  const activeNotification =
    notifications.find((item) => item.id === selectedPrescriptionId) ??
    notifications[0] ??
    null;

  const reelsGuide = activeNotification?.prescription.reelsGuide ?? null;

  return (
    <div className="space-y-4 p-4">
      {/* Top Prescription Switcher Chip Bar */}
      {notifications.length > 0 && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs">
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
              <Layers className="h-3.5 w-3.5 text-indigo-600" />
              처방전별 콘티 전환
            </span>
            <span className="text-[10px] font-semibold text-slate-400">
              총 {notifications.length}건
            </span>
          </div>

          <div className="phone-scroll flex gap-1.5 overflow-x-auto pb-1">
            {notifications.map((item) => {
              const isSelected = activeNotification?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectPrescription(item.id)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-all ${
                    isSelected
                      ? "border-indigo-600 bg-indigo-600 text-white shadow-xs"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:border-indigo-200 hover:bg-indigo-50/70 hover:text-indigo-700"
                  }`}
                >
                  <span>{item.trendNumberLabel}</span>
                  <span
                    className={`max-w-[95px] truncate text-[10px] font-medium ${
                      isSelected ? "text-indigo-100" : "text-slate-400"
                    }`}
                  >
                    · {item.storeName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 15-Second Shortform Preview Player (9:16 Reels Style) */}
      <ShortformPreviewPlayer
        activeNotification={activeNotification}
        storeProfile={storeProfile}
      />

      {/* Header Summary Card */}
      <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-slate-900 p-4 text-white shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-100">
            <Clapperboard className="h-3 w-3" />
            {activeNotification
              ? `${activeNotification.trendNumberLabel} 맞춤 콘티`
              : "15초 숏폼 AI 콘티"}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] text-indigo-200">
            <Clock className="h-3 w-3" />
            {activeNotification
              ? `${activeNotification.createdAtLabel} 수신`
              : "총 15초 구성"}
          </span>
        </div>

        <h2 className="mt-2.5 text-base font-bold">
          {activeNotification
            ? `${activeNotification.storeName} 릴스·쇼츠 가이드`
            : "릴스 · 쇼츠 촬영 타임라인"}
        </h2>

        {reelsGuide ? (
          <>
            <p className="mt-1.5 text-xs leading-relaxed text-indigo-100">
              {reelsGuide.concept}
            </p>
            <div className="mt-3 flex items-center gap-1.5 rounded-xl bg-white/10 px-2.5 py-2 text-[11px] text-indigo-100">
              <Music className="h-3.5 w-3.5 shrink-0 text-amber-300" />
              <span>
                <strong className="font-semibold text-white">추천 음원:</strong>{" "}
                {reelsGuide.audioStyle}
              </span>
            </div>
          </>
        ) : (
          <p className="mt-1 text-xs leading-relaxed text-indigo-100/90">
            트렌드 알림 수신 시 매장 상황에 맞춘 15초 숏폼 촬영 콘티가 아래
            타임라인 카드에 자동 생성됩니다.
          </p>
        )}
      </div>

      {/* Timeline Cards */}
      <div className="relative pl-4">
        <div
          aria-hidden="true"
          className="absolute top-5 bottom-5 left-[23px] w-0.5 bg-indigo-100"
        />

        {reelsGuide ? (
          <div className="space-y-3.5">
            {reelsGuide.cuts.map((cut, idx) => (
              <div
                key={`${activeNotification?.id}-${cut.time}-${idx}`}
                className="relative pl-6"
              >
                <div className="absolute top-4 left-0 flex h-4 w-4 items-center justify-center rounded-full border-2 border-indigo-600 bg-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
                </div>

                <div className="rounded-2xl border border-indigo-100 bg-white p-3.5 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-indigo-600 px-2 py-0.5 text-xs font-bold text-white">
                        {cut.time}
                      </span>
                      <span className="text-[11px] font-semibold text-indigo-600">
                        CUT 0{idx + 1}
                      </span>
                    </div>
                    <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  </div>

                  <div className="mt-2.5 flex items-start gap-2">
                    <Camera className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                    <div>
                      <p className="text-[10px] font-bold tracking-wide text-slate-400 uppercase">
                        촬영 구도 &amp; 행동 지시
                      </p>
                      <p className="mt-0.5 text-xs font-medium leading-relaxed text-slate-800">
                        {cut.shot}
                      </p>
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-slate-50 p-2.5">
                    <MessageSquareText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <div>
                      <p className="text-[10px] font-bold text-emerald-700">
                        추천 화면 자막
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-slate-900">
                        &ldquo;{cut.caption}&rdquo;
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3.5">
            {TIMELINE_PLACEHOLDERS.map((cut, idx) => (
              <div key={cut.id} className="relative pl-6">
                <div className="absolute top-4 left-0 flex h-4 w-4 items-center justify-center rounded-full border-2 border-indigo-600 bg-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
                </div>

                <div className="rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700">
                        {cut.timeRange}
                      </span>
                      <span className="text-[11px] font-medium text-slate-400">
                        CUT 0{idx + 1} · {cut.badge}
                      </span>
                    </div>
                    <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  </div>

                  <h3 className="mt-2 text-sm font-bold text-slate-900">
                    {cut.stepTitle}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {cut.description}
                  </p>

                  <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-2.5">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      <Camera className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                      <span>{cut.cameraTip}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      <MessageSquareText className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      <span>{cut.captionHint}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
