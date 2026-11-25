"use client";

import { useEffect, useRef, useState } from "react";
import PhoneMockupFrame from "@/components/PhoneMockupFrame";
import TrendSimulatorPanel from "@/components/TrendSimulatorPanel";
import { DAEJEON_CONTEXT, DEFAULT_STORE_PROFILE } from "@/data/mockData";
import { buildFallbackPrescription } from "@/lib/fallbackPrescription";
import { buildFallbackScanResult } from "@/lib/fallbackTrendScanner";
import { playNotificationChime } from "@/lib/notificationSound";
import {
  AlertNotificationItem,
  MarketingPrescription,
  MobileTabId,
  ScannedTrendsResponse,
  StoreProfile,
  TrendTrigger,
} from "@/types/marketing";

function formatNowLabel(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function MarketingPrototypeShell() {
  const [activeTab, setActiveTab] = useState<MobileTabId>("home");
  const [storeProfile, setStoreProfile] = useState<StoreProfile>(
    DEFAULT_STORE_PROFILE
  );
  const [selectedTrendId, setSelectedTrendId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const [isAutoScanning, setIsAutoScanning] = useState(false);
  const [autoScanStep, setAutoScanStep] = useState<0 | 1 | 2 | 3>(0);
  const [lastScanResult, setLastScanResult] =
    useState<ScannedTrendsResponse | null>(null);

  const [notifications, setNotifications] = useState<AlertNotificationItem[]>(
    []
  );
  const [expandedNotificationId, setExpandedNotificationId] = useState<
    string | null
  >(null);
  const [selectedPrescriptionId, setSelectedPrescriptionId] = useState<
    string | null
  >(null);
  const [activePushBanner, setActivePushBanner] =
    useState<AlertNotificationItem | null>(null);
  const [lastDispatched, setLastDispatched] = useState<{
    trendId: string;
    storeName: string;
    source: "gemini" | "fallback";
    modelName?: string;
    errorReason?: string;
  } | null>(null);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copyToastVisible, setCopyToastVisible] = useState(false);

  const bannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleSelectTrend = (id: string) => {
    setSelectedTrendId((prev) => (prev === id ? null : id));
  };

  const handleDispatchTrend = async (trend: TrendTrigger) => {
    if (isGenerating) return;
    setIsGenerating(true);

    let prescription: MarketingPrescription;
    let source: "gemini" | "fallback" = "fallback";
    let modelName: string | undefined;
    let errorReason: string | undefined;

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          store: storeProfile,
          trend,
          daejeonContext: DAEJEON_CONTEXT,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const headerSource = response.headers.get("X-AI-Source");
      const headerModel = response.headers.get("X-AI-Model");
      const headerError = response.headers.get("X-AI-Error");

      source = headerSource === "gemini" ? "gemini" : "fallback";
      modelName = headerModel ?? undefined;
      if (headerError) {
        try {
          errorReason = decodeURIComponent(headerError);
        } catch {
          errorReason = headerError;
        }
      }

      prescription = (await response.json()) as MarketingPrescription;
    } catch (err) {
      prescription = buildFallbackPrescription(storeProfile, trend);
      source = "fallback";
      errorReason =
        err instanceof Error ? err.message : "네트워크 요청 실패";
    } finally {
      if (mountedRef.current) {
        setIsGenerating(false);
      }
    }

    if (!mountedRef.current) return;

    const newItem: AlertNotificationItem = {
      id: `alert-${Date.now()}`,
      createdAtLabel: formatNowLabel(),
      storeName: storeProfile.name,
      storeCategory: storeProfile.category,
      storeLocation: storeProfile.location,
      storeMainMenu: storeProfile.mainMenu,
      trendNumberLabel: trend.numberLabel,
      trendTitle: trend.title,
      trendHashtags: trend.hashtags,
      source,
      modelName,
      errorReason,
      isRead: false,
      prescription,
    };

    setNotifications((prev) => [newItem, ...prev]);
    setSelectedPrescriptionId(newItem.id);
    setLastDispatched({
      trendId: trend.id,
      storeName: storeProfile.name,
      source,
      modelName,
      errorReason,
    });

    playNotificationChime();
    setActivePushBanner(newItem);
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = setTimeout(() => {
      setActivePushBanner(null);
    }, 8000);
  };

  const handleRunAutoScanAndDispatch = async () => {
    if (isAutoScanning || isGenerating) return;

    setIsAutoScanning(true);
    setAutoScanStep(1);
    setLastScanResult(null);

    const scanPromise: Promise<ScannedTrendsResponse> = (async () => {
      try {
        const res = await fetch("/api/scan-trends", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            store: storeProfile,
            daejeonContext: DAEJEON_CONTEXT,
          }),
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return (await res.json()) as ScannedTrendsResponse;
      } catch {
        return buildFallbackScanResult(storeProfile);
      }
    })();

    // Progressive 2-second visual log sequence alongside API call
    await sleep(650);
    if (!mountedRef.current) return;
    setAutoScanStep(2);

    const [scanResult] = await Promise.all([scanPromise, sleep(750)]);
    if (!mountedRef.current) return;
    setAutoScanStep(3);
    setLastScanResult(scanResult);

    await sleep(650);
    if (!mountedRef.current) return;
    setIsAutoScanning(false);

    await handleDispatchTrend(scanResult.matchedTrend);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === id && !item.isRead ? { ...item, isRead: true } : item
      )
    );
  };

  const handleClickPushBanner = (item: AlertNotificationItem) => {
    markNotificationAsRead(item.id);
    setActiveTab("home");
    setExpandedNotificationId(item.id);
    setSelectedPrescriptionId(item.id);
    setActivePushBanner(null);
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
  };

  const handleDismissPushBanner = () => {
    setActivePushBanner(null);
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
  };

  const handleToggleExpandNotification = (id: string) => {
    markNotificationAsRead(id);
    setExpandedNotificationId((prev) => (prev === id ? null : id));
    setSelectedPrescriptionId(id);
  };

  const handleOpenGuideForPrescription = (id: string) => {
    markNotificationAsRead(id);
    setSelectedPrescriptionId(id);
    setExpandedNotificationId(id);
    setActiveTab("guide");
  };

  const handleCopyText = async (text: string, key: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopiedKey(key);
      setCopyToastVisible(true);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => {
        setCopiedKey(null);
        setCopyToastVisible(false);
      }, 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col lg:h-screen lg:flex-row lg:overflow-hidden">
      <TrendSimulatorPanel
        storeProfile={storeProfile}
        selectedTrendId={selectedTrendId}
        isGenerating={isGenerating}
        isAutoScanning={isAutoScanning}
        autoScanStep={autoScanStep}
        lastScanResult={lastScanResult}
        lastDispatched={lastDispatched}
        onSelectTrend={handleSelectTrend}
        onDispatchTrend={handleDispatchTrend}
        onRunAutoScan={handleRunAutoScanAndDispatch}
      />

      <PhoneMockupFrame
        activeTab={activeTab}
        storeProfile={storeProfile}
        isGenerating={isGenerating}
        notifications={notifications}
        expandedNotificationId={expandedNotificationId}
        selectedPrescriptionId={selectedPrescriptionId}
        activePushBanner={activePushBanner}
        copiedKey={copiedKey}
        copyToastVisible={copyToastVisible}
        onChangeTab={setActiveTab}
        onUpdateStoreProfile={setStoreProfile}
        onToggleExpandNotification={handleToggleExpandNotification}
        onSelectPrescription={setSelectedPrescriptionId}
        onOpenGuideForPrescription={handleOpenGuideForPrescription}
        onClickPushBanner={handleClickPushBanner}
        onDismissPushBanner={handleDismissPushBanner}
        onCopyText={handleCopyText}
      />
    </div>
  );
}
