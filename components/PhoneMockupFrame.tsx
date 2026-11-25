"use client";

import {
  BatteryFull,
  Bell,
  CheckCircle2,
  Clapperboard,
  Loader2,
  Signal,
  Sparkles,
  Stethoscope,
  Store,
  Wifi,
  X,
} from "lucide-react";
import FilmingGuideTab from "@/components/tabs/FilmingGuideTab";
import HomeAlertsTab from "@/components/tabs/HomeAlertsTab";
import StoreSettingsTab from "@/components/tabs/StoreSettingsTab";
import {
  AlertNotificationItem,
  MobileTabId,
  StoreProfile,
} from "@/types/marketing";

interface PhoneMockupFrameProps {
  activeTab: MobileTabId;
  storeProfile: StoreProfile;
  isGenerating: boolean;
  notifications: AlertNotificationItem[];
  expandedNotificationId: string | null;
  selectedPrescriptionId: string | null;
  activePushBanner: AlertNotificationItem | null;
  copiedKey: string | null;
  copyToastVisible: boolean;
  onChangeTab: (tab: MobileTabId) => void;
  onUpdateStoreProfile: (next: StoreProfile) => void;
  onToggleExpandNotification: (id: string) => void;
  onSelectPrescription: (id: string) => void;
  onOpenGuideForPrescription: (id: string) => void;
  onClickPushBanner: (item: AlertNotificationItem) => void;
  onDismissPushBanner: () => void;
  onCopyText: (text: string, key: string) => void;
}

const TAB_ITEMS: {
  id: MobileTabId;
  label: string;
  icon: typeof Bell;
}[] = [
  { id: "home", label: "홈/알림", icon: Bell },
  { id: "guide", label: "촬영 가이드", icon: Clapperboard },
  { id: "settings", label: "내 가게 설정", icon: Store },
];

export default function PhoneMockupFrame({
  activeTab,
  storeProfile,
  isGenerating,
  notifications,
  expandedNotificationId,
  selectedPrescriptionId,
  activePushBanner,
  copiedKey,
  copyToastVisible,
  onChangeTab,
  onUpdateStoreProfile,
  onToggleExpandNotification,
  onSelectPrescription,
  onOpenGuideForPrescription,
  onClickPushBanner,
  onDismissPushBanner,
  onCopyText,
}: PhoneMockupFrameProps) {
  const unreadCount = notifications.filter((item) => !item.isRead).length;

  return (
    <section className="flex w-full flex-1 items-center justify-center bg-slate-100 px-4 py-8 lg:h-full lg:w-[60%] lg:overflow-y-auto">
      {/* Smartphone Outer Mockup Frame (390px x 820px) */}
      <div className="relative flex h-[820px] w-[390px] shrink-0 flex-col overflow-hidden rounded-[48px] border-[10px] border-slate-900 bg-slate-50 shadow-[0_25px_65px_-15px_rgba(15,23,42,0.28)] ring-1 ring-slate-900/10">
        {/* iOS-Style Slide-Down Real-Time Push Notification Banner */}
        {activePushBanner && (
          <div className="animate-push-slide-down absolute top-11 right-2.5 left-2.5 z-30">
            <div
              role="button"
              tabIndex={0}
              onClick={() => onClickPushBanner(activePushBanner)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onClickPushBanner(activePushBanner);
                }
              }}
              className="w-full cursor-pointer rounded-3xl border border-slate-200/90 bg-white/95 p-3 shadow-[0_18px_38px_-10px_rgba(15,23,42,0.32)] backdrop-blur-md transition hover:bg-white"
            >
              <div className="flex items-start gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-500 text-white shadow-xs">
                  <Stethoscope className="h-4 w-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-900">
                      대전 마케팅 닥터
                    </span>
                    <span className="text-[10px] font-medium text-slate-400">
                      방금 전
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-bold leading-snug text-indigo-700">
                    {activePushBanner.prescription.alertTitle}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-600">
                    {activePushBanner.prescription.recommendedOffer.menuOrEvent}
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="알림 배너 닫기"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDismissPushBanner();
                  }}
                  className="rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Top Status Bar & Dynamic Island Notch */}
        <div className="relative flex shrink-0 items-center justify-between bg-white px-6 pt-3 pb-2 text-slate-900 select-none">
          <span className="text-xs font-semibold tracking-tight">9:41</span>

          {/* Dynamic Island Notch */}
          <div
            aria-hidden="true"
            className="absolute top-2.5 left-1/2 flex h-[26px] w-[114px] -translate-x-1/2 items-center justify-end rounded-full bg-slate-950 px-3 shadow-inner"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-slate-800 ring-1 ring-slate-700/80" />
          </div>

          <div className="flex items-center gap-1.5 text-slate-800">
            <Signal className="h-3.5 w-3.5" />
            <Wifi className="h-3.5 w-3.5" />
            <BatteryFull className="h-4 w-4" />
          </div>
        </div>

        {/* (1) Top App Header */}
        <header className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200/80 bg-white px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-500 text-white shadow-xs">
              <Stethoscope className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <span className="block text-[13px] font-bold tracking-tight text-slate-900">
                대전 마케팅 닥터
              </span>
              <span className="block text-[10px] font-medium text-indigo-600">
                AI 로컬 마케팅 주치의
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onChangeTab("settings")}
            title="내 가게 설정으로 이동"
            className="max-w-[148px] truncate rounded-full border border-indigo-100 bg-indigo-50/90 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 transition hover:bg-indigo-100"
          >
            {storeProfile.name}
          </button>
        </header>

        {/* (2) Center Scrollable Content Area + AI Analyzing Overlay */}
        <main className="phone-scroll relative flex-1 overflow-y-auto bg-slate-50">
          {activeTab === "home" && (
            <HomeAlertsTab
              storeName={storeProfile.name}
              notifications={notifications}
              expandedNotificationId={expandedNotificationId}
              copiedKey={copiedKey}
              onToggleExpand={onToggleExpandNotification}
              onOpenGuide={onOpenGuideForPrescription}
              onCopyText={onCopyText}
              onNavigateTab={onChangeTab}
            />
          )}
          {activeTab === "guide" && (
            <FilmingGuideTab
              notifications={notifications}
              selectedPrescriptionId={selectedPrescriptionId}
              storeProfile={storeProfile}
              onSelectPrescription={onSelectPrescription}
            />
          )}
          {activeTab === "settings" && (
            <StoreSettingsTab
              storeProfile={storeProfile}
              onUpdateStoreProfile={onUpdateStoreProfile}
            />
          )}

          {/* AI Generating Loading Overlay */}
          {isGenerating && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-900/35 px-6 backdrop-blur-[2px]">
              <div className="w-full rounded-3xl border border-indigo-100 bg-white p-6 text-center shadow-2xl">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md">
                  <Sparkles className="h-7 w-7 animate-pulse" />
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold text-indigo-700">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>실시간 AI 처방 생성 중</span>
                </div>

                <p className="mt-3 text-sm font-bold leading-relaxed text-slate-900">
                  AI가 대전 상권과 실시간 트렌드를 분석해 맞춤 처방전을 생성
                  중입니다...
                </p>

                <div className="mt-4 space-y-1.5 rounded-2xl bg-slate-50 p-3 text-left text-[11px] text-slate-600">
                  <div className="flex items-center justify-between">
                    <span>1. 대전 로컬 상권 맥락 매칭</span>
                    <span className="font-semibold text-indigo-600">진행</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>2. 당일 실행 게릴라 오퍼 설계</span>
                    <span className="font-semibold text-indigo-600">분석</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>3. 15초 숏폼 콘티 · POP 생성</span>
                    <span className="font-semibold text-slate-400">대기</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Clipboard Toast Notification */}
        {copyToastVisible && (
          <div className="animate-toast-pop-up pointer-events-none absolute right-6 bottom-22 left-6 z-30 flex justify-center">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/95 px-4 py-2 text-xs font-semibold text-white shadow-lg">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              <span>클립보드에 복사되었습니다!</span>
            </div>
          </div>
        )}

        {/* (3) Bottom Fixed Navigation Bar */}
        <nav
          aria-label="모바일 앱 하단 탭 내비게이션"
          className="shrink-0 border-t border-slate-200/80 bg-white/95 px-2 pt-2 pb-2 backdrop-blur-sm"
        >
          <div className="grid grid-cols-3 gap-1">
            {TAB_ITEMS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeTab(tab.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative flex flex-col items-center justify-center gap-1 rounded-2xl py-2 transition-colors ${
                    isActive
                      ? "bg-indigo-50/90 text-indigo-600"
                      : "text-slate-400 hover:bg-slate-50 hover:text-slate-600"
                  }`}
                >
                  <div className="relative">
                    <Icon
                      className={`h-5 w-5 ${
                        isActive ? "stroke-[2.25]" : "stroke-[1.75]"
                      }`}
                    />
                    {tab.id === "home" && unreadCount > 0 && (
                      <span className="absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white ring-2 ring-white">
                        {unreadCount}
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[11px] ${
                      isActive ? "font-bold" : "font-medium"
                    }`}
                  >
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Home Indicator Bar */}
          <div className="mt-2 flex justify-center">
            <div className="h-1 w-28 rounded-full bg-slate-300/80" />
          </div>
        </nav>
      </div>
    </section>
  );
}
