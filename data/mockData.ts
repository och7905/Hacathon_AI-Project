import {
  DaejeonContextData,
  StorePreset,
  StoreProfile,
  TimelineCutPlaceholder,
  TrendTrigger,
} from "@/types/marketing";

export const DAEJEON_CONTEXT: DaejeonContextData = {
  city: "대전광역시",
  districts: [
    {
      id: "eunhaeng-daeheung",
      name: "은행동·대흥동 성심당 상권",
      summary:
        "성심당 본점을 중심으로 주말 외지 관광객과 2030 커플 유동인구가 밀집되는 대전 대표 원도심 상권",
      keySpots: ["성심당 본점", "으능정이 문화의거리", "중앙로 지하상가", "대흥동 카페거리"],
      mainVisitors: ["빵지순례 관광객", "2030 데이트 커플", "원도심 감성 카페 탐방객"],
    },
    {
      id: "dunsan",
      name: "둔산동 상권",
      summary:
        "시청·법원·오피스와 대형 학원가가 공존해 평일 점심/퇴근 직장인 및 주말 모임 수요가 높은 핵심 상권",
      keySpots: ["갤러리아 타임월드", "둔산동 먹자골목", "정부대전청사", "보라매공원"],
      mainVisitors: ["2040 직장인", "학원가 학생·학부모", "주말 쇼핑객"],
    },
    {
      id: "gung-bongmyeong",
      name: "유성구 궁동·봉명동 상권",
      summary:
        "충남대·KAIST 대학가와 유성온천·갑천 수변 산책로가 맞물려 낮에는 대학생, 밤에는 러닝크루·회식 수요가 활발한 상권",
      keySpots: ["충남대학교 정문·로데오", "KAIST 일대", "갑천 수변공원", "봉명동 우산거리"],
      mainVisitors: ["대학생·대학원생", "야간 러닝 크루", "직장인 2차 회식객"],
    },
    {
      id: "busa-ballpark",
      name: "부사동 한화생명 볼파크 일대",
      summary:
        "프로야구 홈경기 일정에 따라 경기 전후 폭발적인 유동인구와 팬덤 소비가 발생하는 스포츠 특화 상권",
      keySpots: ["대전 한화생명 볼파크", "보문산 오거리", "대흥동·문창동 연결 골목"],
      mainVisitors: ["한화이글스 홈·원정 직관 팬", "유니폼 착용 단체 관람객", "가족 단위 팬"],
    },
  ],
  culturalKeywords: [
    {
      keyword: "성심당 빵지순례",
      description:
        "주말·연휴마다 오픈런과 긴 웨이팅이 형성되며, 대기 시간 동안 들를 인근 카페·휴식 공간 수요가 높음",
    },
    {
      keyword: "한화이글스 직관 및 승패 밈",
      description:
        "홈경기 승리 시 뒤풀이·축하 소비가 급증하고, 접전/패배 시에도 '오늘도 보살팬 위로' 등 유쾌한 팬덤 공감 마케팅이 잘 먹히는 로컬 정서",
    },
    {
      keyword: "꿈돌이·꿈씨 패밀리",
      description:
        "대전 마스코트 꿈돌이 및 꿈씨 패밀리 굿즈·포토존 열풍으로 귀여운 로컬 감성 콘텐츠의 바이럴 효율이 높음",
    },
    {
      keyword: "대전 칼국수·두부두루치기",
      description:
        "비 오는 날이나 쌀쌀한 저녁, 야구 직관 후 해장/식사로 가장 먼저 검색되는 대전 대표 소울푸드",
    },
    {
      keyword: "0시 축제",
      description:
        "매년 여름 중앙로~대전역 일대를 중심으로 야간 체류 인구가 대거 유입되는 대전 대표 대규모 도심 축제",
    },
  ],
};

export const STORE_PRESETS: StorePreset[] = [
  {
    id: "preset-cafe",
    presetLabel: "카페 프리셋",
    name: "성심당 옆 골목 로스터리",
    location: "중구 은행동",
    category: "카페",
    mainMenu: "흑임자 크림라떼, 대전 밤 휘낭시에",
    features:
      "성심당 본점 도보 2분 거리, 빵 포장 손님 대기·휴식 공간, 2030 관광객 타겟",
  },
  {
    id: "preset-kalguksu",
    presetLabel: "칼국수집 프리셋",
    name: "유성 불꽃 칼국수",
    location: "유성구 궁동",
    category: "한식·분식",
    mainMenu: "얼큰 소고기 칼국수, 한방 수육",
    features:
      "충남대·카이스트 인근, 비 오는 날이나 야구 이긴 날 해장·뒤풀이 손님 급증",
  },
  {
    id: "preset-pub",
    presetLabel: "야구 펍 프리셋",
    name: "대흥동 홈런 펍",
    location: "중구 대흥동",
    category: "호프·요리주점",
    mainMenu: "수제맥주 샘플러, 대전 매운 떡볶이 플래터",
    features:
      "한화생명 볼파크 인근, 유니폼 착용 손님 사이드 메뉴 서비스, 야구팬 성지",
  },
];

export const DEFAULT_STORE_PROFILE: StoreProfile = STORE_PRESETS[0];

export const TREND_TRIGGERS: TrendTrigger[] = [
  {
    id: "trend-1",
    numberLabel: "트렌드 #1",
    title: "성심당 주말 웨이팅 급증",
    category: "유동인구 급증",
    area: "중구 은행동",
    summary:
      "주말 오후 성심당 본점 대기 줄이 40분 이상 길어지며 인근 골목 카페·디저트 유입이 급증하고 있습니다.",
    targetAudience: "빵지순례 대기 중인 2030 외지 관광객 · 커플",
    goldenTime: "주말 13:30 ~ 15:30 (웨이팅 피크 직전)",
    hashtags: ["#성심당웨이팅", "#은행동카페", "#대전빵지순례", "#성심당근처맛집"],
  },
  {
    id: "trend-2",
    numberLabel: "트렌드 #2",
    title: "대전 갑천·엑스포 야간 러닝 크루 증가",
    category: "로컬 라이프스타일",
    area: "유성구 궁동·봉명동",
    summary:
      "선선한 저녁 시간대 갑천·엑스포 다리 일대 러닝 크루 및 산책객의 야간 식음료 탐색량이 상승 중입니다.",
    targetAudience: "2030 대학생 · 직장인 러닝 크루 · 야간 산책객",
    goldenTime: "평일·주말 19:30 ~ 21:30 (러닝 종료 직후)",
    hashtags: ["#대전러닝크루", "#갑천야경", "#궁동맛집", "#오운완대전"],
  },
  {
    id: "trend-3",
    numberLabel: "트렌드 #3",
    title: "한화생명 볼파크 홈경기 직후 관람객 이동",
    category: "스포츠 이벤트",
    area: "부사동·대흥동",
    summary:
      "홈경기 종료 시점에 맞춰 유니폼을 입은 대규모 팬들이 대흥동·은행동 먹자골목으로 빠르게 이동하고 있습니다.",
    targetAudience: "유니폼 착용 한화이글스 직관 팬 · 2040 단체 관람객",
    goldenTime: "경기 종료 20분 전 ~ 직후 1시간 (21:00 ~ 22:30)",
    hashtags: ["#한화생명볼파크", "#한화이글스직관", "#대흥동뒤풀이", "#대전야구맛집"],
  },
  {
    id: "trend-4",
    numberLabel: "트렌드 #4",
    title: "갑작스런 소나기 예보",
    category: "날씨 트리거",
    area: "대전 전역",
    summary:
      "오후 갑작스러운 비 소식으로 야외 일정이 취소되며 따뜻한 국물 요리 및 실내 아지트 검색이 급증하고 있습니다.",
    targetAudience: "비 피할 실내 공간을 찾는 커플 · 따끈한 국물 찾는 직장인/학생",
    goldenTime: "강수 시작 30분 전 ~ 피크 타임 (11:30 / 17:30)",
    hashtags: ["#대전비오는날", "#대전칼국수", "#비오는날데이트", "#대전실내맛집"],
  },
];

export const TIMELINE_PLACEHOLDERS: TimelineCutPlaceholder[] = [
  {
    id: "cut-1",
    timeRange: "0~3초",
    stepTitle: "시선 강탈 오프닝 (Hook)",
    badge: "도입부",
    description:
      "매장 대표 메뉴 클로즈업 또는 골목 입구 전경이 배치될 공간입니다.",
    cameraTip: "세로 9:16 구도 · 손떨림 방지 후 1초 줌인",
    captionHint: "자막 예시가 추천될 영역",
  },
  {
    id: "cut-2",
    timeRange: "3~8초",
    stepTitle: "핵심 매력 & 제조 과정 (Body)",
    badge: "전개부",
    description:
      "에스프레소 추출, 크림 토핑 등 생생한 현장감 컷 가이드가 표시됩니다.",
    cameraTip: "측면 45도 앵글 · 자연광 활용 추천",
    captionHint: "핵심 키워드 강조 자막 영역",
  },
  {
    id: "cut-3",
    timeRange: "8~15초",
    stepTitle: "방문 유도 & 위치 안내 (CTA)",
    badge: "마무리",
    description:
      "매장 위치 힌트, 오늘의 혜택 또는 팔로우 유도 문구가 들어갈 영역입니다.",
    cameraTip: "간판/매장 내부 분위기 풀샷 전환",
    captionHint: "행동 유도(CTA) 배너 영역",
  },
];
