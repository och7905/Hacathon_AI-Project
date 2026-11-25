"use client";

import {
  BellOff,
  Check,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Copy,
  Gift,
  Instagram,
  Radio,
  Sparkles,
  StickyNote,
  Store,
} from "lucide-react";
import { AlertNotificationItem, MobileTabId } from "@/types/marketing";

interface HomeAlertsTabProps {
  storeName: string;
  notifications: AlertNotificationItem[];
  expandedNotificationId: string | null;
  copiedKey: string | null;
  onToggleExpand: (id: string) => void;
  onOpenGuide: (id: string) => void;
  onCopyText: (text: string, key: string) => void;
  onNavigateTab: (tab: MobileTabId) => void;
}

export default function HomeAlertsTab({
  storeName,
  notifications,
  expandedNotificationId,
  copiedKey,
  onToggleExpand,
  onOpenGuide,
  onCopyText,
  onNavigateTab,
}: HomeAlertsTabProps) {
  if (notifications.length === 0) {
    return (
      <div className="flex min-h-full flex-col justify-between p-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2.5 shadow-xs">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Radio className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-medium text-slate-400">
                  실시간 상권 레이더
                </p>
                <p className="text-xs font-semibold text-slate-800">
                  {storeName} 모니터링 중
                </p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
              대기 상태
            </span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-xs">
            <div className="relative mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <BellOff className="h-8 w-8" />
              <span className="absolute -top-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-amber-100 text-amber-600 ring-4 ring-white">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
            </div>

            <h2 className="text-sm font-bold text-slate-900">
              실시간 트렌드 수신 대기 중
            </h2>
            <p className="mt-2.5 text-[13px] leading-relaxed text-slate-600">
              아직 수신된 실시간 트렌드 알림이 없습니다. 왼쪽 시뮬레이터에서
              트렌드를 발생시켜 보세요!
            </p>

            <div className="mt-6 flex w-full flex-col gap-2">
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
                <span>AI 로컬 분석 엔진</span>
                <span className="font-semibold text-indigo-600">준비 완료</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
                <span>푸시 알림 수신 채널</span>
                <span className="font-semibold text-emerald-600">활성화됨</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onNavigateTab("guide")}
            className="flex items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-indigo-200 hover:bg-indigo-50/50 hover:text-indigo-700"
          >
            <Clapperboard className="h-3.5 w-3.5" />
            촬영 가이드 보기
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab("settings")}
            className="flex items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-indigo-200 hover:bg-indigo-50/50 hover:text-indigo-700"
          >
            <Store className="h-3.5 w-3.5" />
            내 가게 설정
          </button>
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter((item) => !item.isRead).length;

  return (
    <div className="space-y-3 p-4">
      <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2.5 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[11px] font-medium text-slate-400">
              AI 마케팅 처방전함
            </p>
            <p className="text-xs font-bold text-slate-900">
              총 {notifications.length}건 수신됨
              {unreadCount > 0 ? ` · 미확인 ${unreadCount}건` : ""}
            </p>
          </div>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
            unreadCount > 0
              ? "bg-rose-50 text-rose-600"
              : "bg-slate-100 text-slate-500"
          }`}
        >
          {unreadCount > 0 ? `새 알림 ${unreadCount}` : "모두 확인함"}
        </span>
      </div>

      <div className="space-y-3">
        {notifications.map((item) => {
          const isExpanded = expandedNotificationId === item.id;
          const instaCopyKey = `${item.id}-insta`;
          const popCopyKey = `${item.id}-pop`;

          return (
            <article
              key={item.id}
              className={`overflow-hidden rounded-2xl border transition-all ${
                isExpanded
                  ? "border-indigo-300 bg-white shadow-md ring-1 ring-indigo-100"
                  : !item.isRead
                    ? "border-rose-200 bg-rose-50/35 shadow-sm hover:border-rose-300"
                    : "border-slate-200/90 bg-white shadow-xs hover:border-slate-300"
              }`}
            >
              <div className="flex w-full items-start justify-between gap-2 p-3.5">
                <button
                  type="button"
                  onClick={() => onToggleExpand(item.id)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    {!item.isRead && (
                      <span className="rounded-md bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        NEW
                      </span>
                    )}
                    <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                      {item.trendNumberLabel}
                    </span>
                    <span className="text-[10px] font-medium text-slate-400">
                      {item.storeName} · {item.createdAtLabel}
                    </span>
                  </div>

                  <h3 className="mt-1.5 text-[13px] leading-snug font-bold text-slate-900">
                    {item.prescription.alertTitle}
                  </h3>

                  {!isExpanded && (
                    <p className="mt-1 line-clamp-1 text-[11px] text-slate-500">
                      {item.prescription.recommendedOffer.menuOrEvent}
                    </p>
                  )}
                </button>

                <div className="mt-0.5 flex shrink-0 items-center gap-1.5">
                  {!isExpanded && (
                    <button
                      type="button"
                      onClick={() => onOpenGuide(item.id)}
                      title="이 처방전의 15초 숏폼 촬영 콘티 보기"
                      className="rounded-lg bg-indigo-50 px-2 py-1 text-[10px] font-bold text-indigo-700 transition hover:bg-indigo-100"
                    >
                      🎬 콘티
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={isExpanded ? "처방전 접기" : "처방전 펼치기"}
                    onClick={() => onToggleExpand(item.id)}
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200"
                  >
                    {isExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="space-y-3 border-t border-slate-100 bg-slate-50/50 px-3.5 pt-3 pb-3.5">
                  <div className="rounded-xl border border-slate-200/80 bg-white p-3">
                    <p className="text-[11px] font-bold text-indigo-600">
                      📌 왜 지금 우리 가게에 딱 맞을까?
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                      {item.prescription.whyNow}
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-200/90 bg-amber-50/60 p-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-800">
                      <Gift className="h-3.5 w-3.5 text-amber-600" />
                      <span>오늘 바로 실행할 추천 오퍼</span>
                    </div>
                    <p className="mt-1 text-xs font-bold text-slate-900">
                      {item.prescription.recommendedOffer.menuOrEvent}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-700">
                      {item.prescription.recommendedOffer.executionTip}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/80 bg-white p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-600">
                        <Instagram className="h-3.5 w-3.5" />
                        인스타그램 / 릴스 본문
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onCopyText(
                            item.prescription.copyPasteTexts.instagramCaption,
                            instaCopyKey
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        {copiedKey === instaCopyKey ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600" />
                            복사됨
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            복사하기
                          </>
                        )}
                      </button>
                    </div>
                    <p className="mt-2 whitespace-pre-line rounded-lg bg-slate-50 p-2.5 text-[11px] leading-relaxed text-slate-700">
                      {item.prescription.copyPasteTexts.instagramCaption}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/80 bg-white p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
                        <StickyNote className="h-3.5 w-3.5" />
                        매장 손글씨 POP 문구
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onCopyText(
                            item.prescription.copyPasteTexts.storePopText,
                            popCopyKey
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        {copiedKey === popCopyKey ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600" />
                            복사됨
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            복사하기
                          </>
                        )}
                      </button>
                    </div>
                    <p className="mt-2 whitespace-pre-line rounded-lg border border-dashed border-emerald-200 bg-emerald-50/40 p-2.5 text-[11px] font-medium leading-relaxed text-slate-800">
                      {item.prescription.copyPasteTexts.storePopText}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenGuide(item.id)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-[11px] font-bold text-white transition hover:bg-indigo-700"
                  >
                    <span>🎬 15초 숏폼 촬영 콘티 보러가기</span>
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
