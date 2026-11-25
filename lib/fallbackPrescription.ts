import { classifyStoreType } from "@/lib/trendMatcher";
import {
  MarketingPrescription,
  StoreProfile,
  TrendTrigger,
} from "@/types/marketing";

function truncateAlertTitle(raw: string): string {
  const chars = Array.from(raw.trim());
  if (chars.length <= 35) return raw.trim();
  return `${chars.slice(0, 34).join("")}…`;
}

export function buildFallbackPrescription(
  store: StoreProfile,
  trend: TrendTrigger
): MarketingPrescription {
  const firstMenu =
    store.mainMenu.split(",")[0]?.trim() || "오늘의 대표 메뉴";
  const storeType = classifyStoreType(store);
  const isCafe = storeType === "cafe_dessert";
  const isPub = storeType === "pub_bar";

  if (trend.id === "trend-1") {
    const offerTitle = isCafe
      ? `성심당 영수증 지참 시 ${firstMenu} 1,000원 할인`
      : `${store.location} 방문객 대상 '${firstMenu}' 든든한 한 상 패스트 주문`;
    const executionTip = isCafe
      ? `성심당 당일 영수증이나 쇼핑백을 소지한 고객에게 ${firstMenu} 1,000원 할인 또는 웨이팅 10분 내 테이크아웃 우선 제공 이벤트를 지금 바로 공지하세요.`
      : `${store.location} 일대를 찾은 관광객과 웨이팅 고객이 대기 전후로 든든하게 식사할 수 있도록 매장 앞 입간판에 '${firstMenu}' 빠른 제공 안내를 띄우세요.`;

    return {
      alertTitle: truncateAlertTitle(
        `🔥 ${trend.area} 인파 급증! ${store.name} 유입 찬스`
      ),
      whyNow: `주말 ${trend.area} 일대에 대규모 방문객이 몰리며 인근 ${store.location}에서 편하게 들를 곳을 찾는 유동인구가 급증하고 있습니다. ${store.name}의 '${firstMenu}'와 매장 강점을 앞세우면 대기 전후 방문객의 자연스러운 발길을 바로 매장으로 이끌 수 있습니다.`,
      recommendedOffer: {
        menuOrEvent: offerTitle,
        executionTip,
      },
      reelsGuide: {
        concept: `${trend.area} 인파 속에서 발견한 ${store.name} '${firstMenu}' 15초 골목 맛집 릴스`,
        audioStyle: isCafe
          ? "경쾌하고 산뜻한 주말 어쿠스틱 브이로그 BGM (115~120 BPM)"
          : "활기차고 리드미컬한 로컬 맛집 브이로그 BGM",
        cuts: [
          {
            time: "0~3초",
            shot: `${store.location} 골목에서 ${store.name} 매장 간판 쪽으로 들어가는 1인칭 시점`,
            caption: `${trend.area} 왔다면 여기 들러야 진짜 현지 코스!`,
          },
          {
            time: "3~8초",
            shot: `${firstMenu}가 정성스럽게 서빙되는 클로즈업과 매장 분위기 패닝 샷`,
            caption: `주문 즉시 나오는 ${store.name} 대표 '${firstMenu}'`,
          },
          {
            time: "8~15초",
            shot: "매장 테이블 위 메뉴 전체 샷과 위치 안내 자막 삽입",
            caption: `${store.location} ${store.name}에서 든든하게 즐기세요!`,
          },
        ],
      },
      copyPasteTexts: {
        instagramCaption: `오늘 ${trend.area} 나들이 오셨나요? ✨\n붐비는 거리 사이 ${store.location} '${store.name}'에서 제대로 된 '${firstMenu}' 즐기고 가세요!\n${store.features}\n\n#대전맛집 #${store.location.replace(/\s+/g, "")} #대전로컬맛집 #대전주말나들이 #오늘의추천메뉴`,
        storePopText: `✨ ${trend.area} 방문 손님 환영!\n'${store.name}' 오늘의 강력 추천\n대표 메뉴: ${firstMenu}\n(지금 바로 주문 가능합니다!)`,
      },
    };
  }

  if (trend.id === "trend-2") {
    const offerTitle = isCafe
      ? `러닝 인증 시 '${firstMenu}' 디카페인/아이스 사이즈업`
      : `야간 러닝·산책 후 '${firstMenu}' 오운완 든든 회복 세트`;
    const executionTip = isPub
      ? `오후 7시 이후 러닝 복장 또는 러닝 앱 기록 인증 시 시원한 음료 또는 사이드 토핑을 즉시 서비스하세요.`
      : `오늘 저녁 시간대 운동복·산책 인증 손님에게 '${firstMenu}' 주문 시 음료 또는 곁들임 반찬·사이드 1종 추가 혜택을 제공하세요.`;

    return {
      alertTitle: truncateAlertTitle(
        `🏃 야간 유동인구 증가! ${store.name} 저녁 손님 잡기`
      ),
      whyNow: `오늘 저녁 갑천·도심 일대 야간 러닝 크루와 산책객이 크게 늘며 운동 후 들를 ${store.location} 매장을 찾는 검색량이 상승 중입니다. '${firstMenu}'를 중심으로 오운완 인증 혜택을 열면 저녁 시간대 신규 단골을 빠르게 확보할 수 있습니다.`,
      recommendedOffer: {
        menuOrEvent: offerTitle,
        executionTip,
      },
      reelsGuide: {
        concept: `대전 야간 러닝·산책 후 ${store.name}에서 즐기는 완벽한 오운완 루틴`,
        audioStyle: "청량하고 리드미컬한 시티팝 또는 로파이 하우스 비트",
        cuts: [
          {
            time: "0~3초",
            shot: "대전 저녁 야경을 비춘 뒤 스마트워치 운동 기록 클로즈업",
            caption: "오늘 대전 야간 운동 완료! 이제 어디 가지?",
          },
          {
            time: "3~8초",
            shot: `${store.name}에 입장해 '${firstMenu}'를 받아 드는 생생한 컷`,
            caption: `운동 후 꿀맛 보장! ${firstMenu} 바로 나와요`,
          },
          {
            time: "8~15초",
            shot: "매장 테이블 위 메뉴와 편안한 저녁 분위기 풀샷",
            caption: `${store.location} ${store.name}, 오늘 오운완 인증 혜택 진행 중!`,
          },
        ],
      },
      copyPasteTexts: {
        instagramCaption: `오늘 밤 대전 야간 산책·러닝 하신 분들 주목! 🏃‍♂️✨\n운동 끝나고 그냥 들어가기 아쉽다면 ${store.location} '${store.name}'으로 오세요.\n지친 몸을 채워줄 '${firstMenu}' 정성껏 준비해 두었습니다!\n\n#대전러닝크루 #갑천야경 #오운완대전 #대전저녁맛집 #대전야간산책`,
        storePopText: `🏃 오늘의 오운완 인증 이벤트!\n러닝 앱 기록 보여주시면\n'${firstMenu}' 주문 시 웰컴 혜택 증정!\n(${store.name} · 오늘 저녁 한정)`,
      },
    };
  }

  if (trend.id === "trend-3") {
    const offerTitle = isPub
      ? `유니폼 착용 시 '사이드 안주' 무료 + 첫 잔 1,000원 할인`
      : `이글스 직관 티켓·유니폼 인증 '${firstMenu}' 팬덤 보너스`;
    const executionTip = isPub
      ? `경기 종료 20분 전 매장 앞 불을 밝히고, 한화이글스 유니폼이나 당일 모바일 티켓을 보여주면 즉시 사이드 메뉴를 무료 제공하는 2차 타임세일을 시작하세요.`
      : `경기 종료 직후 이동하는 직관 팬을 위해 유니폼 또는 당일 티켓 인증 시 '${firstMenu}' 주문 고객께 음료 또는 곁들임 사이드 1종을 추가 증정하세요.`;

    return {
      alertTitle: truncateAlertTitle(
        `⚾ 볼파크 직관 종료! ${store.name} 뒤풀이 타이밍`
      ),
      whyNow: `한화생명 볼파크 홈경기 종료에 맞춰 유니폼을 입은 팬들이 대전 주요 먹자골목으로 대거 이동하고 있습니다. ${store.location}에 위치한 ${store.name}이 직관 티켓·유니폼 이벤트를 지금 띄우면 경기 직후 식사·뒤풀이 유입을 선점할 수 있습니다.`,
      recommendedOffer: {
        menuOrEvent: offerTitle,
        executionTip,
      },
      reelsGuide: {
        concept: `한화생명 볼파크 직관 후 무조건 들려야 하는 ${store.name} 뒤풀이 성지 코스`,
        audioStyle: "신나는 브라스·응원가 느낌의 업비트 록/팝 사운드",
        cuts: [
          {
            time: "0~3초",
            shot: "야구 유니폼 뒷모습이 매장 문을 열고 신나게 들어오는 컷",
            caption: "오늘 야구 직관 끝나고 어디로 가야 국룰?",
          },
          {
            time: "3~8초",
            shot: `'${firstMenu}'가 테이블에 세팅되는 먹음직스러운 클로즈업`,
            caption: `이겨도 져도 한 상! ${firstMenu} 비주얼 미쳤다`,
          },
          {
            time: "8~15초",
            shot: "티켓/유니폼을 인증하며 특별 서비스를 받는 활기찬 모습",
            caption: `유니폼·당일 티켓 인증하면 오늘 특별 서비스까지!`,
          },
        ],
      },
      copyPasteTexts: {
        instagramCaption: `오늘 한화생명 볼파크 직관 다녀오신 최강한화 팬분들! ⚾🧡\n이겼으면 축배, 아쉬웠으면 든든하게 위로하러 ${store.location} '${store.name}'으로 모이세요!\n유니폼 또는 당일 티켓 인증 시 '${firstMenu}'와 함께 특별 서비스를 드립니다.\n\n#한화생명볼파크 #한화이글스직관 #대전뒤풀이맛집 #대전야구맛집 #대전로컬맛집`,
        storePopText: `⚾ 최강한화 직관 팬 환영!\n오늘 유니폼 · 당일 예매 티켓 인증 시\n'${firstMenu}' 주문 고객께 감사 서비스 증정!\n(${store.name} · 경기 종료 후 바로 시작)`,
      },
    };
  }

  if (trend.id === "trend-4") {
    const offerTitle = isCafe
      ? `소나기 피신 특가! '${firstMenu}' 우천 한정 타임 이벤트`
      : `비 오는 날 긴급! '${firstMenu}' 주문 시 곁들임 사이드·음료 혜택`;
    const executionTip = isCafe
      ? `소나기를 피해 들어오는 고객을 위해 젖은 우산 보관 존을 입구에 배치하고, 지금부터 2시간 동안 '${firstMenu}' 세트 할인 이벤트를 진행하세요.`
      : `지금 바로 매장 입구에 비 오는 날 추천 입간판을 내놓고, 강수 시간대 방문해 '${firstMenu}'를 주문한 고객에게 곁들임 반찬·사이드 또는 음료 혜택을 제공하세요.`;

    return {
      alertTitle: truncateAlertTitle(
        `☔ 갑작스런 소나기! ${store.name} 우천 맞춤 특가`
      ),
      whyNow: `갑작스러운 대전 비 소식으로 야외 일정을 접고 실내에서 따뜻한 한 끼나 휴식을 찾는 유동인구가 급증하고 있습니다. ${store.location}의 ${store.name}이 '${firstMenu}'로 우천 맞춤 혜택을 제안하면 비 오는 날 즉각적인 매장 유입으로 이어집니다.`,
      recommendedOffer: {
        menuOrEvent: offerTitle,
        executionTip,
      },
      reelsGuide: {
        concept: `비 오는 대전 오후, ${store.name}에서 따뜻하게 즐기는 '${firstMenu}' 숏폼`,
        audioStyle: isCafe
          ? "잔잔한 빗소리 ASMR + 따뜻한 어쿠스틱 재즈 피아노"
          : "빗소리 ASMR + 지글지글·보글보글 현장감 살린 따뜻한 BGM",
        cuts: [
          {
            time: "0~3초",
            shot: "매장 유리창에 맺힌 빗방울과 우산을 접고 들어오는 따뜻한 실루엣",
            caption: "갑자기 쏟아지는 대전 소나기, 딱 들어가기 좋은 곳",
          },
          {
            time: "3~8초",
            shot: `김이 모락모락 나거나 정성스레 준비된 '${firstMenu}' 초근접 클로즈업`,
            caption: `비 오는 날 진리, ${store.name} '${firstMenu}'`,
          },
          {
            time: "8~15초",
            shot: "포근한 조명 아래 아늑한 매장 내부 전경과 우천 혜택 자막",
            caption: `오늘 비 오는 날 한정 혜택! ${store.location} ${store.name}`,
          },
        ],
      },
      copyPasteTexts: {
        instagramCaption: `갑자기 내리는 대전 소나기, 어디로 들어가야 할지 고민되시죠? ☔\n지금 ${store.location} '${store.name}'은 따뜻한 온기와 '${firstMenu}'로 여러분을 기다리고 있습니다.\n오늘 우천 방문 고객을 위한 깜짝 혜택도 놓치지 마세요!\n\n#대전비오는날 #대전맛집 #${store.location.replace(/\s+/g, "")} #대전오늘뭐먹지 #대전실내맛집`,
        storePopText: `☔ 비 오는 날, 따뜻하게 쉬어가세요!\n'${store.name}' 우천 깜짝 이벤트\n대표 '${firstMenu}' 드시고\n오늘의 빗길 힐링 혜택 받아가세요!`,
      },
    };
  }

  // Dynamic matched/custom trends (auto-scanned or user-entered) tailored cleanly to storeType
  const shortTopic =
    trend.title.length > 22 ? `${trend.title.slice(0, 22)}…` : trend.title;

  const customOfferTitle = isCafe
    ? `'${shortTopic}' 기념 ${firstMenu} 오늘 한정 세트 혜택`
    : isPub
      ? `'${shortTopic}' 기념 ${firstMenu} 주문 시 웰컴 사이드 서비스`
      : `'${shortTopic}' 맞춤! ${firstMenu} 오늘 하루 든든 추가 혜택`;

  const customExecutionTip = isCafe
    ? `오늘 하루 매장 방문 후 SNS 인증 또는 트렌드 키워드를 말씀하시는 고객께 '${firstMenu}' 1,000원 할인 또는 사이즈업 혜택을 즉시 제공하세요.`
    : isPub
      ? `오늘 저녁 '${firstMenu}' 주문 테이블에 매장 추천 곁들임 안주 또는 첫 잔 할인 이벤트를 즉시 적용하고 입구 POP로 안내하세요.`
      : `오늘 점심·저녁 시간대 '${firstMenu}' 주문 고객에게 곁들임 사이드·공기밥/음료 추가 혜택을 제공하고, 매장 앞 배너로 가성비 한 상을 강조하세요.`;

  const customConcept = isCafe
    ? `'${shortTopic}' 이슈와 ${store.name} '${firstMenu}' 감성을 담은 15초 트렌드 릴스`
    : `'${shortTopic}' 흐름에 딱 맞춘 ${store.name} '${firstMenu}' 식욕 자극 15초 숏폼`;

  const customAudio = isCafe
    ? "릴스·쇼츠 인기 감성 어쿠스틱/시티팝 사운드 (115 BPM)"
    : "현장 조리 ASMR(김 모락·지글거림)이 돋보이는 경쾌한 먹방 브이로그 사운드";

  return {
    alertTitle: truncateAlertTitle(`⚡ ${shortTopic} · ${store.name} 찬스`),
    whyNow: `지금 대전에서 주목받는 '${trend.summary}' 흐름이 ${store.location} 일대 ${store.category} 고객 수요와 정확히 맞물리고 있습니다. ${store.name}의 대표 메뉴 '${firstMenu}'를 앞세워 당일 한정 혜택을 열면 즉각적인 방문과 재방문으로 이어집니다.`,
    recommendedOffer: {
      menuOrEvent: customOfferTitle,
      executionTip: customExecutionTip,
    },
    reelsGuide: {
      concept: customConcept,
      audioStyle: customAudio,
      cuts: [
        {
          time: "0~3초",
          shot: `${store.name} 매장 외관 또는 '${firstMenu}'가 처음 등장하는 시선 집중 줌인 컷`,
          caption: `요즘 대전에서 딱 뜨는 '${shortTopic}', 여기서는 '${firstMenu}'로 즐겨요!`,
        },
        {
          time: "3~8초",
          shot: `'${firstMenu}'의 가장 먹음직스러운 하이라이트(질감·온기·플레이팅) 클로즈업`,
          caption: `${store.name} 시그니처 ${firstMenu}, 보기만 해도 군침 도는 비주얼`,
        },
        {
          time: "8~15초",
          shot: "푸짐한 상차림/테이블 풀샷과 함께 매장 위치·오늘의 혜택 자막 삽입",
          caption: `${store.location} ${store.name} 오늘만 특별 이벤트 진행 중!`,
        },
      ],
    },
    copyPasteTexts: {
      instagramCaption: `요즘 대전에서 가장 주목받는 '${trend.title}'! 🔥\n${store.location} ${store.category} '${store.name}'에서도 이 타이밍에 딱 맞춰 '${firstMenu}' 특별 혜택을 준비했습니다.\n${store.features}\n\n#대전맛집 #대전로컬맛집 #${store.location.replace(/\s+/g, "")} #대전추천 #오늘뭐먹지`,
      storePopText: `⚡ 지금 뜨는 '${shortTopic}' 맞춤 추천!\n'${store.name}' 오늘 한정 혜택\n대표 메뉴: ${firstMenu}\n(직원에게 보고 오셨다고 말씀해 주세요!)`,
    },
  };
}
