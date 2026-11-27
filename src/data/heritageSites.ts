export type HeritageId =
  | 'deoksugung'
  | 'hwaseong'
  | 'changdeokgung'
  | 'jongmyo'
  | 'gyeongbokgung'
  | 'bosingak'
  | 'namhansanseong'
  | 'bukhansanseong'
  | 'folkvillage'
  | 'gongsanseong'
  | 'mireuksaji'
  | 'seongsan';

export type TimeOfDay = 'morning' | 'sunset' | 'night';

export interface HeritageQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface HeritageSite {
  id: HeritageId;
  nameKo: string;
  nameEn: string;
  era: string;
  eraEn: string;
  location: string;
  locationEn: string;
  accentColor: string;
  /** World center of the architectural landmark */
  position: [number, number];
  /** Spawn / arrival spot when walking or teleporting to this site */
  spawnPos: [number, number];
  /** World coordinates of the inspectable cultural artifact pedestal */
  artifactPos: [number, number];
  artifactNameKo: string;
  artifactNameEn: string;
  summary: string;
  summaryEn: string;
  architecturalNote: string;
  architecturalNoteEn: string;
  quiz: HeritageQuiz;
  quizEn: HeritageQuiz;
}

export const HERITAGE_SITES: HeritageSite[] = [
  {
    id: 'deoksugung',
    nameKo: '덕수궁',
    nameEn: 'Deoksugung Palace',
    era: '조선 · 대한제국',
    eraEn: 'Joseon · Korean Empire',
    location: '지하철 10분 · 서울 중구',
    locationEn: '10m subway · Jung-gu',
    accentColor: '#D4A359',
    position: [0, -8],
    spawnPos: [0, 12],
    artifactPos: [0, 4.5],
    artifactNameKo: '대한제국 황제 어보 & 일월오봉도',
    artifactNameEn: 'Imperial Seal & Sun-Moon-Five-Peaks',
    summary:
      '고종이 대한제국을 선포하며 근대 국가의 자주독립을 천명했던 황궁입니다. 전통 목조건축인 중화전과 신고전주의 석조전이 한 공간에 조화롭게 어우러져 근대사의 숨결을 전합니다.',
    summaryEn:
      'Deoksugung is where Emperor Gojong proclaimed the Korean Empire in 1897 to declare modern sovereignty. It uniquely blends traditional timber halls like Junghwajeon with neoclassical stone architecture like Seokjojeon.',
    architecturalNote:
      '이층 월대(月臺) 위에 세워진 중화전은 황제의 상징인 용 문양을 추녀마루와 천장에 새겼으며, 앞마당 품계석과 함께 장엄한 궁궐 배치를 이룹니다.',
    architecturalNoteEn:
      'Built atop a two-tier granite Woldae terrace, Junghwajeon Hall features imperial dragon motifs on its eaves and ceiling, framed by courtyard rank stones for royal officials.',
    quiz: {
      question: '1897년 고종이 덕수궁(경운궁)에서 선포한 근대 국가의 이름은 무엇일까요?',
      options: ['대한제국', '고려왕조', '조선총독부', '신라왕국'],
      correctIndex: 0,
      explanation:
        '고종은 1897년 덕수궁(당시 경운궁)에서 황제 즉위식을 올리고 국호를 「대한제국」, 연호를 「광무」로 선포하였습니다.',
    },
    quizEn: {
      question: 'Which sovereign modern state did Emperor Gojong proclaim at Deoksugung Palace in 1897?',
      options: ['The Korean Empire', 'Goryeo Dynasty', 'Silla Kingdom', 'Balhae Kingdom'],
      correctIndex: 0,
      explanation:
        'In 1897, King Gojong ascended as Emperor at Deoksugung (then Gyeongungung) and proclaimed the Korean Empire (Daehan Jeguk).',
    },
  },
  {
    id: 'jongmyo',
    nameKo: '종묘',
    nameEn: 'Jongmyo Shrine',
    era: '조선 (1395) · 유네스코 세계유산',
    eraEn: 'Joseon (1395) · UNESCO',
    location: '지하철 10분 · 종로',
    locationEn: '10m subway · Jongno',
    accentColor: '#A6543A',
    position: [30, -44],
    spawnPos: [20, -30],
    artifactPos: [23.5, -33.5],
    artifactNameKo: '종묘제례악 편종 & 어책',
    artifactNameEn: 'Jongmyo Jeryeak Bells & Royal Tablet',
    summary:
      '낙원하우스에서 지하철 10분 거리에 위치한 유네스코 세계유산으로, 조선 왕과 왕비의 신주를 모신 왕실 사당입니다. 장엄하고 절제된 수평미가 돋보이는 정전과 종묘제례악이 살아 숨 쉬는 공간입니다.',
    summaryEn:
      'Just 10 minutes by subway from Nakwon House, UNESCO-listed Jongmyo is the royal Confucian shrine housing ancestral tablets of Joseon kings and queens, famed for its austere horizontal architecture and ritual court music.',
    architecturalNote:
      '정전(正殿)은 19칸의 긴 목조 기둥 열주와 넓은 박석 월대가 끝없이 이어지며 세계에서 가장 긴 단일 목조건축물 중 하나로 꼽힙니다.',
    architecturalNoteEn:
      'Jeongjeon Hall stretches across 19 bays of vermilion timber columns over a vast stone terrace, ranking among the longest single wooden structures in the world.',
    quiz: {
      question: '낙원하우스 바로 옆 종묘에서 왕실 제사를 올릴 때 연주되던 유네스코 인류무형문화유산은?',
      options: ['종묘제례악', '판소리 춘향가', '강강술래', '남사당놀이'],
      correctIndex: 0,
      explanation:
        '「종묘제례 및 종묘제례악」은 조선 왕실의 제사 의식과 편종·편경 등 전통 악무가 결합된 유네스코 인류무형문화유산입니다.',
    },
    quizEn: {
      question: 'Which UNESCO Intangible Cultural Heritage ritual music is performed at Jongmyo Shrine?',
      options: [
        'Jongmyo Jeryeak (Royal Ancestral Ritual Music)',
        'Pansori Folk Opera',
        'Ganggangsullae Circle Dance',
        'Namsadang Mask Play',
      ],
      correctIndex: 0,
      explanation:
        'Jongmyo Jeryeak blends bronze bell chimes (Pyeongjong), stone chimes, and stately court dance during Joseon royal ancestral ceremonies.',
    },
  },
  {
    id: 'gyeongbokgung',
    nameKo: '경복궁',
    nameEn: 'Gyeongbokgung',
    era: '조선 법궁 (1395)',
    eraEn: 'Main Royal Palace (1395)',
    location: '지하철 10분 · 종로',
    locationEn: '10m subway · Jongno',
    accentColor: '#3D7A6E',
    position: [-30, -44],
    spawnPos: [-20, -30],
    artifactPos: [-23.5, -33.5],
    artifactNameKo: '천상열차분야지도 & 경회루',
    artifactNameEn: 'Joseon Star Chart & Gyeonghoeru',
    summary:
      '1395년 태조 이성계가 창건한 조선 왕조 제일의 법궁입니다. 낙원하우스에서 지하철 10분 거리로 이동하면 수문장 교대식이 열리는 광화문과 연못 위 누각 경회루를 만날 수 있습니다.',
    summaryEn:
      'Founded in 1395 as the primary royal palace of the Joseon Dynasty, Gyeongbokgung is just 10 minutes by subway from Nakwon House—famous for its Royal Guard Ceremony and grand Gyeonghoeru banquet pavilion.',
    architecturalNote:
      '넓은 방형 연못 위에 48개의 돌기둥을 세워 지은 2층 누각 경회루는 왕이 외국 사신을 맞이하고 연회를 베풀던 조선 대표 누각 건축입니다.',
    architecturalNoteEn:
      'Gyeonghoeru Pavilion rises gracefully on 48 stone pillars above a square lotus pond, connected by granite bridges where Joseon kings hosted state banquets.',
    quiz: {
      question: '낙원하우스 게스트가 경복궁 방문 시 반드시 확인해야 하는 정기 휴궁일은 언제일까요?',
      options: ['매주 화요일', '매주 월요일', '매주 금요일', '연중무휴'],
      correctIndex: 0,
      explanation:
        '경복궁은 매주 화요일에 휴궁하며(창덕궁·덕수궁은 월요일 휴궁), 한복을 착용하면 무료로 입장할 수 있습니다.',
    },
    quizEn: {
      question: 'Which day of the week is Gyeongbokgung Palace closed for regular maintenance?',
      options: ['Tuesdays', 'Mondays', 'Fridays', 'Open every day'],
      correctIndex: 0,
      explanation:
        'Gyeongbokgung closes on Tuesdays (whereas Changdeokgung and Deoksugung close on Mondays). Guests wearing Hanbok enter free!',
    },
  },
  {
    id: 'bosingak',
    nameKo: '보신각',
    nameEn: 'Bosingak Pavilion',
    era: '조선 · 종로 도심',
    eraEn: 'Joseon · Jongno Center',
    location: '지하철 10분 · 종각',
    locationEn: '10m subway · Jonggak',
    accentColor: '#B8763A',
    position: [0, 44],
    spawnPos: [0, 29],
    artifactPos: [0, 34],
    artifactNameKo: '보신각 대종 모형',
    artifactNameEn: 'Bosingak Bronze Bell Relic',
    summary:
      '낙원하우스에서 지하철 10분 거리에 자리한 조선시대 종루입니다. 옛 도성의 사대문을 여닫는 시각을 알리던 곳이자 오늘날 매년 12월 31일 새해를 여는 제야의 종 타종 행사가 열리는 서울의 상징입니다.',
    summaryEn:
      'Just 10 minutes by subway from Nakwon House, Bosingak Belfry tolled the opening and closing of Seoul’s fortress gates during the Joseon era and hosts the iconic New Year’s Eve Bell-Ringing Ceremony.',
    architecturalNote:
      '화강암 기단 위에 2층 누각으로 세워진 개방형 목조 종각으로, 중앙에 웅장한 청동 대종이 걸려 있고 사방 처마가 유려하게 뻗어 있습니다.',
    architecturalNoteEn:
      'An open two-story timber pavilion atop a dressed granite platform, cradling a monumental cast-bronze bell beneath sweeping Giwa eaves.',
    quiz: {
      question: '조선시대 보신각 종을 아침(파루 33타)과 저녁(인정 28타)에 울렸던 가장 큰 목적은?',
      options: [
        '도성 성문을 열고 닫는 시각과 통행금지를 알리기 위해',
        '왕실 연회의 시작을 알리기 위해',
        '기상 예보와 강우량을 알리기 위해',
        '시장 상인의 개점 시간을 정하기 위해',
      ],
      correctIndex: 0,
      explanation:
        '보신각 종은 매일 새벽 33번(파루) 쳐서 성문을 열고 밤 28번(인정) 쳐서 성문을 닫고 통행을 알리던 한양의 시계탑 역할을 했습니다.',
    },
    quizEn: {
      question: 'Why was the Bosingak Bell rung 33 times at dawn and 28 times at dusk during Joseon?',
      options: [
        'To signal the opening and closing of Seoul’s city fortress gates',
        'To announce royal palace banquets',
        'To broadcast daily weather forecasts',
        'To open morning fish markets',
      ],
      correctIndex: 0,
      explanation:
        'Bosingak served as Joseon Seoul’s timekeeper—33 dawn tolls (Paru) opened the four great city gates, and 28 dusk tolls (Injeong) closed them.',
    },
  },
  {
    id: 'changdeokgung',
    nameKo: '창덕궁',
    nameEn: 'Changdeokgung',
    era: '조선 (1405) · 유네스코 세계유산',
    eraEn: 'Joseon (1405) · UNESCO',
    location: '지하철 10분 · 종로',
    locationEn: '10m subway · Jongno',
    accentColor: '#4A7C7E',
    position: [46, -16],
    spawnPos: [30, -10],
    artifactPos: [36, -12],
    artifactNameKo: '부용지 & 앙부일구 해시계',
    artifactNameEn: 'Buyongji Pond & Angbuilgu Sundial',
    summary:
      '자연 지형을 훼손하지 않고 산자락에 맞춰 지은 조선 최고의 자연친화적 궁궐이자 유네스코 세계유산입니다. 왕실의 휴식과 학문 공간이었던 후원(비원)의 부용지 일대가 백미로 꼽힙니다.',
    summaryEn:
      'Just 10 minutes by subway from Nakwon House, this UNESCO palace was harmonized with the natural hillside rather than flattening the terrain. Its Secret Garden (Huwon) centers around tranquil Buyongji Pond.',
    architecturalNote:
      '네모난 연못(땅)과 둥근 섬(하늘)은 천원지방(天圓地方) 사상을 담고 있으며, 연못에 두 다리를 담근 듯 세워진 부용정의 비례미가 돋보입니다.',
    architecturalNoteEn:
      'The square pond (Earth) and circular central island (Heaven) embody traditional Cheonwon-jibang cosmology, paired with Buyongjeong Pavilion resting gracefully on stilts in the water.',
    quiz: {
      question: '창덕궁 후원 부용지의 네모난 연못과 둥근 가운데 섬이 상징하는 전통 우주관은?',
      options: ['천원지방 (하늘은 둥글고 땅은 네모나다)', '음양오행', '풍수지리', '홍익인간'],
      correctIndex: 0,
      explanation:
        '부용지는 사각형 연못으로 땅을, 중앙의 원형 섬으로 하늘을 형상화한 전통 사상 「천원지방(天圓地方)」의 걸작입니다.',
    },
    quizEn: {
      question: 'What traditional cosmology is symbolized by Buyongji’s square pond and round central island?',
      options: [
        'Round Heaven, Square Earth (Cheonwon-jibang)',
        'Five Elements Theory',
        'Four Guardian Deities',
        'Solar Eclipse Cycle',
      ],
      correctIndex: 0,
      explanation:
        'The square pond basin represents Earth while the round pine-topped island represents Heaven—an iconic expression of Cheonwon-jibang.',
    },
  },
  {
    id: 'hwaseong',
    nameKo: '수원화성',
    nameEn: 'Suwon Hwaseong',
    era: '조선 후기 (1796)',
    eraEn: 'Late Joseon (1796)',
    location: '1호선 50분 · 수원',
    locationEn: 'Line 1 (50m) · Suwon',
    accentColor: '#C84B31',
    position: [0, -48],
    spawnPos: [0, -32],
    artifactPos: [5.5, -36],
    artifactNameKo: '화성성역의궤 & 거중기',
    artifactNameEn: 'Hwaseong Uigwe & Geojunggi Crane',
    summary:
      '정조가 효심과 개혁 정치의 이상을 담아 축성한 유네스코 세계유산입니다. 동양과 서양의 축성술을 융합하고 정약용의 거중기를 활용해 2년 9개월 만에 완공한 과학적 성곽입니다.',
    summaryEn:
      'A UNESCO World Heritage fortress built by King Jeongjo in 1796, blending Eastern and Western fortification engineering and completed in under three years with innovative pulley cranes.',
    architecturalNote:
      '벽돌과 화강암을 혼용한 성벽을 따라 홍예문(무지개 문), 적을 감시하는 공심돈, 그리고 연못 위 정자인 방화수류정이 예술적인 스카이라인을 이룹니다.',
    architecturalNoteEn:
      'Combining dressed granite and fired brick, the ramparts connect arched Hongyemun stone gates, hollow brick watchtowers (Gongsimdon), and lakeside pavilions.',
    quiz: {
      question: '수원화성 축성 시 정약용이 도르래의 원리를 이용해 무거운 돌을 들어 올린 발명품은?',
      options: ['측우기', '거중기', '자격루', '혼천의'],
      correctIndex: 1,
      explanation:
        '다산 정약용이 고안한 「거중기」는 도르래의 지렛대 원리를 적용해 적은 힘으로도 거대한 성돌을 안전하게 들어 올렸습니다.',
    },
    quizEn: {
      question: 'What pulley-based lifting machine did scholar Jeong Yak-yong invent to hoist heavy stones for Suwon Hwaseong?',
      options: ['Rain Gauge (Cheugugi)', 'Geojunggi Crane', 'Water Clock (Jagyeongnu)', 'Celestial Globe'],
      correctIndex: 1,
      explanation:
        'Jeong Yak-yong designed the Geojunggi using multiple compound pulleys, enabling workers to lift massive fortress blocks safely with minimal effort.',
    },
  },
  {
    id: 'namhansanseong',
    nameKo: '남한산성',
    nameEn: 'Namhansanseong',
    era: '조선 (1624) · 유네스코 세계유산',
    eraEn: 'Joseon (1624) · UNESCO',
    location: '5호선 45분 · 경기 광주',
    locationEn: 'Line 5 (45m) · Gwangju',
    accentColor: '#C27438',
    position: [48, 12],
    spawnPos: [32, 8],
    artifactPos: [37, 10],
    artifactNameKo: '수어장대 편액 & 조선 천자총통',
    artifactNameEn: 'Sujangdae Plaque & Joseon Bronze Cannon',
    summary:
      '종로3가역에서 지하철 5호선을 타고 마천역으로 이동해 약 45분이면 닿는 유네스코 세계유산 산성입니다. 12km에 이르는 성곽길과 정상부 지휘 누각 수어장대에서 서울 전경이 한눈에 펼쳐집니다.',
    summaryEn:
      'Reachable in ~45 minutes via Subway Line 5 directly from Jongno 3-ga to Macheon Station, UNESCO-listed Namhansanseong wraps 12 km of stone ramparts around forested peaks crowned by the two-story Sujangdae Command Pavilion.',
    architecturalNote:
      '남한산성 서장대에 세워진 2층 목조 누각 수어장대와 험준한 산 능선을 따라 쌓은 여장(성가퀴)이 어우러져 조선 산성 방어 건축의 정수를 보여줍니다.',
    architecturalNoteEn:
      'Sujangdae Command Pavilion rises two timber tiers atop the western summit ridge, anchored by crenellated granite fortress ramparts tailored to steep mountain contours.',
    quiz: {
      question: '남한산성 서쪽 정상에 세워진 2층 지휘 누각이자, ‘적의 움직임을 살피며 지킨다’는 뜻을 가진 건물은?',
      options: ['수어장대', '광화문', '첨성대', '부용정'],
      correctIndex: 0,
      explanation:
        '수어장대(守禦將臺)는 인조 대에 축조된 지휘소로, 남한산성 내 유일하게 남아 있는 대표적인 2층 목조 장대 건축입니다.',
    },
    quizEn: {
      question: 'What is the name of the iconic two-story Joseon military command pavilion at the summit of Namhansanseong?',
      options: ['Sujangdae Pavilion', 'Gwanghwamun Gate', 'Cheomseongdae Observatory', 'Buyongjeong Pavilion'],
      correctIndex: 0,
      explanation:
        'Sujangdae was built as the supreme mountain command post and remains Namhansanseong’s signature two-story timber pavilion overlooking Seoul.',
    },
  },
  {
    id: 'bukhansanseong',
    nameKo: '북한산성',
    nameEn: 'Bukhansanseong',
    era: '조선 숙종 (1711)',
    eraEn: 'Joseon (1711)',
    location: '3호선 35분 · 고양/은평',
    locationEn: 'Line 3 (35m) · Bukhansan',
    accentColor: '#5B8266',
    position: [-48, 10],
    spawnPos: [-32, 7],
    artifactPos: [-37, 8.5],
    artifactNameKo: '북한산 진흥왕 순수비',
    artifactNameEn: 'King Jinheung Silla Boundary Stele',
    summary:
      '낙원하우스 앞 종로3가역에서 지하철 3호선을 타고 환승 없이 구파발역(약 35분)에 내리면 도착하는 명산 산성입니다. 백운대·인수봉의 웅장한 화강암 암봉 아래 대서문과 계곡 숲길이 이어집니다.',
    summaryEn:
      'A direct 35-minute ride on Subway Line 3 from Jongno 3-ga to Gupabal Station brings you to Bukhansanseong—where Joseon stone gates like Daeseomun meet dramatic granite mountain peaks and pine-lined valleys.',
    architecturalNote:
      '거대한 화강암 봉우리를 천연 성벽으로 삼아 계곡 입구에 홍예문 대서문을 세우고, 12개의 성문과 암문을 유기적으로 연결했습니다.',
    architecturalNoteEn:
      'Natural granite peaks form towering living ramparts, anchored at the valley entrance by the arched Daeseomun Gatehouse and timber watchtower.',
    quiz: {
      question: '1711년 숙종 때 도성을 방어하기 위해 북한산 능선을 따라 쌓은 성곽의 대표 정문(서문) 이름은?',
      options: ['대서문', '흥인지문', '팔달문', '숭례문'],
      correctIndex: 0,
      explanation:
        '대서문(大西門)은 북한산성 계곡 초입에 자리한 정문으로, 현재도 북한산성 탐방로로 들어서는 대표 성문입니다.',
    },
    quizEn: {
      question: 'Which grand arched stone gate serves as the main western entrance to Bukhansanseong Fortress?',
      options: ['Daeseomun Gate', 'Heunginjimun Gate', 'Paldalmun Gate', 'Sungnyemun Gate'],
      correctIndex: 0,
      explanation:
        'Daeseomun stands at the forested valley entrance of Bukhansanseong, welcoming hikers beneath the towering granite peaks of Bukhansan.',
    },
  },
  {
    id: 'folkvillage',
    nameKo: '한국민속촌',
    nameEn: 'Korean Folk Village',
    era: '조선 생활사 · 전통마을',
    eraEn: 'Joseon Living Heritage',
    location: '광역버스 55분 · 용인',
    locationEn: 'Express Bus (55m) · Yongin',
    accentColor: '#C48D3F',
    position: [-24, 46],
    spawnPos: [-16, 31],
    artifactPos: [-19.5, 36],
    artifactNameKo: '전통 장독대 & 대나무 물레방아',
    artifactNameEn: 'Traditional Onggi Jars & Watermill',
    summary:
      '서울 도심 정류장에서 광역버스(5001-1·1560번)를 타면 약 55분 만에 닿는 살아있는 전통마을입니다. 조선 각 지방의 초가집·양반가·농악·줄타기를 생생히 체험할 수 있습니다.',
    summaryEn:
      'Catch Red Express Bus 5001-1 or 1560 from central Seoul for a 55-minute direct ride to the Korean Folk Village—featuring authentic Joseon thatched Choga cottages, aristocrat hanoks, and folk performances.',
    architecturalNote:
      '황금빛 볏짚을 얹은 둥근 초가지붕과 흙담, 마당 한쪽의 반질반질한 옹기 장독대, 그리고 시냇가 물레방아가 정겨운 한국 농촌 풍경을 재현합니다.',
    architecturalNoteEn:
      'Warm clay walls topped with golden rice-straw thatched roofs, sun-baked Onggi fermentation jar terraces, and a wooden watermill preserve Joseon rural architecture.',
    quiz: {
      question: '한국민속촌 마당마다 놓여 간장·된장·고추장을 발효·보관하던 한국 전통 옹기 공간의 이름은?',
      options: ['장독대', '온돌방', '대청마루', '서원'],
      correctIndex: 0,
      explanation:
        '장독대는 햇볕과 통풍이 잘되는 마당 양지에 돌단을 쌓고 숨 쉬는 옹기(항아리)를 모아 전통 장류를 숙성시키던 공간입니다.',
    },
    quizEn: {
      question: 'What is the traditional sunny stone terrace of breathable clay jars used to ferment soy sauce and kimchi pastes?',
      options: ['Jangdokdae', 'Ondol Floor', 'Daecheongmaru Hall', 'Seowon Academy'],
      correctIndex: 0,
      explanation:
        'Jangdokdae terraces hold glazed Onggi earthenware jars in sunlight and fresh air to naturally ferment soybean paste, soy sauce, and chili paste.',
    },
  },
  {
    id: 'gongsanseong',
    nameKo: '공산성',
    nameEn: 'Gongsanseong',
    era: '백제 웅진기',
    eraEn: 'Baekje Ungjin Era',
    location: '충남 공주',
    locationEn: 'Gongju, Chungnam',
    accentColor: '#9D6B53',
    position: [44, 34],
    spawnPos: [28, 26],
    artifactPos: [33, 28],
    artifactNameKo: '무령왕릉 금제관식 & 백제금동대향로',
    artifactNameEn: 'Baekje Gold Diadem & Incense Burner',
    summary:
      '백제가 한성에서 웅진(공주)으로 천도한 뒤 왕도를 수호했던 산성입니다. 금강이 굽이치는 천혜의 요새 위에 쌓은 성곽은 백제 역사의 중심지이자 유네스코 백제역사유적지구의 핵심입니다.',
    summaryEn:
      'A strategic mountain fortress overlooking the Geumgang River that protected the Baekje Kingdom after its capital moved to Ungjin (modern Gongju) in 475 CE.',
    architecturalNote:
      '능선을 따라 유연하게 이어지는 석축 성벽과 금서루·공북루 등 사방 문루가 산세와 자연스럽게 맞물려 웅진 백제의 기상을 보여줍니다.',
    architecturalNoteEn:
      'Its stone ramparts trace the natural mountain ridgeline, anchored by four wooden gatehouses such as Gongbukru facing the river.',
    quiz: {
      question: '백제가 475년 한성에서 수도를 옮겨 공산성을 중심으로 꽃피운 시대의 수도 이름은?',
      options: ['웅진 (공주)', '사비 (부여)', '경주', '평양'],
      correctIndex: 0,
      explanation:
        '백제는 고구려의 남하 이후 475년 「웅진」(오늘날 공주)으로 천도하여 64년간 왕도를 지키며 찬란한 중흥기를 열었습니다.',
    },
    quizEn: {
      question: 'What was the name of the Baekje capital guarded by Gongsanseong Fortress starting in 475 CE?',
      options: ['Ungjin (Gongju)', 'Sabi (Buyeo)', 'Gyeongju', 'Hanseong'],
      correctIndex: 0,
      explanation:
        'Baekje relocated its capital to Ungjin (present-day Gongju) in 475 CE, ushering in a 64-year cultural renaissance celebrated in the Royal Tomb of King Muryeong.',
    },
  },
  {
    id: 'mireuksaji',
    nameKo: '미륵사지',
    nameEn: 'Mireuksaji',
    era: '백제 무왕기',
    eraEn: 'Baekje King Mu Era',
    location: '전북 익산',
    locationEn: 'Iksan, Jeonbuk',
    accentColor: '#8B9A8B',
    position: [-44, 34],
    spawnPos: [-28, 26],
    artifactPos: [-34, 28],
    artifactNameKo: '미륵사지 석탑 & 금동 사리장엄구',
    artifactNameEn: 'Mireuksaji Pagoda & Golden Reliquary',
    summary:
      '동아시아 최대 규모의 백제 사찰 터로, 목탑에서 석탑으로 넘어가는 건축사적 전환점을 보여주는 미륵사지 석탑이 우뚝 서 있습니다. 2009년 탑 내부에서 발견된 사리장엄구는 백제 공예의 정수를 증명합니다.',
    summaryEn:
      'Site of the largest temple in the Baekje Kingdom, home to Korea’s oldest surviving stone pagoda—a monumental bridge between wooden and stone architecture.',
    architecturalNote:
      '돌을 나무 부재처럼 다듬어 기둥·평방·두공과 얇게 치켜올린 처마를 구현한 한국 최古·최大 석탑 양식입니다.',
    architecturalNoteEn:
      'Granite blocks were carved like timber beams, pillars, and gently upturned eaves, preserving early wooden pagoda joinery in enduring stone.',
    quiz: {
      question: '익산 미륵사지 석탑이 한국 건축사에서 갖는 가장 중요한 특징은 무엇일까요?',
      options: [
        '목탑의 양식을 충실히 돌로 재현한 현존 최고(最古) 석탑',
        '벽돌로만 쌓은 전탑',
        '조선 후기에 세워진 목조 탑',
        '금속으로 주조한 청동탑',
      ],
      correctIndex: 0,
      explanation:
        '미륵사지 석탑은 백제 무왕 대에 목조 건축의 결구 방식을 화강암으로 정교하게 옮겨 지은 우리나라에서 가장 오래되고 큰 석탑입니다.',
    },
    quizEn: {
      question: 'Why is the Mireuksaji Stone Pagoda considered a landmark in Korean architectural history?',
      options: [
        'It is Korea’s oldest stone pagoda, faithfully translating wooden pagoda structure into granite',
        'It was constructed entirely from kiln-fired red bricks',
        'It was built during the late Joseon era out of pine timber',
        'It was cast completely from solid bronze',
      ],
      correctIndex: 0,
      explanation:
        'Built under King Mu of Baekje, the Mireuksaji Pagoda pioneered Korean stone pagoda design by sculpting granite blocks to mimic traditional timber joinery.',
    },
  },
  {
    id: 'seongsan',
    nameKo: '성산일출봉',
    nameEn: 'Seongsan Ilchulbong',
    era: '신생대 화산 지형 · 세계자연유산',
    eraEn: 'Volcanic Tuff Cone · UNESCO Natural',
    location: '제주 서귀포',
    locationEn: 'Jeju Island',
    accentColor: '#3B82A6',
    position: [-48, -22],
    spawnPos: [-30, -14],
    artifactPos: [-34, -17],
    artifactNameKo: '수성화산 응회구 & 돌하르방',
    artifactNameEn: 'Tuff Cone Crater & Dol Hareubang',
    summary:
      '약 5천 년 전 바다 밑 화산 폭발로 솟아오른 세계적으로 희귀한 수성화산 응회구입니다. 99개의 뾰족한 암봉이 거대한 왕관처럼 분화구를 감싸고 있어 유네스코 세계자연유산으로 등재되었습니다.',
    summaryEn:
      'Sunrise Peak on Jeju Island is a rare hydrovolcanic tuff cone that erupted from a shallow seabed roughly 5,000 years ago, crowned by 99 jagged rocky peaks around an emerald crater.',
    architecturalNote:
      '바닷물과 마그마가 만나 형성된 층리 절벽과 푸른 분화구 초지, 그리고 제주 현무암으로 빚은 수호신 돌하르방이 어우러집니다.',
    architecturalNoteEn:
      'Layered volcanic ash cliffs meet the turquoise Jeju sea, guarded along the trail by basalt Dol Hareubang grandfather statues.',
    quiz: {
      question: '성산일출봉이 세계지질학적으로 귀중한 가치를 인정받는 형성 원인은 무엇일까요?',
      options: [
        '바닷물 속에서 마그마가 폭발해 만들어진 수성화산 응회구',
        '빙하가 깎아 만든 U자곡',
        '석회암이 녹아 생긴 카르스트 동굴',
        '강물이 운반한 삼각주 퇴적층',
      ],
      correctIndex: 0,
      explanation:
        '성산일출봉은 얕은 바다 밑에서 마그마와 바닷물이 만나 격렬히 폭발하며 화산재가 층층이 쌓여 형성된 대표적 「수성화산 응회구」입니다.',
    },
    quizEn: {
      question: 'How was Jeju’s Seongsan Ilchulbong formed geologically?',
      options: [
        'A hydrovolcanic tuff cone formed when rising magma exploded beneath shallow seawater',
        'A U-shaped valley carved by ancient glaciers',
        'A limestone karst cave collapse',
        'A river delta sediment deposit',
      ],
      correctIndex: 0,
      explanation:
        'Seongsan Ilchulbong is a textbook hydrovolcanic tuff cone created when molten magma reacted explosively with shallow coastal seawater.',
    },
  },
];

export const SITE_BY_ID: Record<HeritageId, HeritageSite> = HERITAGE_SITES.reduce(
  (acc, site) => {
    acc[site.id] = site;
    return acc;
  },
  {} as Record<HeritageId, HeritageSite>,
);
