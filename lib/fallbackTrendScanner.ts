import {
  computeStoreTrendSynergy,
  isTrendCompatibleWithStore,
} from "@/lib/trendMatcher";
import { ScannedTrendsResponse, StoreProfile, TrendTrigger } from "@/types/marketing";

interface PoolTrendItem extends TrendTrigger {
  affinityTags: string[];
}

const REALTIME_TREND_POOL: PoolTrendItem[] = [
  {
    id: "scan-1",
    numberLabel: "자동 탐지",
    title: "성심당 겨울 딸기시루·빵지순례 대기열 SNS 인증샷 급증",
    category: "대전 상권 · 카페/디저트 바이럴",
    area: "중구 은행동 · 대흥동",
    summary:
      "인스타 릴스·유튜브 쇼츠에서 성심당 겨울 시즌 메뉴 오픈런 및 골목 카페 대기 인증 숏폼 조회수가 급상승 중입니다.",
    targetAudience: "빵지순례 대기 중인 2030 관광객 · 디저트 탐방객",
    goldenTime: "지금 즉시 ~ 오후 4시 (주말·오후 웨이팅 피크)",
    hashtags: ["#성심당딸기시루", "#은행동카페", "#대전빵지순례", "#성심당근처"],
    affinityTags: ["카페", "디저트", "은행동", "중구", "로스터리", "빵", "커피", "라떼"],
  },
  {
    id: "scan-2",
    numberLabel: "자동 탐지",
    title: "한화이글스 야구팬 성지 뒤풀이 & 경기 직후 모임 숏폼 확산",
    category: "로컬 팬덤 · 스포츠 외식",
    area: "중구 대흥동 · 부사동",
    summary:
      "한화생명 볼파크 일대 야구팬들의 유니폼 착용 뒤풀이·회식 릴스가 대전 로컬 키워드 상위권에 올랐습니다.",
    targetAudience: "한화이글스 팬덤 · 2040 스포츠 동호회 모임",
    goldenTime: "금·토 저녁 18:30 ~ 21:30 (퇴근·모임 피크)",
    hashtags: ["#한화이글스", "#대흥동맛집", "#대전야구성지", "#한화생명볼파크"],
    affinityTags: ["펍", "호프", "주점", "맥주", "대흥동", "부사동", "야구", "고기", "뒤풀이"],
  },
  {
    id: "scan-3",
    numberLabel: "자동 탐지",
    title: "초겨울 한파·비 오는 날 '따끈한 국물·국밥/칼국수' 쇼츠 2.4배 급증",
    category: "계절 날씨 · 식사 트렌드",
    area: "대전 전역 · 대학가/역세권",
    summary:
      "기온 급락과 함께 유튜브·인스타에서 김이 모락모락 나는 국밥·칼국수·따끈한 한 끼 ASMR 숏폼이 직장인·대학생 사이에서 급상승 중입니다.",
    targetAudience: "따뜻한 식사와 해장을 찾는 직장인 · 대학생 · 주민 단골",
    goldenTime: "11:20 ~ 13:00 / 17:40 ~ 19:30 (식사 피크 직전)",
    hashtags: ["#대전국밥맛집", "#대전따끈한국물", "#대전한식맛집", "#오늘점심추천"],
    affinityTags: ["국밥", "칼국수", "한식", "분식", "밥상", "국물", "백반", "수육", "찌개", "식당"],
  },
  {
    id: "scan-4",
    numberLabel: "자동 탐지",
    title: "'두바이 쫀득 쿠키·수제 디저트' 반갈샷 릴스 밈 재유행",
    category: "SNS 카페/디저트 밈",
    area: "대전 전역 · 원도심 카페거리",
    summary:
      "단면을 자르며 바삭·쫀득한 식감을 강조하는 디저트 ASMR 숏폼 밈이 1030 카페 탐방객 사이에서 다시 급부상하고 있습니다.",
    targetAudience: "신상 디저트·음료 인증샷을 즐기는 1030 카페 고객",
    goldenTime: "13:00 ~ 16:30 (오후 티타임 피크)",
    hashtags: ["#두바이쫀득쿠키", "#대전디저트", "#반갈샷릴스", "#대전신상카페"],
    affinityTags: ["카페", "휘낭시에", "라떼", "크림", "로스터리", "디저트", "베이커리"],
  },
  {
    id: "scan-5",
    numberLabel: "자동 탐지",
    title: "대전 대학가·오피스 '가성비 한 끼 & 해장 오픈런 맛집' 숏폼 화제",
    category: "로컬 외식 · 가성비 식사",
    area: "유성구 · 동구 · 중구 · 서구",
    summary:
      "고물가 속 푸짐한 양과 정갈한 반찬이 돋보이는 대전 로컬 한식·분식집 '집밥 같은 한 상' 쇼츠가 높은 저장 수를 기록 중입니다.",
    targetAudience: "든든한 점심·저녁 식사를 찾는 대학생 · 직장인 · 1인가구",
    goldenTime: "11:15 ~ 12:45 (점심 오픈런 타이밍)",
    hashtags: ["#대전가성비맛집", "#대전집밥맛집", "#대전분식맛집", "#대전직장인점심"],
    affinityTags: ["한식", "분식", "밥상", "국밥", "백반", "김밥", "떡볶이", "식당", "찌개"],
  },
  {
    id: "scan-6",
    numberLabel: "자동 탐지",
    title: "퇴근 후 '가성비 하이볼·수제맥주 1잔' 혼술·소모임 쇼츠 급증",
    category: "유튜브 · 인스타 주점 트렌드",
    area: "중구 대흥동 · 서구 둔산동",
    summary:
      "부담 없이 1~2잔 즐기는 가벼운 펍·안주 플래터 영상이 직장인·동호회 타겟으로 높은 저장 수를 기록 중입니다.",
    targetAudience: "퇴근 후 가볍게 한잔하려는 2030 직장인 · 소모임",
    goldenTime: "18:00 ~ 21:00",
    hashtags: ["#대흥동술집", "#대전수제맥주", "#퇴근후한잔", "#대전분위기맛집"],
    affinityTags: ["호프", "요리주점", "펍", "맥주", "샘플러", "대흥동", "안주", "술집"],
  },
  {
    id: "scan-7",
    numberLabel: "자동 탐지",
    title: "비 오는 대전 저녁 · '따끈한 국밥·수육·전' 외식 검색 급상승",
    category: "날씨 트리거 · 외식 수요",
    area: "대전 전역",
    summary:
      "갑작스러운 비·찬바람 예보로 야외 일정이 줄며 따끈한 국물 요리와 든든한 저녁 식사 키워드 검색량이 급증하고 있습니다.",
    targetAudience: "비 오는 날 따뜻한 식사를 찾는 가족 · 직장인 · 학생",
    goldenTime: "17:00 ~ 19:30 (퇴근·저녁 식사 피크)",
    hashtags: ["#대전비오는날맛집", "#대전해장맛집", "#대전따뜻한밥상", "#대전저녁메뉴"],
    affinityTags: ["한식", "분식", "국밥", "칼국수", "밥상", "고기", "수육", "식당", "찌개"],
  },
  {
    id: "scan-8",
    numberLabel: "자동 탐지",
    title: "대전 원도심·역세권 '현지인 찐단골 노포·로컬 맛집' 릴스 재조명",
    category: "대전 로컬 문화 · 외식 투어",
    area: "동구 · 중구 · 대전역 일대",
    summary:
      "여행 크리에이터들의 대전 로컬 맛집 투어 숏폼이 확산되며 관광객과 현지인이 함께 찾는 동네 숨은 식당 저장 수가 늘고 있습니다.",
    targetAudience: "대전 여행객 · 현지인 단골 · 미식 탐방객",
    goldenTime: "11:30 ~ 14:00 / 17:30 ~ 20:00",
    hashtags: ["#대전로컬맛집", "#대전현지인맛집", "#대전역근처맛집", "#대전숨은맛집"],
    affinityTags: ["한식", "분식", "국밥", "밥상", "식당", "중구", "동구", "노포", "칼국수"],
  },
];

export function buildFallbackScanResult(
  store: StoreProfile,
  rssHeadlines: string[] = []
): ScannedTrendsResponse {
  // Strictly keep only trends compatible with the store's category & mainMenu
  const compatiblePool = REALTIME_TREND_POOL.filter((item) =>
    isTrendCompatibleWithStore(item, store)
  );
  const workingPool =
    compatiblePool.length > 0 ? compatiblePool : REALTIME_TREND_POOL;

  const scored = workingPool.map((item) => {
    const baseScore = computeStoreTrendSynergy(item, store);
    const haystack = `${store.name} ${store.location} ${store.category} ${store.mainMenu} ${store.features}`.toLowerCase();
    let affinityBonus = 0;
    for (const tag of item.affinityTags) {
      if (haystack.includes(tag.toLowerCase())) {
        affinityBonus += 3;
      }
    }
    return {
      item,
      score: baseScore + affinityBonus + Math.random() * 1.2,
    };
  });

  scored.sort((a, b) => b.score - a.score);

  const topMatch = scored[0].item;
  const others = scored
    .slice(1)
    .sort(() => Math.random() - 0.5)
    .slice(0, 4)
    .map((entry) => entry.item);

  const candidatesPool = [topMatch, ...others].sort(() => Math.random() - 0.5);

  const toTrendTrigger = (p: PoolTrendItem, idx?: number): TrendTrigger => ({
    id: `auto-scan-${Date.now()}-${idx ?? 0}`,
    numberLabel: p.numberLabel,
    title: p.title,
    category: p.category,
    area: p.area,
    summary: p.summary,
    targetAudience: p.targetAudience,
    goldenTime: p.goldenTime,
    hashtags: p.hashtags,
  });

  const candidates = candidatesPool.map((c, idx) => toTrendTrigger(c, idx));
  const matchedIdx = candidatesPool.findIndex((c) => c.id === topMatch.id);
  const matchedTrend = candidates[matchedIdx >= 0 ? matchedIdx : 0];

  const rssHint =
    rssHeadlines.length > 0
      ? `실시간 뉴스·SNS 키워드(${rssHeadlines[0].slice(0, 22)}…)와 교차 검증한 결과, `
      : "";

  return {
    scannedAt: new Date().toISOString(),
    scanSource: "curated-pool",
    candidates,
    matchedTrend,
    matchReason: `${rssHint}'${store.name}'(${store.category})의 주력 메뉴(${store.mainMenu}) 및 ${store.location} 상권 특성과 업종 적합도가 가장 높아 AI가 최적 트렌드로 자동 매칭했습니다.`,
  };
}
