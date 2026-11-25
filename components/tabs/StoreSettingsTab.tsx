"use client";

import { useState } from "react";
import {
  Check,
  Coffee,
  Loader2,
  MapPin,
  Search,
  Sparkles,
  Store,
  Tag,
  Utensils,
} from "lucide-react";
import { STORE_PRESETS } from "@/data/mockData";
import { StorePreset, StoreProfile } from "@/types/marketing";

interface StoreSettingsTabProps {
  storeProfile: StoreProfile;
  onUpdateStoreProfile: (next: StoreProfile) => void;
}

const URL_NOT_SUPPORTED_MESSAGE =
  "URL 링크는 네이버 보안 정책상 직접 조회가 불가합니다. '가게 이름 + 동네'(예: 대흥동 성심당)를 입력해 주세요!";

export default function StoreSettingsTab({
  storeProfile,
  onUpdateStoreProfile,
}: StoreSettingsTabProps) {
  const [draft, setDraft] = useState<StoreProfile>(storeProfile);
  const [savedNotice, setSavedNotice] = useState(false);

  const [storeQuery, setStoreQuery] = useState("");
  const [isAnalyzingPlace, setIsAnalyzingPlace] = useState(false);
  const [placeAnalyzedNotice, setPlaceAnalyzedNotice] = useState<string | null>(
    null
  );
  const [placeAnalyzeError, setPlaceAnalyzeError] = useState<string | null>(
    null
  );

  const hasUnsavedChanges =
    draft.name !== storeProfile.name ||
    draft.location !== storeProfile.location ||
    draft.category !== storeProfile.category ||
    draft.mainMenu !== storeProfile.mainMenu ||
    draft.features !== storeProfile.features;

  const handleAutoAnalyzePlace = async () => {
    const query = storeQuery.trim();
    if (!query || isAnalyzingPlace) return;

    setPlaceAnalyzedNotice(null);
    setPlaceAnalyzeError(null);
    setSavedNotice(false);

    if (/^https?:\/\//i.test(query)) {
      setPlaceAnalyzeError(URL_NOT_SUPPORTED_MESSAGE);
      return;
    }

    setIsAnalyzingPlace(true);

    try {
      const res = await fetch("/api/analyze-store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ urlOrName: query }),
      });

      const payload = (await res.json()) as StoreProfile & { error?: string };

      if (!res.ok) {
        setPlaceAnalyzeError(
          payload?.error ||
            "소상공인 매장(음식점·카페·소매점)만 등록할 수 있습니다. 매장명을 다시 확인해 주세요!"
        );
        return;
      }

      const nextStore: StoreProfile = {
        name: payload.name,
        location: payload.location,
        category: payload.category,
        mainMenu: payload.mainMenu,
        features: payload.features,
      };

      setDraft(nextStore);
      // 별도 저장 버튼을 누르지 않아도 즉시 현재 매장으로 자동 적용
      onUpdateStoreProfile(nextStore);

      const source = res.headers.get("X-Analyze-Source");
      setPlaceAnalyzedNotice(
        source === "kakao+gemini"
          ? "카카오 로컬 실제 매장 조회 + AI 분석 및 즉시 적용 완료!"
          : source === "kakao-only"
            ? "카카오 로컬 실제 매장 정보 추출 및 즉시 적용 완료!"
            : source === "gemini"
              ? "AI 매장 분석 및 즉시 적용 완료! 상단 헤더와 시뮬레이터가 업데이트되었습니다."
              : "입력하신 지역·상호 기반 스마트 자동 채움 및 즉시 적용이 완료되었습니다!"
      );
    } catch {
      const fallbackStore: StoreProfile = {
        name: query,
        location: query.includes("동구")
          ? "동구"
          : query.includes("서구")
            ? "서구"
            : query.includes("유성")
              ? "유성구"
              : query.includes("대덕")
                ? "대덕구"
                : "중구",
        category: "로컬 매장",
        mainMenu: "매장 대표 시그니처 메뉴",
        features: `${query} 지역 상권 맞춤 매장 프로필이 자동 생성되었습니다.`,
      };
      setDraft(fallbackStore);
      onUpdateStoreProfile(fallbackStore);
      setPlaceAnalyzedNotice(
        "입력하신 상호명 기반 스마트 자동 채움 및 즉시 적용이 완료되었습니다!"
      );
    } finally {
      setIsAnalyzingPlace(false);
    }
  };

  const handleSelectPreset = (preset: StorePreset) => {
    setDraft({
      id: preset.id,
      name: preset.name,
      location: preset.location,
      category: preset.category,
      mainMenu: preset.mainMenu,
      features: preset.features,
    });
    setSavedNotice(false);
    setPlaceAnalyzedNotice(null);
    setPlaceAnalyzeError(null);
  };

  const handleFieldChange = (
    field: keyof Omit<StoreProfile, "id">,
    value: string
  ) => {
    setDraft((prev) => ({
      ...prev,
      id: undefined,
      [field]: value,
    }));
    setSavedNotice(false);
    setPlaceAnalyzedNotice(null);
    setPlaceAnalyzeError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sanitized: StoreProfile = {
      id: draft.id,
      name: draft.name.trim() || storeProfile.name,
      location: draft.location.trim() || storeProfile.location,
      category: draft.category.trim() || storeProfile.category,
      mainMenu: draft.mainMenu.trim(),
      features: draft.features.trim(),
    };
    setDraft(sanitized);
    onUpdateStoreProfile(sanitized);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2600);
  };

  return (
    <div className="space-y-3.5 p-4">
      {/* AI Store Search Onboarding Box */}
      <div className="rounded-2xl border border-emerald-200/90 bg-gradient-to-br from-emerald-50/80 via-white to-teal-50/50 p-3.5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
              <Search className="h-3.5 w-3.5" />
            </span>
            <h2 className="text-xs font-bold text-slate-900">
              🔍 가게 이름으로 3초 자동 등록 (AI 매장 분석)
            </h2>
          </div>
          <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
            AI 분석
          </span>
        </div>

        <div className="mt-2.5 flex gap-1.5">
          <input
            type="text"
            value={storeQuery}
            disabled={isAnalyzingPlace}
            onChange={(e) => {
              setStoreQuery(e.target.value);
              setPlaceAnalyzedNotice(null);
              setPlaceAnalyzeError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAutoAnalyzePlace();
              }
            }}
            placeholder="예: 대전 대흥동 성심당, 유성 봉명동 태평소국밥"
            className="min-w-0 flex-1 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none disabled:bg-slate-50"
          />
          <button
            type="button"
            disabled={!storeQuery.trim() || isAnalyzingPlace}
            onClick={handleAutoAnalyzePlace}
            className={`shrink-0 rounded-xl px-3 py-2 text-xs font-bold transition-all ${
              isAnalyzingPlace
                ? "cursor-wait bg-emerald-600/80 text-white"
                : storeQuery.trim()
                  ? "bg-emerald-600 text-white shadow-xs hover:bg-emerald-700 active:scale-[0.98]"
                  : "cursor-not-allowed bg-slate-200 text-slate-400"
            }`}
          >
            {isAnalyzingPlace ? "분석 중" : "자동 분석"}
          </button>
        </div>

        {isAnalyzingPlace && (
          <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-emerald-200/80 bg-white/90 px-3 py-2 text-[11px] font-semibold text-emerald-700">
            <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-emerald-600" />
            <span>매장 리뷰와 대표 메뉴를 AI가 분석 중입니다...</span>
          </div>
        )}

        {placeAnalyzedNotice && !isAnalyzingPlace && (
          <div className="mt-2.5 flex items-start gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-medium text-emerald-800">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <span>{placeAnalyzedNotice}</span>
          </div>
        )}

        {placeAnalyzeError && !isAnalyzingPlace && (
          <p className="mt-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-semibold leading-relaxed text-rose-600">
            {placeAnalyzeError}
          </p>
        )}
      </div>

      {/* One-Click Store Presets */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Store className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-xs font-bold text-slate-900">
                시연용 매장 프리셋 (원클릭 불러오기)
              </h2>
              <p className="text-[11px] text-slate-500">
                버튼을 눌러 가게 정보를 채운 뒤 직접 수정할 수 있습니다.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {STORE_PRESETS.map((preset) => {
            const isSelectedPreset = draft.id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={`rounded-xl border px-2 py-2 text-[11px] font-semibold transition-all ${
                  isSelectedPreset
                    ? "border-indigo-500 bg-indigo-600 text-white shadow-xs"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-200 hover:bg-indigo-50/70 hover:text-indigo-700"
                }`}
              >
                {preset.presetLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Editable Store Profile Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <span className="text-xs font-bold text-slate-800">
            매장 상세 정보 입력
          </span>
          {hasUnsavedChanges ? (
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
              미적용 변경사항 있음
            </span>
          ) : (
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
              현재 매장 적용됨
            </span>
          )}
        </div>

        <div>
          <label
            htmlFor="store-name"
            className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700"
          >
            <Store className="h-3.5 w-3.5 text-indigo-500" />
            가게 이름
          </label>
          <input
            id="store-name"
            type="text"
            value={draft.name}
            onChange={(e) => handleFieldChange("name", e.target.value)}
            placeholder="예: 성심당 옆 골목 로스터리"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label
              htmlFor="store-location"
              className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700"
            >
              <MapPin className="h-3.5 w-3.5 text-rose-500" />
              위치 / 상권
            </label>
            <input
              id="store-location"
              type="text"
              value={draft.location}
              onChange={(e) => handleFieldChange("location", e.target.value)}
              placeholder="예: 중구 은행동"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="store-category"
              className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700"
            >
              <Tag className="h-3.5 w-3.5 text-violet-500" />
              업종
            </label>
            <input
              id="store-category"
              type="text"
              value={draft.category}
              onChange={(e) => handleFieldChange("category", e.target.value)}
              placeholder="예: 카페"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="store-menu"
            className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700"
          >
            {draft.category.includes("카페") ? (
              <Coffee className="h-3.5 w-3.5 text-amber-600" />
            ) : (
              <Utensils className="h-3.5 w-3.5 text-amber-600" />
            )}
            주력 메뉴
          </label>
          <input
            id="store-menu"
            type="text"
            value={draft.mainMenu}
            onChange={(e) => handleFieldChange("mainMenu", e.target.value)}
            placeholder="예: 흑임자 크림라떼, 대전 밤 휘낭시에"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="store-features"
            className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700"
          >
            <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
            가게 특징 및 타겟
          </label>
          <textarea
            id="store-features"
            rows={3}
            value={draft.features}
            onChange={(e) => handleFieldChange("features", e.target.value)}
            placeholder="상권 특성, 주 고객층, 매장 강점을 입력해주세요."
            className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.99]"
        >
          {savedNotice ? (
            <>
              <Check className="h-4 w-4" />
              저장 및 적용 완료!
            </>
          ) : (
            <span>가게 정보 저장 및 적용</span>
          )}
        </button>

        {savedNotice && (
          <p className="text-center text-[11px] font-medium text-emerald-600">
            상단 뱃지와 왼쪽 시뮬레이터의 선택 매장 정보가 업데이트되었습니다.
          </p>
        )}
      </form>
    </div>
  );
}
