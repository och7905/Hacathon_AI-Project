import { StoreProfile, TrendTrigger } from "@/types/marketing";

export type StoreBusinessType = "cafe_dessert" | "pub_bar" | "meal_restaurant";

const CAFE_DESSERT_STORE_KEYWORDS = [
  "카페",
  "커피",
  "로스터리",
  "베이커리",
  "제과",
  "디저트",
  "빵",
  "케이크",
  "쿠키",
  "마카롱",
  "아메리카노",
  "라떼",
  "티하우스",
];

const PUB_BAR_STORE_KEYWORDS = [
  "펍",
  "호프",
  "주점",
  "술집",
  "맥주",
  "포차",
  "이자카야",
  "와인",
  "하이볼",
  "요리주점",
];

const MEAL_RESTAURANT_STORE_KEYWORDS = [
  "한식",
  "분식",
  "국밥",
  "백반",
  "밥상",
  "식당",
  "칼국수",
  "국수",
  "수육",
  "찌개",
  "고기",
  "구이",
  "삼겹",
  "갈비",
  "김밥",
  "떡볶이",
  "일식",
  "중식",
  "양식",
  "파스타",
  "해장국",
  "설렁탕",
  "갈비탕",
];

const CAFE_DESSERT_TREND_KEYWORDS = [
  "두바이",
  "쫀득 쿠키",
  "쫀득쿠키",
  "쿠키",
  "디저트",
  "카페",
  "베이커리",
  "빵지순례",
  "딸기시루",
  "반갈샷",
  "티타임",
  "크림라떼",
  "아메리카노",
  "휘낭시에",
  "소금빵",
];

const MEAL_ONLY_TREND_KEYWORDS = [
  "칼국수",
  "국밥",
  "국물",
  "수육",
  "해장",
  "보양식",
  "한 끼",
  "따끈한 면",
  "찌개",
  "밥상",
];

const PUB_ONLY_TREND_KEYWORDS = [
  "하이볼",
  "수제맥주",
  "생맥주",
  "술집",
  "호프",
  "혼술",
  "2차",
];

export function classifyStoreType(store: StoreProfile): StoreBusinessType {
  const text = `${store.category} ${store.mainMenu} ${store.name}`.toLowerCase();

  if (PUB_BAR_STORE_KEYWORDS.some((kw) => text.includes(kw))) {
    return "pub_bar";
  }

  const hasMealKeyword = MEAL_RESTAURANT_STORE_KEYWORDS.some((kw) =>
    text.includes(kw)
  );
  const hasCafeKeyword = CAFE_DESSERT_STORE_KEYWORDS.some((kw) =>
    text.includes(kw)
  );

  if (hasCafeKeyword && !hasMealKeyword) {
    return "cafe_dessert";
  }

  if (hasMealKeyword) {
    return "meal_restaurant";
  }

  return hasCafeKeyword ? "cafe_dessert" : "meal_restaurant";
}

export function isTrendCompatibleWithStore(
  trend: Pick<
    TrendTrigger,
    "title" | "category" | "summary" | "targetAudience" | "hashtags"
  >,
  store: StoreProfile
): boolean {
  const storeType = classifyStoreType(store);
  const trendText = `${trend.title} ${trend.category} ${trend.summary} ${
    trend.targetAudience
  } ${trend.hashtags.join(" ")}`.toLowerCase();

  const isCafeTrend = CAFE_DESSERT_TREND_KEYWORDS.some((kw) =>
    trendText.includes(kw)
  );
  const isMealOnlyTrend = MEAL_ONLY_TREND_KEYWORDS.some((kw) =>
    trendText.includes(kw)
  );
  const isPubOnlyTrend = PUB_ONLY_TREND_KEYWORDS.some((kw) =>
    trendText.includes(kw)
  );

  if (storeType === "meal_restaurant") {
    // 한식·분식·국밥·식사 매장에 카페·디저트·쿠키 및 술집 전용 트렌드 절대 차단
    if (isCafeTrend || isPubOnlyTrend) return false;
    return true;
  }

  if (storeType === "pub_bar") {
    // 주점/펍 매장에 카페·디저트·쿠키 트렌드 차단
    if (isCafeTrend) return false;
    return true;
  }

  // cafe_dessert 매장에는 국밥·국물·해장·술집 전용 트렌드 차단
  if (isMealOnlyTrend || isPubOnlyTrend) return false;
  return true;
}

export function computeStoreTrendSynergy(
  trend: Pick<
    TrendTrigger,
    "title" | "category" | "area" | "summary" | "targetAudience" | "hashtags"
  >,
  store: StoreProfile
): number {
  if (!isTrendCompatibleWithStore(trend, store)) {
    return -1000;
  }

  let score = 20;
  const storeText = `${store.name} ${store.location} ${store.category} ${store.mainMenu} ${store.features}`.toLowerCase();
  const trendText = `${trend.title} ${trend.category} ${trend.area} ${trend.summary} ${
    trend.targetAudience
  } ${trend.hashtags.join(" ")}`.toLowerCase();

  const storeTokens = storeText
    .split(/[\s,·()>/]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  for (const token of storeTokens) {
    if (trendText.includes(token)) {
      score += 4;
    }
  }

  // Boost for Daejeon gu/dong match
  const districts = [
    "동구",
    "중구",
    "서구",
    "유성구",
    "대덕구",
    "은행동",
    "대흥동",
    "둔산동",
    "궁동",
    "봉명동",
    "용운동",
    "소제동",
    "부사동",
  ];
  for (const d of districts) {
    if (store.location.includes(d) && trend.area.includes(d)) {
      score += 8;
    }
  }

  return score;
}
