import guideChangdeokPalace from '../assets/images/guide_changdeok_palace_1794983619785.jpg';
import guideCheonggyecheonStream from '../assets/images/guide_cheonggyecheon_stream_1795744444882.jpg';
import guideGyeonguiForestPark from '../assets/images/guide_gyeongui_forest_park_1795743546787.jpg';
import guideIkseonInsadong from '../assets/images/guide_ikseon_insadong_1794983619655.jpg';
import guideKoreanDining from '../assets/images/guide_korean_dining_1794983620505.jpg';

export type Lang = 'en' | 'ko';

export type RouteCategory = 'all' | 'walk' | 'morning' | 'food' | 'evening' | 'daytrip';

export interface WalkingRoute {
  id: string;
  category: Exclude<RouteCategory, 'all'>;
  duration: string;
  distance: string;
  titleEn: string;
  titleKo: string;
  summaryEn: string;
  summaryKo: string;
  stops: { nameEn: string; nameKo: string; walkMin: string }[];
  hostTipEn: string;
  hostTipKo: string;
}

export interface NeighborhoodSpot {
  id: string;
  kickerEn: string;
  kickerKo: string;
  titleEn: string;
  titleKo: string;
  walkTimeEn: string;
  walkTimeKo: string;
  image: string;
  descriptionEn: string;
  descriptionKo: string;
  highlightsEn: string[];
  highlightsKo: string[];
}

export interface KoreanPhrase {
  ko: string;
  romanized: string;
  en: string;
  usageKo: string;
}

export const NEIGHBORHOOD_SPOTS: NeighborhoodSpot[] = [
  {
    id: 'gyeongui-forest',
    kickerEn: '01 · 5 Min Walk · Mapo Greenway',
    kickerKo: '01 · 도보 5분 · 마포 숲길 산책',
    titleEn: 'Gyeongui Line Forest Park & Local Café Street',
    titleKo: '경의선 숲길 산책로 & 마포 로컬 카페 거리',
    walkTimeEn: '5 min walk',
    walkTimeKo: '도보 5분 거리',
    image: guideGyeonguiForestPark,
    descriptionEn:
      'Just a 5-minute walk from Nakwon House, this beloved linear park built along a historic railway winds through Mapo with shaded wooden boardwalks, babbling streams, indie bakeries, and cozy neighborhood bistros leading toward Hongdae and Yeonnam-dong.',
    descriptionKo:
      '낙원하우스에서 걸어서 5분이면 닿는 마포의 대표 힐링 산책로입니다. 옛 철길을 따라 조성된 푸른 숲길과 실개천 옆으로 개성 있는 로컬 카페, 베이커리, 감성 맛집이 이어져 아침 조깅이나 저녁 산책 코스로 가장 추천합니다.',
    highlightsEn: [
      'Peaceful morning coffee walk & evening lantern stroll (5 min walk)',
      'Lined with artisan bakeries, bookshops & local Korean BBQ spots',
      'Direct greenway walk connecting Gongdeok, Daeheung & Hongdae',
    ],
    highlightsKo: [
      '아침 산책·조깅부터 저녁 노을 산책까지 완벽한 도보 5분 코스',
      '마포 로컬 베이커리, 감성 카페, 독립 서점 및 인기 맛집 밀집',
      '공덕·대흥·신촌·홍대 연트럴파크까지 이어지는 도심 숲길',
    ],
  },
  {
    id: 'ikseon-insadong',
    kickerEn: '02 · Heritage Alleys',
    kickerKo: '02 · 한옥 골목 산책',
    titleEn: 'Ikseon-dong & Insadong Culture Street',
    titleKo: '익선동 한옥마을 & 인사동 문화의 거리',
    walkTimeEn: '10–15 min by subway',
    walkTimeKo: '지하철 10~15분 거리',
    image: guideIkseonInsadong,
    descriptionEn:
      'Just 10–15 minutes by subway from Nakwon House, discover century-old hanok lanes transformed into specialty tea rooms, handmade ceramic studios, and traditional calligraphy workshops along Insadong-gil.',
    descriptionKo:
      '낙원하우스에서 지하철 10~15분 거리에 이어지는 100년 한옥 골목 익선동과 전통 공예·찻집·화랑이 모인 인사동 문화의 거리입니다.',
    highlightsEn: [
      'Ssamziegil open-air craft courtyard (short stroll from station)',
      'Traditional Korean tea houses & rooftop hanok bakeries',
      'Jogyesa Temple lantern courtyard nearby',
    ],
    highlightsKo: [
      '인사동 쌈지길 공예 마당 (역에서 도보 이동)',
      '전통 쌍화차·다도 체험 찻집 및 한옥 베이커리',
      '조계사 연등 마당 연계 산책',
    ],
  },
  {
    id: 'dining-markets',
    kickerEn: '03 · Local Dining',
    kickerKo: '03 · 종로 미식 골목',
    titleEn: 'Jongno Classics & Gwangjang Market',
    titleKo: '종로 노포 맛집 & 광장시장',
    walkTimeEn: '10–15 min by subway',
    walkTimeKo: '지하철 10~15분 거리',
    image: guideKoreanDining,
    descriptionEn:
      'Reachable in 10–15 minutes by subway—explore Seoul’s classic rice cake alley, cozy stone-pot bibimbap kitchens, and vibrant Gwangjang Market stalls serving crispy bindaetteok and knife-cut noodles.',
    descriptionKo:
      '지하철 10~15분 거리에서 서울의 오랜 전통 떡집 골목부터 돌솥비빔밥, 할매 순대국, 광장시장 빈대떡과 칼국수까지 현지인의 식탁을 만납니다.',
    highlightsEn: [
      'Classic Jongno rice cake alley & nostalgic local eateries',
      'Vegetarian-friendly temple food & bibimbap near Insadong',
      'Gwangjang Market street food hall (15 min by subway)',
    ],
    highlightsKo: [
      '종로 전통 떡집·아구찜 노포 먹자골목',
      '인사동 사찰음식 및 채식 비빔밥 전문점',
      '광장시장 빈대떡·마약김밥 먹자골목 (지하철 15분)',
    ],
  },
  {
    id: 'cheonggyecheon-stream',
    kickerEn: '04 · Urban Waterway & Night View',
    kickerKo: '04 · 호스트 추천 · 도심 물길 야경',
    titleEn: 'Cheonggyecheon Stream & Cheonggye Plaza',
    titleKo: '청계천 산책로 & 청계광장 야경',
    walkTimeEn: '10–15 min by subway',
    walkTimeKo: '지하철 10~15분 거리',
    image: guideCheonggyecheonStream,
    descriptionEn:
      'A serene 11 km restored stream flowing right through downtown Seoul. Hop off at Gwanghwamun Station (Line 5) to enjoy Cheonggye Plaza’s waterfall, stepping stones, illuminated Joseon-era Gwangtonggyo Bridge, and breezy evening walks.',
    descriptionKo:
      '서울 도심 한가운데를 가로지르는 맑은 생태 하천 산책로입니다. 5호선 광화문역·종로 일대에서 내려 청계광장 폭포와 징검다리, 은은한 조명이 비추는 광통교 야경을 따라 걸어보세요.',
    highlightsEn: [
      'Cheonggye Plaza cascading waterfall & illuminated stepping stones',
      'Historic Joseon stone bridge Gwangtonggyo & seasonal Lantern Festival',
      'Direct easy ride via Line 5 (Gwanghwamun Stn Exit 5)',
    ],
    highlightsKo: [
      '청계광장 폭포 · 징검다리 및 조선시대 석교 광통교 야경',
      '계절별 서울빛초롱축제 · 도심 야외 독서 휴식 명소',
      '공덕역 환승 5호선 광화문역 5번 출구 바로 연결',
    ],
  },
  {
    id: 'royal-palaces',
    kickerEn: '05 · UNESCO Palaces',
    kickerKo: '05 · 고궁 & 유네스코 유산',
    titleEn: 'Changdeokgung, Bukchon & Jongmyo Shrine',
    titleKo: '창덕궁 · 북촌 한옥마을 · 종묘',
    walkTimeEn: '10–15 min by subway',
    walkTimeKo: '지하철 10~15분 거리',
    image: guideChangdeokPalace,
    descriptionEn:
      'A quick 10–15 minute subway ride takes you straight to Donhwamun-ro for Changdeokgung Palace and its UNESCO Secret Garden, followed by scenic walks into Bukchon Hanok Village.',
    descriptionKo:
      '지하철 10~15분 거리에서 돈화문로를 따라 걸으면 유네스코 세계유산 창덕궁과 후원, 종묘, 그리고 고즈넉한 북촌 한옥마을이 한 번에 이어집니다.',
    highlightsEn: [
      'Free palace admission when wearing rented Hanbok',
      'Changdeokgung Secret Garden English tour (10:30 / 14:30)',
      'Closed Mondays (Gyeongbokgung closes Tuesdays)',
    ],
    highlightsKo: [
      '한복 착용 시 4대 궁궐 무료 입장',
      '창덕궁 후원 영어 해설 투어 (10:30 / 14:30)',
      '창덕궁 월요일 휴궁 (경복궁은 화요일 휴궁)',
    ],
  },
];

export const WALKING_ROUTES: WalkingRoute[] = [
  {
    id: 'gyeongui-forest-walk',
    category: 'walk',
    duration: '1–1.5 hrs',
    distance: '5 min walk · 2.2 km',
    titleEn: 'Gyeongui Line Forest Park & Café Stroll',
    titleKo: '경의선 숲길 산책 & 마포 로컬 카페 코스',
    summaryEn:
      'Start just 5 minutes on foot from Nakwon House along Seoul’s favorite tree-lined railway park—perfect for morning coffee, bakery hopping, or a relaxed sunset walk toward Hongdae.',
    summaryKo:
      '숙소에서 걸어서 5분 거리에 시작되는 경의선 숲길 산책 코스입니다. 푸른 나무 그늘과 물길을 따라 로컬 카페·베이커리를 즐기며 홍대·연남동 방면까지 여유롭게 걸어보세요.',
    stops: [
      { nameEn: 'Nakwon House → Gyeongui Forest Park', nameKo: '낙원하우스 → 경의선 숲길 진입', walkMin: '5 min walk' },
      { nameEn: 'Mapo Brick Café & Artisan Bakery Alley', nameKo: '마포 감성 카페 · 베이커리 골목', walkMin: '8 min' },
      { nameEn: 'Gyeongui Line Book Street & Shade Deck', nameKo: '경의선 책거리 · 숲길 데크 쉼터', walkMin: '15 min' },
      { nameEn: 'Hongdae / Yeonnam Greenway Café Stop', nameKo: '홍대 · 연남동 숲길 거리 여유 휴식', walkMin: '15 min' },
    ],
    hostTipEn:
      'Best enjoyed early morning (08:30–10:00) with fresh bakery coffee, or after sunset when warm cafe lights glow along the path.',
    hostTipKo:
      '오전 8시 반~10시 사이 갓 구운 빵과 커피를 들고 걷거나, 해 질 녘 은은한 조명이 켜진 저녁 산책 시간대를 추천합니다.',
  },
  {
    id: 'palace-morning',
    category: 'morning',
    duration: '2.5 hrs',
    distance: 'Subway 10–15 min',
    titleEn: 'Royal Palace & Hanok Morning Loop',
    titleKo: '창덕궁 · 북촌 오전 고궁 코스',
    summaryEn:
      'Just 10–15 minutes by subway from Nakwon House—an ideal first-morning itinerary combining royal palace architecture with quiet hanok photography lanes.',
    summaryKo:
      '낙원하우스에서 지하철 10~15분 거리에 있어 아침에 출발하기 좋은 코스입니다. 창덕궁 단청과 북촌의 한옥 지붕선을 여유롭게 둘러보세요.',
    stops: [
      { nameEn: 'Subway from Nakwon House (10–15m)', nameKo: '낙원하우스 출발 (지하철 이동)', walkMin: '10–15 min' },
      { nameEn: 'Changdeokgung Donhwamun Gate', nameKo: '창덕궁 돈화문', walkMin: '5 min walk' },
      { nameEn: 'Bukchon Viewpoint (Samcheong-ro)', nameKo: '북촌 한옥마을 5·6경', walkMin: '15 min' },
      { nameEn: 'Anguk Traditional Tea Stop', nameKo: '안국역 전통 찻집 휴식', walkMin: '10 min' },
    ],
    hostTipEn:
      'Reserve Secret Garden tickets online 6 days ahead, or join the morning courtyard walk at 09:00 AM.',
    hostTipKo:
      '창덕궁 후원은 6일 전 온라인 예매가 필요하며, 일반 전각은 오전 9시 입장 시 한적합니다.',
  },
  {
    id: 'market-feast',
    category: 'food',
    duration: '2 hrs',
    distance: 'Subway 10–15 min',
    titleEn: 'Jongno Heritage & Gwangjang Food Trail',
    titleKo: '인사동 · 광장시장 미식 투어',
    summaryEn:
      'A quick 10–15 minute subway ride connects you to classic Korean street food, roasted rice tea, and century-old Jongno flavors in one easy loop.',
    summaryKo:
      '지하철 10~15분 거리에서 인사동 전통 찻집과 광장시장의 대표 먹거리를 한 번에 즐길 수 있는 미식 코스입니다.',
    stops: [
      { nameEn: 'Subway to Jongno · Rice Cake Alley', nameKo: '지하철 이동 · 종로 떡골목', walkMin: '10–15 min' },
      { nameEn: 'Insadong Ssamziegil & Hotteok', nameKo: '인사동 쌈지길 · 꿀호떡', walkMin: '5 min' },
      { nameEn: 'Jongmyo Stone Wall Walk', nameKo: '종묘 돌담길', walkMin: '6 min' },
      { nameEn: 'Gwangjang Market East Gate', nameKo: '광장시장 먹자골목', walkMin: '10 min' },
    ],
    hostTipEn:
      'Bring small KRW cash bills (1,000 / 5,000 / 10,000 won) for market stalls; most accept cards too.',
    hostTipKo:
      '시장 노점 이용 시 소액 현금(천원·만원권)이나 티머니·카드를 준비하면 편리합니다.',
  },
  {
    id: 'lantern-evening',
    category: 'evening',
    duration: '1.5 hrs',
    distance: 'Subway 10–15 min',
    titleEn: 'Cheonggyecheon & Ikseon Lantern Stroll',
    titleKo: '청계천 야경 & 익선동 밤 산책',
    summaryEn:
      'Just 10–15 minutes by subway—wind down after sunset along illuminated Cheonggyecheon Stream, then grab dessert or craft makgeolli in Ikseon-dong.',
    summaryKo:
      '지하철 10~15분 거리에서 해 질 녘 조명이 켜진 청계천 물길을 따라 산책한 뒤, 익선동 한옥 펍·카페에서 하루를 마무리하세요.',
    stops: [
      { nameEn: 'Line 5 Gwanghwamun · Cheonggye Plaza Waterfall', nameKo: '5호선 광화문역 · 청계광장 폭포', walkMin: '10–15 min' },
      { nameEn: 'Gwangtonggyo Bridge & Stepping Stones', nameKo: '청계천 광통교 · 징검다리 물길', walkMin: '10 min' },
      { nameEn: 'Euljiro Neon & Craft Alley', nameKo: '을지로 감성 골목', walkMin: '10 min' },
      { nameEn: 'Ikseon-dong Lantern Lanes', nameKo: '익선동 야간 골목 산책', walkMin: '9 min' },
    ],
    hostTipEn:
      'Seoul streets around Cheonggyecheon and Jongno are bright and safe late into the evening, with easy subway connections back to Mapo.',
    hostTipKo:
      '청계천·종로 일대는 밤에도 조명이 밝고 안전하며, 지하철로 10~15분이면 마포 낙원하우스로 편하게 돌아올 수 있습니다.',
  },
  {
    id: 'namhansanseong-subway',
    category: 'daytrip',
    duration: 'Half-Day (4 hrs)',
    distance: 'Line 5 Subway · 45 min',
    titleEn: 'Namhansanseong UNESCO Fortress (Line 5)',
    titleKo: '남한산성 유네스코 산성 (지하철 5호선)',
    summaryEn:
      'Hop on purple Subway Line 5 right outside Nakwon House at Jongno 3-ga Station for a direct ride to Macheon, then hike forested fortress walls to Sujangdae Pavilion.',
    summaryKo:
      '숙소 앞 종로3가역 5호선을 타고 환승 없이 마천역까지 이동한 뒤, 숲길과 성곽길을 따라 수어장대 정상에 오르는 반나절 근교 코스입니다.',
    stops: [
      { nameEn: 'Jongno 3-ga Station (Line 5)', nameKo: '종로3가역 5호선 탑승', walkMin: '3 min walk' },
      { nameEn: 'Macheon Station Exit 1 → Bus 9 / 52', nameKo: '마천역 1번 출구 → 9·52번 버스', walkMin: '40 min' },
      { nameEn: 'Sujangdae Pavilion & Fortress Loop', nameKo: '수어장대 및 남한산성 성곽길', walkMin: '1.5 hrs' },
      { nameEn: 'Return via Sanseong Station (Line 8)', nameKo: '산성역(8호선) 방면 하산 귀가', walkMin: '45 min' },
    ],
    hostTipEn:
      'Tap the same T-money transit card when transferring from subway to Bus 9 within 30 minutes for an automatic transfer discount.',
    hostTipKo:
      '마천역이나 산성역에서 마을버스 환승 시 티머니(교통카드)를 태그하면 통합 환승 할인이 자동 적용됩니다.',
  },
  {
    id: 'bukhansanseong-subway',
    category: 'daytrip',
    duration: 'Half-Day (3.5 hrs)',
    distance: 'Line 3 Subway · 35 min',
    titleEn: 'Bukhansanseong & Eunpyeong Hanok (Line 3)',
    titleKo: '북한산성 대서문 & 은평 한옥마을 (3호선)',
    summaryEn:
      'Take orange Subway Line 3 straight from Jongno 3-ga to Gupabal Station to visit Bukhansanseong Valley, Daeseomun Gate, and mountain-framed Eunpyeong Hanok Village.',
    summaryKo:
      '종로3가역 3호선을 타고 구파발역까지 한 번에 이동해, 웅장한 북한산 바위 봉우리 아래 대서문 계곡과 은평 한옥마을을 둘러보는 코스입니다.',
    stops: [
      { nameEn: 'Jongno 3-ga Station (Line 3)', nameKo: '종로3가역 3호선 직통 탑승', walkMin: '3 min walk' },
      { nameEn: 'Gupabal Station Exit 1 → Bus 704 / 34', nameKo: '구파발역 1번 출구 → 704·34번 버스', walkMin: '24 min' },
      { nameEn: 'Daeseomun Gate & Mountain Valley', nameKo: '북한산성 대서문 및 계곡 산책', walkMin: '1.5 hrs' },
      { nameEn: 'Eunpyeong Hanok Village Tea Café', nameKo: '은평 한옥마을 북한산 뷰 카페', walkMin: '12 min bus' },
    ],
    hostTipEn:
      'No hiking boots required for the gentle paved valley walk past Daeseomun Gate—and Jingwansa Temple nearby serves serene temple scenery.',
    hostTipKo:
      '대서문까지는 완만한 포장길이라 일반 운동화로도 충분하며, 인근 진관사 계곡 사찰 산책도 함께 추천합니다.',
  },
  {
    id: 'folkvillage-express-bus',
    category: 'daytrip',
    duration: 'Half / Full-Day (5 hrs)',
    distance: 'Express Bus / Line 1 · 50–55 min',
    titleEn: 'Korean Folk Village & Suwon Hwaseong (Bus / Line 1)',
    titleKo: '한국민속촌 · 수원화성 (광역버스 · 1호선)',
    summaryEn:
      'Board a Red Express Bus from Jongno 2-ga (6 min walk) straight to the Korean Folk Village in Yongin, or ride Line 1 directly to UNESCO Suwon Hwaseong Fortress.',
    summaryKo:
      '도보 6분 거리 종로2가 정류장에서 빨간 광역버스(5001-1·1560번)로 용인 한국민속촌에 가거나, 1호선 직통으로 수원화성을 다녀오는 대표 근교 투어입니다.',
    stops: [
      { nameEn: 'Jongno 2-ga → Red Bus 5001-1 / 1560', nameKo: '종로2가 정류장 → 광역버스 5001-1·1560', walkMin: '6 min walk' },
      { nameEn: 'Korean Folk Village Thatched Hanoks', nameKo: '한국민속촌 초가집 · 농악 공연', walkMin: '55 min bus' },
      { nameEn: 'Or Line 1 Jongno 3-ga → Suwon Station', nameKo: '또는 종로3가 1호선 직통 → 수원역', walkMin: '50 min rail' },
      { nameEn: 'Suwon Hwaseong Fortress Ramparts', nameKo: '수원화성 성곽길 · 행리단길', walkMin: '1.5 hrs' },
    ],
    hostTipEn:
      'Red Express Buses depart every 10–15 minutes from the center bus lane at Jongno 2-ga; tap your T-money card both boarding and exiting.',
    hostTipKo:
      '광역버스는 종로2가 중앙버스전용차로 정류장에서 10~15분 간격으로 출발하며, 승하차 시 모두 교통카드를 태그하세요.',
  },
];

export const KOREAN_PHRASES: KoreanPhrase[] = [
  {
    ko: '안녕하세요',
    romanized: 'An-nyeong-ha-se-yo',
    en: 'Hello / Good day',
    usageKo: '인사할 때',
  },
  {
    ko: '감사합니다',
    romanized: 'Gam-sa-ham-ni-da',
    en: 'Thank you very much',
    usageKo: '감사 표현',
  },
  {
    ko: '이거 하나 주세요',
    romanized: 'I-geo ha-na ju-se-yo',
    en: 'One of this, please',
    usageKo: '음식·물건 주문',
  },
  {
    ko: '카드 결제 되나요?',
    romanized: 'Ka-deu gyeol-je doe-na-yo?',
    en: 'Can I pay by card?',
    usageKo: '결제 문의',
  },
  {
    ko: '화장실이 어디예요?',
    romanized: 'Hwa-jang-sil-i eo-di-ye-yo?',
    en: 'Where is the restroom?',
    usageKo: '길·시설 문의',
  },
  {
    ko: '안 맵게 해주세요',
    romanized: 'An maep-ge hae-ju-se-yo',
    en: 'Not spicy, please',
    usageKo: '식당 요청',
  },
];
