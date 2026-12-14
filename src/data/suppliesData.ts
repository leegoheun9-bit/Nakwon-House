export type SuppliesLang = 'ko' | 'en';

export interface SupplyItem {
  id: string;
  no: string;
  categoryKo: string;
  categoryEn: string;
  titleKo: string;
  titleEn: string;
  price?: number;
  originPrice?: number;
  discountRate?: number;
  unitKo: string;
  whyKo: string;
  whyEn: string;
  tipKo: string;
  link: string;
  icon:
    | 'towel'
    | 'soap'
    | 'slipper'
    | 'mattress'
    | 'scent'
    | 'battery'
    | 'roller'
    | 'firstaid'
    | 'bedding'
    | 'pillow'
    | 'tissue'
    | 'trashbag';
}

/** 2026-12-09 쿠팡 파트너스에서 발급한 단축 링크·표시가 기준. 가격은 수시로 바뀐다. */
export const SUPPLY_ITEMS: SupplyItem[] = [
  {
    id: 'towel',
    no: '01',
    categoryKo: '침구 · 타월',
    categoryEn: 'Bedding & Towels',
    titleKo: '코튼리빙 호텔수건 200g 40수, 10개',
    titleEn: 'Cotton Living Hotel Towel 200g 40-count, 10 pcs',
    price: 32820,
    originPrice: 43840,
    discountRate: 25,
    unitKo: '10장 · 40수 코마사 200g',
    whyKo:
      '수건은 게스트가 가장 먼저 숙소의 급을 판단하는 물건입니다. 40수 코마사 200g은 호텔 납품 기준 두께라 몇 번 빨아도 보풀이 적게 일어납니다.',
    whyEn:
      'Guests judge a guesthouse by its towels first. A 200g 40-count cotton towel is the hotel-supply weight and stays fluffy through repeated washing.',
    tipKo:
      '1인 2장(샤워용·얼굴용) 기준으로 4인실이면 8장, 여기에 여유분 2장을 더해 10장을 한 세트로 돌립니다. 흰색·무지가 삶아 빨기 좋습니다.',
    link: 'https://link.coupang.com/a/jljyAN7nqu',
    icon: 'towel',
  },
  {
    id: 'refill',
    no: '02',
    categoryKo: '욕실 소모품',
    categoryEn: 'Bathroom Supplies',
    titleKo: '케라시스 대용량 리필 샴푸+바디워시 2개입 펜션 샤워장 업소용, 4L',
    titleEn: 'Kerasys Bulk Refill Shampoo + Body Wash Set, 4L',
    price: 25600,
    unitKo: '4L · 업소용 리필 2개입',
    whyKo:
      '객실마다 작은 어메니티를 새로 놓는 것보다 큰 펌프병에 리필하는 쪽이 쓰레기도 비용도 훨씬 적습니다. 4L면 4인실 기준 두세 달은 갑니다.',
    whyEn:
      'Refilling large pump bottles beats placing new mini amenities in every room — less waste, far lower cost. 4L lasts two to three months for a four-person room.',
    tipKo:
      '펌프병은 500ml~1L 투명 용기로 통일하고, 리필할 때 라벨에 날짜를 적어 두면 교체 시기를 놓치지 않습니다.',
    link: 'https://link.coupang.com/a/jljBXROxX2',
    icon: 'soap',
  },
  {
    id: 'slipper',
    no: '03',
    categoryKo: '객실 비품',
    categoryEn: 'Room Essentials',
    titleKo: '미코허그 업소용 호텔 일회용 슬리퍼 10개입',
    titleEn: 'Miko Hug Disposable Hotel Slippers, 10 pairs',
    price: 18900,
    unitKo: '10켤레 · 위생 포장',
    whyKo:
      '한국 게스트하우스는 실내화가 기본 예의입니다. 1박 게스트에게 일회용을 드리면 위생 걱정도, 분실 걱정도 없습니다.',
    whyEn:
      'Korean guesthouses expect indoor footwear. Disposable slippers for one-night guests avoid both hygiene doubts and lost-slipper replacement.',
    tipKo:
      '장기 투숙객에게는 세탁 가능한 EVA 슬리퍼를 따로 드리고, 일회용은 1~2박 게스트용으로만 쓰면 소모가 절반으로 줄어듭니다.',
    link: 'https://link.coupang.com/a/jljCYjuAIS',
    icon: 'slipper',
  },
  {
    id: 'mattress',
    no: '04',
    categoryKo: '침구 보호',
    categoryEn: 'Bedding Protection',
    titleKo: '코멧 홈 프리미엄 방수 매트리스 커버, 화이트',
    titleEn: 'Comet Home Premium Waterproof Mattress Cover, White',
    price: 10890,
    originPrice: 14500,
    discountRate: 24,
    unitKo: '방수 · 화이트',
    whyKo:
      '매트리스 한 장은 몇십만 원입니다. 음료를 쏟거나 화장품이 묻는 사고 한 번이면 커버 한 장 값의 몇 배를 잃습니다.',
    whyEn:
      'A mattress costs hundreds of thousands of won. One spilled drink is worth many times the price of a waterproof cover.',
    tipKo:
      '매트리스 위에 방수 커버, 그 위에 속커버·시트 순으로 덮으면 소리는 나지 않고 청소만 쉬워집니다. 베개도 같은 이유로 방수 커버를 권합니다.',
    link: 'https://link.coupang.com/a/jljFj3JETQ',
    icon: 'mattress',
  },
  {
    id: 'scent',
    no: '05',
    categoryKo: '냄새 관리',
    categoryEn: 'Air & Scent',
    titleKo: '코멧 디퓨저, 호텔무드, 500ml, 2개',
    titleEn: 'Comet Reed Diffuser, Hotel Mood, 500ml, 2 pcs',
    price: 11080,
    originPrice: 30000,
    discountRate: 63,
    unitKo: '500ml × 2',
    whyKo:
      '후기에서 가장 자주 갈리는 항목이 냄새입니다. 현관과 복도에 호텔 계열 향을 두면 첫인상이 달라집니다.',
    whyEn:
      'Smell is the most divisive point in reviews. A hotel-style scent at the entrance and in the corridor changes the first impression.',
    tipKo:
      '향이 강하면 게스트가 불편해하니 리드 스틱은 2~3개만 꽂고, 방 안에는 두지 말고 공용 공간에만 두세요.',
    link: 'https://link.coupang.com/a/jljGxqJjQO',
    icon: 'scent',
  },
  {
    id: 'battery',
    no: '06',
    categoryKo: '시설 관리',
    categoryEn: 'Facility Upkeep',
    titleKo: '벡셀 아이프라임 알카라인 AA건전지, 40개입',
    titleEn: 'Vexel iPrime Alkaline AA Batteries, 40 pcs',
    price: 14440,
    originPrice: 22000,
    discountRate: 34,
    unitKo: 'AA 40알',
    whyKo:
      '도어락 배터리가 나가면 게스트가 밤에 문 앞에 서게 됩니다. 예비 건전지 4알과 교체 주기를 정해 두는 것이 가장 싼 보험입니다.',
    whyEn:
      'A dead door-lock battery leaves a guest standing outside at night. Four spare cells and a replacement cycle are the cheapest insurance.',
    tipKo:
      '연 1회 교체를 원칙으로 하고, 체크인 청소 때 도어락 작동음을 확인하세요. 40알이면 도어락·리모컨·시계까지 2년치입니다.',
    link: 'https://link.coupang.com/a/jljI5PYZMG',
    icon: 'battery',
  },
  {
    id: 'roller',
    no: '07',
    categoryKo: '청소 도구',
    categoryEn: 'Cleaning Tools',
    titleKo: '코멧 사선컷팅 테이프 클리너 핸들 + 거치대 + 리필 10개',
    titleEn: 'Comet Lint Roller Set, Handle + Stand + 10 Refills',
    price: 12670,
    originPrice: 15900,
    discountRate: 20,
    unitKo: '핸들 + 거치대 + 리필 10개',
    whyKo:
      '이불과 커튼에 붙은 머리카락·먼지는 눈에 잘 띄는데, 청소기로는 잘 안 떨어집니다. 돌돌이는 퇴실 청소 30초를 아껴 줍니다.',
    whyEn:
      'Hair and dust on duvets and curtains are highly visible and vacuums miss them. A lint roller saves thirty seconds per checkout clean.',
    tipKo:
      '객실마다 하나씩 두고, 리필은 청소 카트에 2개씩 상비하세요. 10개 리필이면 한 시즌은 충분합니다.',
    link: 'https://link.coupang.com/a/jljK1VMjjo',
    icon: 'roller',
  },
  {
    id: 'firstaid',
    no: '08',
    categoryKo: '안전 · 응급',
    categoryEn: 'Safety & First Aid',
    titleKo: '한양 스피드 구급함 미니 10종 세트',
    titleEn: 'Hanyang Speed Mini First-Aid Kit, 10 Items',
    price: 9880,
    unitKo: '10종 구성 · 미니',
    whyKo:
      '밴드 하나, 소독 티슈 하나로 끝날 일이 없어서 사게 되는 것이 구급함입니다. 외국인 게스트에게는 설명 없이도 통하는 물건이 필요합니다.',
    whyEn:
      'A bandage or antiseptic wipe is often all it takes — but you need them at hand, and they work without words for foreign guests.',
    tipKo:
      '공용 주방이나 현관 옆에 눈에 띄게 두고, 반창고·소독제·핀셋은 6개월마다 채워 넣으세요. 사용 기한이 지난 약품은 바로 버립니다.',
    link: 'https://link.coupang.com/a/jljMZJGiTQ',
    icon: 'firstaid',
  },
  {
    id: 'bedding',
    no: '09',
    categoryKo: '침구 · 타월',
    categoryEn: 'Bedding & Towels',
    titleKo: '호텔 침구 세트',
    titleEn: 'Hotel Bedding Set',
    unitKo: '침구 세트',
    whyKo: '침구는 게스트가 가장 오래 닿는 물건이라 후기에 바로 반영됩니다. 침대마다 여유 세트를 두면 당일 턴오버가 쉬워집니다.',
    whyEn: 'Bedding is what guests touch longest, so it shows up in reviews. A spare set per bed makes same-day turnovers easy.',
    tipKo: '침대당 3세트(사용 중·세탁 중·여유)를 기준으로 돌리면 얼룩 사고에도 당황하지 않습니다.',
    link: 'https://link.coupang.com/a/jsRe8uXrPw',
    icon: 'bedding',
  },
  {
    id: 'pillow',
    no: '10',
    categoryKo: '침구 · 타월',
    categoryEn: 'Bedding & Towels',
    titleKo: '호텔 베개',
    titleEn: 'Hotel Pillow',
    unitKo: '베개',
    whyKo: '베개 높이가 안 맞으면 잠을 설쳤다는 후기가 남습니다. 단단한 것과 부드러운 것을 함께 두면 취향을 맞추기 쉽습니다.',
    whyEn: 'The wrong pillow height becomes a sleepless-night review. Offering firm and soft options covers most preferences.',
    tipKo: '1인 2개 기준으로 준비하고, 베개 커버는 침구와 같은 주기로 세탁하세요.',
    link: 'https://link.coupang.com/a/jsRjG1vQCO',
    icon: 'pillow',
  },
  {
    id: 'tissue',
    no: '11',
    categoryKo: '욕실 소모품',
    categoryEn: 'Bathroom Supplies',
    titleKo: '휴지 대용량',
    titleEn: 'Bulk Toilet Paper',
    unitKo: '대용량',
    whyKo: '휴지는 떨어지면 바로 불편해지는 소모품입니다. 대용량으로 사 두면 재고 걱정이 줄고 단가도 낮아집니다.',
    whyEn: 'Running out of toilet paper is an instant complaint. Buying in bulk lowers unit cost and stock worries.',
    tipKo: '욕실마다 예비 2롤을 두고, 청소 점검 때 남은 양을 확인하세요.',
    link: 'https://link.coupang.com/a/jsRoMFaTeK',
    icon: 'tissue',
  },
  {
    id: 'trashbag',
    no: '12',
    categoryKo: '청소 도구',
    categoryEn: 'Cleaning Tools',
    titleKo: '쓰레기봉투 대용량',
    titleEn: 'Bulk Trash Bags',
    unitKo: '대용량',
    whyKo: '퇴실 청소마다 쓰는 소모품이라 대용량 구매가 기본입니다. 규격이 맞으면 봉투가 찢어지는 일이 줄어듭니다.',
    whyEn: 'Used at every checkout clean, so bulk buying is standard. The right size means fewer torn bags.',
    tipKo: '쓰레기통 규격에 맞는 크기를 고르고, 객실마다 예비 봉투를 넣어 두세요.',
    link: 'https://link.coupang.com/a/jsRrazx3NA',
    icon: 'trashbag',
  },
];

export const SUPPLY_TOTAL = SUPPLY_ITEMS.reduce((sum, item) => sum + (item.price ?? 0), 0);

export const SUPPLY_CHECKLIST = [
  {
    ko: '퇴실 후 10분 점검 — 침구·수건 수량, 매트리스 커버 오염, 슬리퍼·어메니티 재고',
    en: 'Ten-minute checkout check — linen and towel count, mattress cover stains, slipper and amenity stock',
  },
  {
    ko: '월 1회 — 도어락·리모컨 건전지, 디퓨저 잔량, 구급함 소모품',
    en: 'Monthly — door-lock and remote batteries, diffuser level, first-aid consumables',
  },
  {
    ko: '분기 1회 — 수건 보풀 상태, 방수 커버 세탁, 커튼 돌돌이 청소',
    en: 'Quarterly — towel pilling, waterproof cover wash, curtain lint cleaning',
  },
];
