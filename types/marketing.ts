export type MobileTabId = "home" | "guide" | "settings";

export interface DaejeonDistrictContext {
  id: string;
  name: string;
  summary: string;
  keySpots: string[];
  mainVisitors: string[];
}

export interface DaejeonContextData {
  city: string;
  districts: DaejeonDistrictContext[];
  culturalKeywords: {
    keyword: string;
    description: string;
  }[];
}

export interface StoreProfile {
  id?: string;
  name: string;
  location: string;
  category: string;
  mainMenu: string;
  features: string;
}

export interface StorePreset extends StoreProfile {
  id: string;
  presetLabel: string;
}

export interface TrendTrigger {
  id: string;
  numberLabel: string;
  title: string;
  category: string;
  area: string;
  summary: string;
  targetAudience: string;
  goldenTime: string;
  hashtags: string[];
}

export interface TimelineCutPlaceholder {
  id: string;
  timeRange: string;
  stepTitle: string;
  badge: string;
  description: string;
  cameraTip: string;
  captionHint: string;
}

export interface PrescriptionCut {
  time: string;
  shot: string;
  caption: string;
}

export interface MarketingPrescription {
  alertTitle: string;
  whyNow: string;
  recommendedOffer: {
    menuOrEvent: string;
    executionTip: string;
  };
  reelsGuide: {
    concept: string;
    audioStyle: string;
    cuts: PrescriptionCut[];
  };
  copyPasteTexts: {
    instagramCaption: string;
    storePopText: string;
  };
}

export interface AlertNotificationItem {
  id: string;
  createdAtLabel: string;
  storeName: string;
  storeCategory: string;
  storeLocation: string;
  storeMainMenu: string;
  trendNumberLabel: string;
  trendTitle: string;
  trendHashtags: string[];
  source: "gemini" | "fallback";
  modelName?: string;
  errorReason?: string;
  isRead: boolean;
  prescription: MarketingPrescription;
}

export interface ScannedTrendsResponse {
  scannedAt: string;
  scanSource: "rss+gemini" | "gemini" | "curated-pool";
  candidates: TrendTrigger[];
  matchedTrend: TrendTrigger;
  matchReason: string;
}
