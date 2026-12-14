import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bus,
  Check,
  Compass,
  Copy,
  ExternalLink,
  Images,
  Mail,
  MapPin,
  Phone,
  Play,
  Send,
  Train,
  Volume2,
  QrCode,
  Star,
  Car,
  PawPrint,
  Wifi,
  BedDouble,
  Users,
  Clock,
} from 'lucide-react';
import { HERITAGE_SITES } from '../data/heritageSites';
import {
  KOREAN_PHRASES,
  Lang,
  NEIGHBORHOOD_SPOTS,
  RouteCategory,
  WALKING_ROUTES,
} from '../data/nakwonGuideData';

const HOST_EMAIL = 'leegoheun9@gmail.com';
// FormSubmit(무료 · 계정 불필요)로 실제 메일이 도착하는 문의 폼.
// 브라우저가 폼을 직접 POST해서 CORS 없이 전송하고, 전송 뒤 _next 주소로 감사 패널과 함께 돌아온다.
// action에는 메일 주소 대신 FormSubmit이 발급한 익명 문자열을 쓴다(주소 수집·스팸 노출 방지).
const INQUIRY_ENDPOINT = 'https://formsubmit.co/bbcb68d04537ed6791db2159fdb34d80';

// 첫 화면 객실 사진 — 1MB PNG 대신 20KB WebP로 미리 줄여 두어 느린 회선에서도 빈 박스가 남지 않는다.
const HERO_ROOM_IMAGE = '/assets/room/nakwon-room-hero-v1.webp';
// 로딩이 끝나기 전에 깔아 두는 흐린 미리보기(20px, 80바이트).
const HERO_ROOM_PLACEHOLDER =
  'data:image/webp;base64,UklGRkgAAABXRUJQVlA4IDwAAACwAwCdASoUAAwAPu1iqU2ppaOiMAgBMB2JYwAAWodRf6IEGW8QAAD+WVPGYHlCiorh+/Ka11c0I7AAAAA=';
const readSentFlag = (): boolean => {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('sent') === '1';
};

const INQUIRY_TOPICS = [
  {
    value: 'airport',
    en: 'Airport Bus / Late Check-in',
    ko: '공항버스 · 심야 체크인 안내',
  },
  {
    value: 'dining',
    en: 'Restaurant / Dietary Recommendation',
    ko: '식당 추천 · 채식/할랄 문의',
  },
  {
    value: 'hanbok',
    en: 'Hanbok & Palace Tour Tips',
    ko: '한복 대여 · 고궁 투어 문의',
  },
];

const BOOKING_PLATFORMS = [
  {
    id: 'airbnb',
    label: 'Airbnb',
    en: 'https://www.airbnb.com/rooms/700154148870481690',
    ko: 'https://www.airbnb.co.kr/rooms/700154148870481690',
  },
  {
    id: 'booking',
    label: 'Booking.com',
    en: 'https://www.booking.com/hotel/kr/new-open-mapo-daeheungyeog4bungeori-aneughagoggalggeumhansugso-gajogdongbansugso.en-gb.html',
    ko: 'https://www.booking.com/hotel/kr/new-open-mapo-daeheungyeog4bungeori-aneughagoggalggeumhansugso-gajogdongbansugso.ko.html',
  },
  {
    id: 'agoda',
    label: 'Agoda',
    en: 'https://www.agoda.com/nakwon-15-20-4/hotel/seoul-kr.html',
    ko: 'https://www.agoda.com/ko-kr/nakwon-15-20-4/hotel/seoul-kr.html',
  },
];

const STAYGUIDE_URL = 'https://stayguide-amber.vercel.app/#/create';
const STAYGUIDE_DEMO_URL = 'https://stayguide-amber.vercel.app/#/sample';
const INSTAGRAM_URL = 'https://www.instagram.com/seoul.nakwonhouse/';
const WEHOME_URL = 'https://www.wehome.me/rooms/2014152';
const STAY_ADDRESS_KO = '서울특별시 마포구 백범로17길 47-6 1층';
const STAY_ADDRESS_EN = '1F, 47-6 Baekbeom-ro 17-gil, Mapo-gu, Seoul';
const MAP_LINKS = [
  { label: 'Google Maps', href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(STAY_ADDRESS_EN) },
  { label: 'Naver Map', href: 'https://map.naver.com/p/search/' + encodeURIComponent(STAY_ADDRESS_KO) },
  { label: 'Kakao Map', href: 'https://map.kakao.com/?q=' + encodeURIComponent(STAY_ADDRESS_KO) },
];

interface NakwonGuidePageProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  onLaunch3DTour: () => void;
}

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
  /** 로딩 전에 깔아 둘 흐린 미리보기(data URI) */
  placeholder?: string;
  /** 첫 화면처럼 바로 보여야 하는 이미지: 즉시·높은 우선순위로 받는다 */
  priority?: boolean;
  width?: number;
  height?: number;
}

const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  placeholder,
  priority = false,
  width,
  height,
}) => {
  // 0 = 첫 시도, 1 = 캐시를 우회한 재시도, 2 = 두 번 실패해 대체 문구 표시.
  const [attempt, setAttempt] = useState(0);

  if (attempt > 1) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EAE6DD] text-[#16191D] p-6 text-center ${className}`}
      >
        <Compass className="w-8 h-8 text-[#1E5C55] mb-2" />
        <span className="text-sm font-medium">{fallbackTitle}</span>
      </div>
    );
  }

  // 일시적인 네트워크 오류로 사진이 비어 보이는 일을 줄이려고 한 번만 다시 받아 본다.
  const handleError = () => setAttempt((prev) => prev + 1);

  return (
    <img
      key={attempt}
      src={attempt === 0 ? src : `${src}${src.includes('?') ? '&' : '?'}retry=${attempt}`}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={handleError}
      className={className}
      style={
        placeholder
          ? {
              backgroundImage: `url(${placeholder})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }
          : undefined
      }
    />
  );
};

export const NakwonGuidePage: React.FC<NakwonGuidePageProps> = ({
  lang,
  onChangeLang,
  onLaunch3DTour,
}) => {
  const [routeFilter, setRouteFilter] = useState<RouteCategory>('all');
  const [copiedTaxi, setCopiedTaxi] = useState(false);
  const [spokenPhrase, setSpokenPhrase] = useState<string | null>(null);

  // Guest Concierge Form State
  const [guestName, setGuestName] = useState('');
  const [guestContact, setGuestContact] = useState('');
  const [guestDates, setGuestDates] = useState('');
  const [topic, setTopic] = useState('airport');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  // FormSubmit이 _next(?sent=1)로 돌려보내면 감사 패널부터 보여준다.
  const [formSubmitted, setFormSubmitted] = useState<boolean>(readSentFlag);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedInquiry, setCopiedInquiry] = useState(false);

  const isEn = lang === 'en';

  const filteredRoutes =
    routeFilter === 'all'
      ? WALKING_ROUTES
      : WALKING_ROUTES.filter((r) => r.category === routeFilter);

  const taxiAddress =
    STAY_ADDRESS_KO + ' (지하철 6호선 대흥역 도보 4분 · 낙원하우스)';

  const airbnbPhotoTourUrl = isEn
    ? 'https://www.airbnb.com/rooms/700154148870481690?modal=PHOTO_TOUR_SCROLLABLE'
    : 'https://www.airbnb.co.kr/rooms/700154148870481690?modal=PHOTO_TOUR_SCROLLABLE';

  const handleCopyTaxi = async () => {
    try {
      await navigator.clipboard.writeText(taxiAddress);
      setCopiedTaxi(true);
      window.setTimeout(() => setCopiedTaxi(false), 2200);
    } catch {
      setCopiedTaxi(true);
      window.setTimeout(() => setCopiedTaxi(false), 2200);
    }
  };

  const handleSpeakKorean = (text: string) => {
    setSpokenPhrase(text);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ko-KR';
      utter.rate = 0.88;
      window.speechSynthesis.speak(utter);
    }
    window.setTimeout(() => setSpokenPhrase(null), 1600);
  };

  const activeTopic = INQUIRY_TOPICS.find((t) => t.value === topic) ?? INQUIRY_TOPICS[0];

  const buildInquirySubject = () =>
    `[Nakwon House] ${isEn ? activeTopic.en : activeTopic.ko} — ${guestName.trim()}`;

  const buildInquiryBody = () =>
    [
      `${isEn ? 'Guest name' : '투숙객 성함'}: ${guestName.trim()}`,
      `${isEn ? 'Contact' : '연락처'}: ${guestContact.trim()}`,
      `${isEn ? 'Topic' : '문의 유형'}: ${isEn ? activeTopic.en : activeTopic.ko}`,
      ...(guestDates.trim()
        ? [`${isEn ? 'Preferred dates' : '희망 날짜'}: ${guestDates.trim()}`]
        : []),
      '',
      isEn ? 'Message:' : '문의 내용:',
      message.trim(),
      '',
      isEn ? '— Sent from the Nakwon House guest guide' : '— 낙원하우스 게스트 가이드에서 보냄',
    ].join('\n');

  const buildMailtoUrl = () =>
    `mailto:${HOST_EMAIL}?subject=${encodeURIComponent(
      buildInquirySubject(),
    )}&body=${encodeURIComponent(buildInquiryBody())}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(HOST_EMAIL);
    } catch {
      /* clipboard blocked — the address is still shown on screen */
    }
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2200);
  };

  const handleCopyInquiry = async () => {
    const text = `To: ${HOST_EMAIL}\nSubject: ${buildInquirySubject()}\n\n${buildInquiryBody()}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* clipboard blocked — the email address and the note stay on screen */
    }
    setCopiedInquiry(true);
    window.setTimeout(() => setCopiedInquiry(false), 2200);
  };

  // 검증은 그대로 두고, 통과하면 preventDefault하지 않아 브라우저가 FormSubmit으로 직접 제출한다.
  const handleSubmitConcierge = (e: React.FormEvent<HTMLFormElement>) => {
    if (!guestName.trim()) {
      e.preventDefault();
      setFormError(isEn ? 'Please enter your name.' : '성함을 입력해 주세요.');
      return;
    }
    if (!guestContact.trim() || (!guestContact.includes('@') && guestContact.trim().length < 6)) {
      e.preventDefault();
      setFormError(
        isEn
          ? 'Please enter a valid email or WhatsApp contact.'
          : '연락 가능한 이메일 또는 연락처를 입력해 주세요.',
      );
      return;
    }
    if (!message.trim()) {
      e.preventDefault();
      setFormError(
        isEn ? 'Please write a brief note for your host.' : '호스트에게 전달할 문의 내용을 적어주세요.',
      );
      return;
    }
    setFormError(null);
    setCopiedInquiry(false);
  };

  // FormSubmit이 ?sent=1 로 돌려보내면 문의 섹션으로 스크롤해 감사 패널을 보여준다.
  useEffect(() => {
    if (!readSentFlag()) return;
    const section = document.getElementById('house-guide');
    if (section) section.scrollIntoView({ block: 'start' });
  }, []);

  return (
    <div id="top" className="min-h-screen bg-[#FAF9F6] text-[#16191D]">
      {/* Top Bar Contract: Exactly 3 Zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-[#FAF9F6]/95 border-b border-[#16191D]/10">
        <div className="max-w-[1200px] mx-auto px-6 py-4 flex items-center justify-between gap-8">
          {/* Zone 1: Single clean wordmark */}
          <a
            href="#top"
            className="text-lg font-display font-bold tracking-tight text-[#16191D] whitespace-nowrap shrink-0"
          >
            {isEn ? 'Nakwon House' : '낙원하우스'}
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#4A5058]">
            <a
              href="#stay"
              className="hover:text-[#16191D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {isEn ? 'The Stay' : '숙소 정보'}
            </a>
            <a
              href="#neighborhood"
              className="hover:text-[#16191D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {isEn ? 'Neighborhood' : '주변 명소'}
            </a>
            <a
              href="#routes"
              className="hover:text-[#16191D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {isEn ? 'Seoul Routes' : '추천 코스'}
            </a>
            <a
              href="#heritage-3d"
              className="hover:text-[#16191D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {isEn ? '3D Heritage' : '3D 문화유산'}
            </a>
            <a
              href="#transit"
              className="hover:text-[#16191D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {isEn ? 'Transit' : '오시는 길'}
            </a>
            <a
              href="#house-guide"
              className="hover:text-[#16191D] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {isEn ? 'House Guide' : '숙소 안내'}
            </a>
          </nav>

          {/* Zone 3: 1 primary CTA button */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onLaunch3DTour}
              className="px-4 py-2 rounded-lg bg-[#1E5C55] text-white text-xs font-semibold hover:bg-[#174842] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isEn ? 'Launch 3D Tour' : '3D 문화유산 투어'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="max-w-[1200px] mx-auto px-6">
        {/* SECTION 1: HERO SPLIT */}
        <section className="py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between gap-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                  <p className="text-xs font-medium text-[#5A616A] tracking-wide">
                    {isEn
                      ? 'Central Mapo, Seoul · Official Foreign Guest Guide'
                      : '서울 중심 마포 · 외국인 게스트하우스 공식 가이드'}
                  </p>

                  {/* Segmented Language Switcher (placed cleanly in Hero, not Header) */}
                  <div className="inline-flex items-center p-1 bg-[#EFECE4] rounded-lg border border-[#16191D]/10">
                    <button
                      type="button"
                      onClick={() => onChangeLang('en')}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isEn
                          ? 'bg-white text-[#16191D] shadow-sm'
                          : 'text-[#5A616A] hover:text-[#16191D]'
                      }`}
                    >
                      English
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeLang('ko')}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        !isEn
                          ? 'bg-white text-[#16191D] shadow-sm'
                          : 'text-[#5A616A] hover:text-[#16191D]'
                      }`}
                    >
                      한국어
                    </button>
                  </div>
                </div>

                <h1
                  className="font-display font-bold tracking-tight text-[#16191D] leading-[1.12]"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)', textWrap: 'balance' }}
                >
                  {isEn
                    ? 'Your Cozy Seoul Stay & Travel Guide in Central Mapo.'
                    : '서울 중심 마포에서의 편안한 하루, 외국인 손님을 위한 서울 여행 가이드.'}
                </h1>

                <p className="mt-5 text-base leading-relaxed text-[#4A5058] max-w-[60ch]">
                  {isEn
                    ? 'Welcome to Nakwon House in Central Mapo—an ideal urban base with the Gyeongui Line Forest Park trail, local dining gems, and easy access to Hongdae and Yeouido. Find check-in tips, airport transit, Seoul travel routes, and our interactive 3D Korean cultural heritage tour all in one place.'
                    : '서울 중심 마포에 자리한 낙원하우스입니다. 경의선숲길 산책로와 로컬 맛집, 홍대·여의도 접근성까지 모두 갖춘 도심 속 최적의 숙소 위치입니다. 체크인 안내부터 공항버스, 서울 주요 명소 코스, 3D 한국 문화유산 체험까지 한눈에 확인하세요.'}
                </p>

                <div className="mt-6 flex flex-wrap gap-2" aria-label={isEn ? 'Stay highlights' : '숙소 핵심 정보'}>
                  {[
                    isEn ? '4-min walk to Daeheung Station' : '대흥역 도보 4분',
                    isEn ? '2 bedrooms' : '침실 2개',
                    isEn ? 'Sleeps up to 5' : '최대 5명',
                    isEn ? 'Check-in 16:00 · Check-out 11:00' : '체크인 16:00 · 체크아웃 11:00',
                  ].map((fact) => (
                    <span key={fact} className="px-3 py-1.5 rounded-full bg-[#EEF5F3] border border-[#1E5C55]/20 text-xs font-semibold text-[#174842]">{fact}</span>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#routes"
                    className="px-6 py-3 rounded-lg bg-[#1E5C55] text-white text-sm font-semibold hover:bg-[#174842] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <span>{isEn ? 'Explore Seoul Routes' : '추천 여행 코스 보기'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>

                  <a
                    href="#promo-video"
                    className="px-5 py-3 rounded-lg border border-[#16191D]/15 bg-white text-sm font-medium text-[#16191D] hover:bg-[#F2EFE9] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <Play className="w-3.5 h-3.5 text-[#1E5C55] fill-current" />
                    <span>{isEn ? 'Watch Promo Video' : '홍보 영상 보기'}</span>
                  </a>
                </div>

                {/* Booking channels: Airbnb · Booking.com · Agoda */}
                <div className="mt-6 rounded-xl border border-[#16191D]/10 bg-white p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                    <span className="text-xs font-semibold text-[#16191D]">
                      {isEn ? 'Book Nakwon House' : '낙원하우스 예약하기'}
                    </span>
                    <span className="text-[11px] text-[#5A616A]">
                      {isEn ? 'Open our listing on each platform' : '플랫폼별 숙소 페이지 바로가기'}
                    </span>
                  </div>
                  <div className={`grid gap-2 ${isEn ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-4"}`}>
                    {BOOKING_PLATFORMS.map((platform) => (
                      <a
                        key={platform.id}
                        href={isEn ? platform.en : platform.ko}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2 py-2.5 rounded-lg border border-[#16191D]/15 bg-[#FAF9F6] hover:bg-[#F2EFE9] transition-colors text-center"
                      >
                        <span className="block text-xs font-semibold text-[#16191D]">
                          {platform.label}
                        </span>
                        <span className="block text-[10px] text-[#5A616A] mt-0.5">
                          {isEn ? 'View stay' : '숙소 보기'}
                        </span>
                      </a>
                    ))}
                    {!isEn && (
                      <a href={WEHOME_URL} target="_blank" rel="noopener noreferrer" className="px-2 py-2.5 rounded-lg border border-[#16191D]/15 bg-[#FAF9F6] hover:bg-[#F2EFE9] transition-colors text-center">
                        <span className="block text-xs font-semibold text-[#16191D]">Wehome</span>
                        <span className="block text-[10px] text-[#5A616A] mt-0.5">내국인 예약</span>
                      </a>
                    )}
                  </div>
                  <a href={STAYGUIDE_URL} target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#1E5C55] text-white text-sm font-semibold hover:bg-[#174842] transition-colors">
                    <QrCode className="w-4 h-4" />
                    <span>{isEn ? 'For hosts: multilingual guest guide QR' : '호스트용 다국어 게스트 가이드 QR 만들기'}</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-85" />
                  </a>
                  <p className="mt-2 text-[11px] leading-relaxed text-[#5A616A] text-center">
                    {isEn ? 'StayGuide helps hosts turn check-in, Wi-Fi, house rules and local tips into a multilingual QR guide for guests.' : 'StayGuide로 체크인·와이파이·하우스 룰·맛집 안내를 외국인 게스트용 다국어 QR 가이드로 만들 수 있어요.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full rounded-2xl overflow-hidden border border-[#16191D]/10 bg-white flex flex-col">
                <div className="flex-1 min-h-[280px] lg:min-h-[360px] bg-[#EAE6DD] overflow-hidden">
                  <ResilientImage
                    src={HERO_ROOM_IMAGE}
                    alt={
                      isEn
                        ? 'Nakwon House bright cozy guest bedroom with crisp white bedding, warm lighting, and pink tulips'
                        : '따뜻한 간접 조명과 화이트 침구, 핑크 튤립이 놓인 아늑한 낙원하우스 객실'
                    }
                    fallbackTitle="Nakwon House · Mapo Seoul"
                    placeholder={HERO_ROOM_PLACEHOLDER}
                    priority
                    width={973}
                    height={584}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="px-5 py-3.5 border-t border-[#16191D]/10 bg-white flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#16191D]">
                      {isEn ? 'Inside Nakwon House · Room Photo Tour' : '낙원하우스 숙소 내부 사진 투어'}
                    </div>
                    <div className="text-[11px] text-[#5A616A]">
                      {isEn
                        ? 'Explore all bedrooms, kitchen & amenities on Airbnb'
                        : '에어비앤비에서 침실·거실·주방 내부 모습을 모두 확인하세요'}
                    </div>
                  </div>
                  <a
                    href={airbnbPhotoTourUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-lg bg-[#1E5C55] text-white text-xs font-semibold hover:bg-[#174842] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Images className="w-3.5 h-3.5" />
                    <span>{isEn ? 'View Photos' : '내부 사진 보기'}</span>
                    <ExternalLink className="w-3 h-3 opacity-85" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Quick-Facts Strip (Full Width below Hero Split) */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 pt-8 border-t border-[#16191D]/10">
            <div className="bg-white border border-[#16191D]/10 rounded-xl p-4">
              <div className="text-xs text-[#5A616A]">
                {isEn ? 'Check-in / Check-out' : '체크인 · 체크아웃'}
              </div>
              <div className="mt-1 text-base font-semibold font-mono-num text-[#16191D]">
                16:00 / 11:00
              </div>
            </div>
            <div className="bg-white border border-[#16191D]/10 rounded-xl p-4">
              <div className="text-xs text-[#5A616A]">
                {isEn ? 'Nearest Subway' : '가장 가까운 지하철'}
              </div>
              <div className="mt-1 text-base font-semibold text-[#16191D]">
                {isEn ? 'Daeheung Stn · 4-min walk' : '대흥역 · 도보 4분'}
              </div>
            </div>
            <div className="bg-white border border-[#16191D]/10 rounded-xl p-4">
              <div className="text-xs text-[#5A616A]">
                {isEn ? 'Airport Limousine' : '인천공항 리무진'}
              </div>
              <div className="mt-1 text-base font-semibold font-mono-num text-[#16191D]">
                {isEn ? 'Bus 6015 · Gongdeok Stn' : '6015번 · 공덕역 하차'}
              </div>
            </div>
            <div className="bg-white border border-[#16191D]/10 rounded-xl p-4">
              <div className="text-xs text-[#5A616A]">
                {isEn ? 'Tourist Helpline' : '24시간 외국인 관광안내'}
              </div>
              <div className="mt-1 text-base font-semibold font-mono-num text-[#1E5C55]">
                1330 (24/7 EN/JP/ZH)
              </div>
            </div>
          </div>
        </section>


        {/* SECTION 1.25: STAY FACTS, AMENITIES, MAP, REVIEWS */}
        <section id="stay" className="py-14 border-t border-[#16191D]/10">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-medium text-[#1E5C55] mb-2">{isEn ? 'The Stay' : '숙소 정보'}</p>
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-[#16191D]">
                {isEn ? 'A quiet 2-bedroom home for up to 5, 4 minutes from Daeheung Station.' : '대흥역 도보 4분, 최대 5명이 머무는 조용한 침실 2개 숙소.'}
              </h2>
            </div>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-[#1E5C55] hover:underline inline-flex items-center gap-1.5">
              Instagram @seoul.nakwonhouse <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[
              { icon: MapPin, label: isEn ? 'Station' : '지하철', value: isEn ? 'Daeheung · 4-min walk' : '대흥역 · 도보 4분' },
              { icon: BedDouble, label: isEn ? 'Bedrooms / Bath' : '침실 / 욕실', value: isEn ? '2 bedrooms · 1 bath' : '침실 2개 · 욕실 1개' },
              { icon: Users, label: isEn ? 'Guests' : '숙박 인원', value: isEn ? 'Up to 5 guests' : '최대 5명' },
              { icon: Clock, label: isEn ? 'Check-in / out' : '체크인 / 체크아웃', value: '16:00 / 11:00' },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="bg-white border border-[#16191D]/10 rounded-xl p-4">
                <Icon className="w-5 h-5 text-[#1E5C55] mb-3" />
                <div className="text-xs text-[#5A616A]">{label}</div>
                <div className="mt-1 text-sm font-semibold text-[#16191D]">{value}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="bg-white border border-[#16191D]/10 rounded-xl p-5">
              <div className="flex items-center gap-2 font-semibold text-[#16191D] mb-3"><Wifi className="w-4 h-4 text-[#1E5C55]" />{isEn ? 'Amenities' : '편의시설'}</div>
              <ul className="text-sm text-[#4A5058] leading-relaxed space-y-1.5">
                {(isEn
                  ? ['Entire home: living room, kitchen and dining space', 'Fast Wi-Fi, air conditioning and Ondol floor heating', 'Washer, equipped kitchen, microwave and coffee maker', 'Beam projector / Netflix, hair dryer, towels and bidet']
                  : ['집 전체 사용: 거실·주방·식사 공간', '빠른 와이파이, 에어컨, 온돌 난방', '세탁기, 조리 가능한 주방, 전자레인지, 커피메이커', '빔프로젝터·넷플릭스, 드라이어, 수건, 비데']
                ).map((item) => <li key={item}>· {item}</li>)}
              </ul>
            </div>

            <div className="bg-white border border-[#16191D]/10 rounded-xl p-5">
              <div className="flex items-center gap-2 font-semibold text-[#16191D] mb-3"><MapPin className="w-4 h-4 text-[#1E5C55]" />{isEn ? 'Address & Maps' : '주소와 지도'}</div>
              <p className="text-sm font-semibold text-[#16191D]">{isEn ? STAY_ADDRESS_EN : STAY_ADDRESS_KO}</p>
              <p className="text-xs text-[#5A616A] mt-1">{isEn ? STAY_ADDRESS_KO : STAY_ADDRESS_EN}</p>
              <div className="flex flex-wrap gap-2 mt-4">
                {MAP_LINKS.map((map) => (
                  <a key={map.label} href={map.href} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg border border-[#16191D]/15 text-xs font-medium hover:bg-[#FAF9F6] inline-flex items-center gap-1.5">
                    {map.label}<ExternalLink className="w-3 h-3 opacity-70" />
                  </a>
                ))}
              </div>
              <p className="text-xs text-[#4A5058] leading-relaxed mt-4 flex gap-2"><Car className="w-4 h-4 shrink-0 text-[#1E5C55]" />{isEn ? 'No on-site parking. Please use a nearby paid public car park and ask the host for the closest option.' : '숙소 전용 주차장은 없습니다. 인근 유료 공영주차장을 이용해 주시고, 가장 가까운 곳은 호스트에게 문의해 주세요.'}</p>
              <p className="text-xs text-[#4A5058] leading-relaxed mt-3 flex gap-2"><PawPrint className="w-4 h-4 shrink-0 text-[#1E5C55]" />{isEn ? 'Travelling with a pet? Please ask the host before booking so we can confirm the current policy for your stay.' : '반려동물 동반은 예약 전에 호스트에게 먼저 문의해 주세요. 숙박 일정에 맞는 현재 정책을 확인해 드립니다.'}</p>
            </div>

            <div className="bg-[#EEF5F3] border border-[#1E5C55]/20 rounded-xl p-5">
              <div className="flex items-center gap-2 font-semibold text-[#16191D] mb-3"><Star className="w-4 h-4 text-[#1E5C55]" />{isEn ? 'Guest Ratings' : '게스트 평점'}</div>
              <div className="space-y-3 text-sm">
                <div className="flex items-baseline justify-between gap-3"><span>Wehome</span><strong className="text-lg">4.86 <span className="text-xs font-medium text-[#5A616A]">/ 5 · 43 {isEn ? 'reviews' : '개 후기'}</span></strong></div>
                <div className="flex items-baseline justify-between gap-3"><span>Booking.com</span><strong className="text-lg">9.4 <span className="text-xs font-medium text-[#5A616A]">/ 10 · 12 {isEn ? 'reviews' : '개 후기'}</span></strong></div>
              </div>
              <p className="text-[11px] text-[#5A616A] leading-relaxed mt-3">{isEn ? 'Platform ratings checked in December 2026; see each listing for the latest reviews.' : '2026년 12월 확인한 플랫폼 평점입니다. 최신 후기는 각 예약 페이지에서 확인해 주세요.'}</p>
              <a href={STAYGUIDE_URL} target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#1E5C55] text-white text-sm font-semibold hover:bg-[#174842]">
                <QrCode className="w-4 h-4" />{isEn ? 'Create a host guest-guide QR' : '호스트용 게스트 가이드 QR 만들기'}
              </a>
              <a href={STAYGUIDE_DEMO_URL} target="_blank" rel="noopener noreferrer" className="mt-2 flex items-center justify-center gap-1.5 text-xs font-semibold text-[#1E5C55] hover:underline">
                {isEn ? 'See the Nakwon House demo guide' : '낙원하우스 데모 가이드 보기'}<ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </section>

        {/* SECTION 1.5: OFFICIAL PROMOTIONAL VIDEO */}
        <section id="promo-video" className="py-14 border-t border-[#16191D]/10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-4 space-y-4">
              <p className="text-xs font-medium text-[#1E5C55]">
                {isEn ? 'Official Video Preview' : '낙원하우스 공식 홍보 영상'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-[#16191D] leading-tight">
                {isEn
                  ? 'Feel the Warmth of Nakwon House in Central Mapo.'
                  : '영상으로 먼저 만나는 서울 중심 마포 낙원하우스의 분위기.'}
              </h2>
              <p className="text-sm leading-relaxed text-[#4A5058]">
                {isEn
                  ? 'Take a quick visual tour of our guesthouse atmosphere, cozy rooms, and the vibrant Central Mapo neighborhood before you arrive in Seoul.'
                  : '서울 도착 전, 서울 중심 마포에 자리한 낙원하우스의 아늑한 공간과 주변 분위기를 홍보 영상으로 미리 살펴보세요.'}
              </p>

              <div className="pt-2">
                <a
                  href="https://www.youtube.com/watch?v=hL2WlI2abs8"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E5C55] hover:text-[#174842] hover:underline underline-offset-4 transition-colors"
                >
                  <span>{isEn ? 'Watch directly on YouTube' : 'YouTube에서 크게 보기'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-[#16191D]/12 bg-[#14191E] shadow-sm">
                <iframe
                  className="w-full h-full border-0"
                  src="https://www.youtube.com/embed/hL2WlI2abs8?rel=0"
                  title={
                    isEn
                      ? 'Nakwon House Official Promotional Video'
                      : '낙원하우스 공식 홍보 영상'
                  }
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: NEIGHBORHOOD HIGHLIGHTS (ASYMMETRIC BENTO) */}
        <section id="neighborhood" className="py-14 border-t border-[#16191D]/10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-medium text-[#1E5C55] mb-2">
                {isEn
                  ? '5 Min Walk & 10 Min Subway · Mapo to Historic Seoul'
                  : '도보 5분 경의선 숲길 · 지하철 10분 서울 핵심 명소'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-[#16191D]">
                {isEn
                  ? 'From 5-Minute Forest Walks to Historic Seoul'
                  : '도보 5분 경의선 숲길부터 지하철 10분 서울 명소까지'}
              </h2>
            </div>
            <p className="text-sm text-[#5A616A] max-w-md">
              {isEn
                ? 'Stroll 5 minutes to Gyeongui Line Forest Park right nearby, and reach Seoul’s traditions, food markets, and royal palaces in 10 minutes by subway.'
                : '숙소 근처 걸어서 5분 거리의 경의선 숲길 산책부터, 지하철 10분 거리에 서울의 전통과 미식, 고궁을 모두 누릴 수 있습니다.'}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {NEIGHBORHOOD_SPOTS.map((spot, idx) => {
              const isWideBanner = idx === 0;
              const spanClass = isWideBanner
                ? 'lg:col-span-12'
                : idx === 1 || idx === 4
                  ? 'lg:col-span-7'
                  : 'lg:col-span-5';

              return (
                <article
                  key={spot.id}
                  className={`${spanClass} bg-white border border-[#16191D]/10 rounded-2xl overflow-hidden ${
                    isWideBanner ? 'grid grid-cols-1 lg:grid-cols-12 items-stretch' : 'flex flex-col'
                  }`}
                >
                  <div
                    className={
                      isWideBanner
                        ? 'lg:col-span-6 min-h-[260px]'
                        : 'aspect-[4/3] w-full overflow-hidden'
                    }
                  >
                    <ResilientImage
                      src={spot.image}
                      alt={isEn ? spot.titleEn : spot.titleKo}
                      fallbackTitle={isEn ? spot.titleEn : spot.titleKo}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div
                    className={`p-6 flex flex-col justify-between ${
                      isWideBanner ? 'lg:col-span-6 lg:p-8' : 'flex-1'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#5A616A] mb-2">
                        <span className="font-medium text-[#1E5C55]">
                          {isEn ? spot.kickerEn : spot.kickerKo}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">
                          {isEn ? spot.walkTimeEn : spot.walkTimeKo}
                        </span>
                      </div>

                      <h3 className="text-xl font-display font-bold text-[#16191D] mb-2.5">
                        {isEn ? spot.titleEn : spot.titleKo}
                      </h3>

                      <p className="text-sm leading-relaxed text-[#4A5058] mb-5">
                        {isEn ? spot.descriptionEn : spot.descriptionKo}
                      </p>
                    </div>

                    <ul className="space-y-2 pt-4 border-t border-[#16191D]/10 text-xs text-[#3D434A]">
                      {(isEn ? spot.highlightsEn : spot.highlightsKo).map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <MapPin className="w-3.5 h-3.5 text-[#1E5C55] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* SECTION 3: CURATED WALKING ROUTES */}
        <section id="routes" className="py-14 border-t border-[#16191D]/10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-medium text-[#1E5C55] mb-2">
                {isEn
                  ? 'Host-Curated Itineraries · 5-Min Walk & 10–15 Min Subway'
                  : '호스트 추천 코스 · 도보 5분 숲길 & 지하철 10~15분'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-[#16191D]">
                {isEn
                  ? 'Nearby Forest Strolls & Seoul Subway Routes'
                  : '도보 5분 숲길부터 지하철 10~15분 서울 추천 코스'}
              </h2>
            </div>

            {/* Interactive Filter Tabs */}
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFECE4] rounded-lg border border-[#16191D]/10 self-start md:self-auto">
              {(
                [
                  { id: 'all', en: 'All Routes', ko: '전체 코스' },
                  { id: 'walk', en: '5-Min Forest Walk', ko: '도보 5분 숲길' },
                  { id: 'morning', en: 'Morning Culture', ko: '오전 고궁' },
                  { id: 'food', en: 'Food & Markets', ko: '시장 미식' },
                  { id: 'evening', en: 'Evening Lanterns', ko: '야간 산책' },
                  { id: 'daytrip', en: 'Subway & Bus Trips', ko: '지하철·광역버스 근교' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRouteFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    routeFilter === tab.id
                      ? 'bg-white text-[#16191D] shadow-sm'
                      : 'text-[#5A616A] hover:text-[#16191D]'
                  }`}
                >
                  {isEn ? tab.en : tab.ko}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {filteredRoutes.map((route) => (
              <div
                key={route.id}
                className="bg-white border border-[#16191D]/10 rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#5A616A] font-mono-num mb-2">
                    <span>{route.duration}</span>
                    <span aria-hidden="true">·</span>
                    <span>{route.distance}</span>
                  </div>

                  <h3 className="text-lg font-display font-bold text-[#16191D] mb-2">
                    {isEn ? route.titleEn : route.titleKo}
                  </h3>

                  <p className="text-sm text-[#4A5058] leading-relaxed mb-5">
                    {isEn ? route.summaryEn : route.summaryKo}
                  </p>

                  <ol className="space-y-2.5 mb-5 pt-4 border-t border-[#16191D]/10">
                    {route.stops.map((stop, sIdx) => (
                      <li
                        key={stop.nameEn}
                        className="flex items-center justify-between gap-3 text-xs"
                      >
                        <span className="text-[#16191D] font-medium">
                          <span className="font-mono-num text-[#1E5C55] mr-1.5">
                            0{sIdx + 1}.
                          </span>
                          {isEn ? stop.nameEn : stop.nameKo}
                        </span>
                        <span className="font-mono-num text-[#5A616A] shrink-0">
                          {stop.walkMin}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="pt-4 border-t border-[#16191D]/10 text-xs text-[#4A5058] leading-relaxed">
                  <span className="font-semibold text-[#1E5C55] mr-1.5">
                    {isEn ? 'Host Tip:' : '호스트 팁:'}
                  </span>
                  {isEn ? route.hostTipEn : route.hostTipKo}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 4: INTERACTIVE 3D KOREAN CULTURAL HERITAGE PREVIEW */}
        <section id="heritage-3d" className="py-14 border-t border-[#16191D]/10">
          <div className="bg-[#14191E] text-[#F5F2EB] rounded-2xl p-8 lg:p-12 border border-[#16191D]/15">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7">
                <p className="text-xs font-medium text-[#D4A359] mb-2">
                  {isEn
                    ? 'Interactive Digital Concierge · 3D Metaverse'
                    : '낙원하우스 특별 콘텐츠 · 3D 문화유산 체험'}
                </p>
                <h2
                  className="font-display font-bold tracking-tight text-white mb-4"
                  style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
                >
                  {isEn
                    ? 'Preview 12 Korean Heritage Landmarks in 3D Before You Visit.'
                    : '방문 전 미리 걸어보는 한국 12대 문화유산 3D 메타버스 투어.'}
                </h2>
                <p className="text-sm sm:text-base text-[#D6D1C7] leading-relaxed mb-6 max-w-[60ch]">
                  {isEn
                    ? 'Explore Seoul landmarks 10 minutes by subway from Nakwon House (Jongmyo, Gyeongbokgung, Bosingak, Changdeokgung, Deoksugung), subway & express-bus day trips (Namhansanseong, Bukhansanseong, Korean Folk Village, Suwon Hwaseong), plus Gongsanseong, Mireuksaji, and Jeju—with 4 traditional soundtracks and interactive quizzes.'
                    : '낙원하우스 지하철 10분 거리(종묘·경복궁·보신각·창덕궁·덕수궁)와 지하철·광역버스 서울 근교 유산(남한산성·북한산성·한국민속촌·수원화성), 그리고 공산성·미륵사지·성산일출봉까지 12곳을 한복 아바타로 걸으며 4종의 국악 배경음과 퀴즈를 체험해 보세요.'}
                </p>

                <button
                  type="button"
                  onClick={onLaunch3DTour}
                  className="px-6 py-3 rounded-lg bg-[#D4A359] text-[#111518] text-sm font-semibold hover:bg-[#e2b46b] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Compass className="w-4 h-4" />
                  <span>
                    {isEn ? 'Open Interactive 3D Heritage Tour' : '3D 문화유산 투어 시작하기'}
                  </span>
                </button>
              </div>

              <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {HERITAGE_SITES.map((site, i) => (
                  <div
                    key={site.id}
                    className="bg-white/[0.04] border border-white/10 rounded-xl p-3"
                  >
                    <div className="text-[11px] font-mono-num text-[#D4A359] mb-1 truncate">
                      {String(i + 1).padStart(2, '0')} · {isEn ? site.locationEn : site.location}
                    </div>
                    <div className="text-sm font-semibold text-white truncate">
                      {isEn ? site.nameEn : site.nameKo}
                    </div>
                    <div className="text-xs text-[#A9A499] mt-0.5 truncate">
                      {isEn ? site.eraEn : site.era}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5: ARRIVAL, TRANSIT & ESSENTIAL KOREAN PHRASEBOOK */}
        <section id="transit" className="py-14 border-t border-[#16191D]/10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left: Getting Here & Taxi Card */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <p className="text-xs font-medium text-[#1E5C55] mb-2">
                  {isEn ? 'Arrival & Navigation' : '공항 · 대중교통 안내'}
                </p>
                <h2 className="text-2xl font-display font-bold tracking-tight text-[#16191D]">
                  {isEn ? 'Getting to Nakwon House' : '낙원하우스 오시는 길'}
                </h2>
              </div>

              <div className="space-y-4">
                <div className="bg-white border border-[#16191D]/10 rounded-xl p-5 flex items-start gap-4">
                  <Bus className="w-5 h-5 text-[#1E5C55] shrink-0 mt-0.5" />
                  <div className="space-y-1.5">
                    <h3 className="text-sm font-semibold text-[#16191D]">
                      {isEn
                        ? 'Airport Limousine Bus 6015 (Standard)'
                        : '6015번 (일반 공항리무진)'}
                    </h3>
                    <ul className="text-xs text-[#4A5058] leading-relaxed space-y-1">
                      <li>
                        <strong className="text-[#16191D] font-semibold">
                          {isEn ? 'Route: ' : '노선: '}
                        </strong>
                        {isEn ? (
                          <>
                            Myeongdong ↔ Chungjeongno Stn ↔ Ahyeon-dong ↔{' '}
                            <strong className="text-[#1E5C55] font-semibold">Gongdeok Stn</strong> ↔
                            Mapo Stn ↔ Incheon Airport (T1·T2)
                          </>
                        ) : (
                          <>
                            명동 ↔ 충정로역 ↔ 아현동 ↔{' '}
                            <strong className="text-[#1E5C55] font-semibold">공덕역</strong> ↔
                            마포역 ↔ 인천공항(T1·T2)
                          </>
                        )}
                      </li>
                      <li>
                        <strong className="text-[#16191D] font-semibold">
                          {isEn ? 'Boarding / Stop: ' : '승차 위치: '}
                        </strong>
                        {isEn
                          ? 'Center bus lane stop in front of Lotte City Hotel & Shilla Stay Mapo (Gongdeok Intersection)'
                          : '공덕오거리 롯데시티호텔·신라스테이마포 앞 중앙버스전용차로 정류장'}
                      </li>
                      <li>
                        <strong className="text-[#16191D] font-semibold">
                          {isEn ? 'Fare: ' : '요금: '}
                        </strong>
                        <span className="font-mono-num">
                          {isEn ? 'Adult 17,000 KRW / Child 12,000 KRW' : '성인 17,000원 / 어린이 12,000원'}
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="bg-white border border-[#16191D]/10 rounded-xl p-5 flex items-start gap-4">
                  <Train className="w-5 h-5 text-[#1E5C55] shrink-0 mt-0.5" />
                  <div className="space-y-2">
                    <div>
                      <h3 className="text-sm font-semibold text-[#16191D]">
                        {isEn
                          ? 'By Subway from Incheon & Gimpo Airports'
                          : '인천공항·김포공항에서 지하철로 오는 길'}
                      </h3>
                      <p className="text-xs text-[#4A5058] leading-relaxed mt-1">
                        {isEn
                          ? 'Ride the Airport Railroad (AREX) and transfer to Subway Line 6 at Gongdeok Station—just one stop away.'
                          : '공항철도(AREX)를 타고 공덕역에서 지하철 6호선으로 환승하면 한 정거장 거리입니다.'}
                      </p>
                    </div>

                    <ol className="text-xs text-[#4A5058] leading-relaxed space-y-1.5 list-decimal pl-4">
                      <li>
                        <strong className="text-[#16191D] font-semibold">
                          {isEn ? 'Board AREX (All-Stop): ' : '공항철도 탑승: '}
                        </strong>
                        {isEn ? (
                          <>
                            Take the <strong className="text-[#16191D]">AREX All-Stop Train</strong>{' '}
                            from Incheon (T1·T2) or Gimpo Airport (Express trains do not stop at
                            Gongdeok Station—always use the All-Stop train).
                          </>
                        ) : (
                          <>
                            인천국제공항(T1·T2) 또는 김포국제공항에서{' '}
                            <strong className="text-[#16191D]">공항철도 일반열차</strong> 탑승
                            (직통열차는 공덕역에 정차하지 않으므로 반드시 일반열차 이용)
                          </>
                        )}
                        <ul className="mt-1 space-y-0.5 pl-3 list-disc text-[#5A616A] font-mono-num">
                          <li>
                            {isEn
                              ? 'Gimpo Airport → Gongdeok Stn: approx. 15 min'
                              : '김포공항 → 공덕역: 약 15분 소요'}
                          </li>
                          <li>
                            {isEn
                              ? 'Incheon Airport T1 → Gongdeok Stn: approx. 50 min (T2: approx. 57 min)'
                              : '인천공항 T1 → 공덕역: 약 50분 소요 (T2에서는 약 57분 소요)'}
                          </li>
                        </ul>
                      </li>
                      <li>
                        <strong className="text-[#16191D] font-semibold">
                          {isEn ? 'Transfer to Line 6: ' : '6호선 환승: '}
                        </strong>
                        {isEn
                          ? 'Get off at Gongdeok Station and transfer to Subway Line 6 (toward Eungam Loop).'
                          : '공덕역 하차 후 지하철 6호선(응암순환 방면)으로 환승'}
                      </li>
                      <li>
                        <strong className="text-[#16191D] font-semibold">
                          {isEn ? 'Arrival: ' : '도착: '}
                        </strong>
                        {isEn
                          ? 'Get off at the next stop, Daeheung Station (1 stop, approx. 2 min), exit via Exit 1 or 2, and walk to Nakwon House.'
                          : '다음 정거장인 대흥역(1정거장, 약 2분 소요)에서 하차 후 1·2번 출구로 나와 도보 이동'}
                      </li>
                    </ol>
                  </div>
                </div>

                <div className="bg-white border border-[#16191D]/10 rounded-xl p-5 flex items-start gap-4">
                  <Compass className="w-5 h-5 text-[#1E5C55] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-semibold text-[#16191D]">
                      {isEn
                        ? 'Suburban Heritage Subway & Express Bus Connections'
                        : '서울 근교 문화유산 지하철 · 광역버스 연계'}
                    </h3>
                    <p className="text-xs text-[#4A5058] leading-relaxed mt-1">
                      {isEn
                        ? 'One stop away at Gongdeok Station, take direct Line 5 to Namhansanseong (Macheon), transfer at Seoul Station (Line 1) for Suwon Hwaseong, or connect to Line 3 for Bukhansanseong and Express Buses for Korean Folk Village.'
                        : '한 정거장 거리인 공덕역에서 5호선 직통으로 남한산성(마천역)까지 이동할 수 있으며, 서울역 1호선 환승(수원화성)·종로3가 3호선 환승(북한산성) 및 도심 광역버스로 한국민속촌까지 편리하게 다녀올 수 있습니다.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Tap-to-Copy Taxi Card */}
              <div className="bg-[#EFECE4] border border-[#16191D]/10 rounded-xl p-5">
                <div className="flex items-center justify-between gap-4 mb-2">
                  <span className="text-xs font-semibold text-[#16191D]">
                    {isEn
                      ? 'Show This to Your Taxi Driver'
                      : '택시 기사님께 보여드리는 주소 카드'}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyTaxi}
                    className="px-3 py-1.5 rounded-lg bg-white border border-[#16191D]/15 text-xs font-medium text-[#16191D] hover:bg-[#FAF9F6] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedTaxi ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#1E5C55]" />
                        <span>{isEn ? 'Copied' : '복사됨'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Copy Korean Address' : '주소 복사'}</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-sm font-semibold text-[#16191D] leading-snug">
                  “기사님, 마포구 백범로17길 47-6 낙원하우스로 가주세요.”
                </p>
                <p className="text-xs text-[#5A616A] mt-1">{taxiAddress}</p>
              </div>
            </div>

            {/* Right: Essential Korean Phrases & Emergency Numbers */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <p className="text-xs font-medium text-[#1E5C55] mb-2">
                  {isEn ? 'Speak Like a Local' : '외국인 게스트 필수 한국어'}
                </p>
                <h2 className="text-2xl font-display font-bold tracking-tight text-[#16191D]">
                  {isEn ? 'Survival Korean & Emergency Lines' : '생활 한국어 & 긴급 연락처'}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {KOREAN_PHRASES.map((phrase) => {
                  const isActive = spokenPhrase === phrase.ko;
                  return (
                    <button
                      key={phrase.ko}
                      type="button"
                      onClick={() => handleSpeakKorean(phrase.ko)}
                      className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#1E5C55] text-white border-[#1E5C55]'
                          : 'bg-white border-[#16191D]/10 hover:border-[#1E5C55]/45'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-sm font-bold">{phrase.ko}</span>
                        <Volume2
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isActive ? 'text-white' : 'text-[#1E5C55]'
                          }`}
                        />
                      </div>
                      <div
                        className={`text-xs font-mono-num ${
                          isActive ? 'text-white/85' : 'text-[#5A616A]'
                        }`}
                      >
                        {phrase.romanized}
                      </div>
                      <div
                        className={`text-xs mt-1 font-medium ${
                          isActive ? 'text-white' : 'text-[#16191D]'
                        }`}
                      >
                        {isEn ? phrase.en : `${phrase.en} · ${phrase.usageKo}`}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Emergency Contacts */}
              <div className="bg-white border border-[#16191D]/10 rounded-xl p-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#16191D] mb-3">
                  <Phone className="w-3.5 h-3.5 text-[#1E5C55]" />
                  <span>{isEn ? '24/7 Emergency & Support Numbers' : '긴급 및 관광 안내 번호'}</span>
                </div>
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <div className="font-mono-num text-base font-bold text-[#16191D]">112</div>
                    <div className="text-[#5A616A]">{isEn ? 'Police' : '경찰 신고'}</div>
                  </div>
                  <div>
                    <div className="font-mono-num text-base font-bold text-[#16191D]">119</div>
                    <div className="text-[#5A616A]">
                      {isEn ? 'Fire / Ambulance' : '화재 · 응급구급'}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono-num text-base font-bold text-[#1E5C55]">1330</div>
                    <div className="text-[#5A616A]">
                      {isEn ? 'Korea Travel Help' : '관광통역 안내'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 6: HOUSE HANDBOOK & CONCIERGE INQUIRY FORM */}
        <section id="house-guide" className="py-14 border-t border-[#16191D]/10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left: Practical House Rules */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <p className="text-xs font-medium text-[#1E5C55] mb-2">
                  {isEn ? 'Guest Stay Handbook' : '낙원하우스 이용 안내'}
                </p>
                <h2 className="text-2xl font-display font-bold tracking-tight text-[#16191D]">
                  {isEn ? 'House Essentials & Etiquette' : '숙소 생활 수칙 및 편의 안내'}
                </h2>
              </div>

              <div className="bg-white border border-[#16191D]/10 rounded-xl p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Images className="w-5 h-5 text-[#1E5C55] shrink-0" />
                  <div>
                    <div className="text-xs text-[#5A616A]">
                      {isEn ? 'Airbnb Official Listing & Photo Tour' : '에어비앤비 숙소 내부 사진 투어'}
                    </div>
                    <div className="text-sm font-semibold text-[#16191D]">
                      {isEn
                        ? 'Preview Every Room & Amenity Before Check-in'
                        : '체크인 전 객실·주방·욕실 내부 모습 미리보기'}
                    </div>
                  </div>
                </div>
                <a
                  href={airbnbPhotoTourUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-lg bg-[#1E5C55] text-white text-xs font-semibold hover:bg-[#174842] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <span>{isEn ? 'Photo Tour' : '사진 보기'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="bg-white border border-[#16191D]/10 rounded-xl p-5">
                <div className="text-xs text-[#5A616A]">
                  {isEn ? 'Book this stay' : '예약 안내'}
                </div>
                <div className="text-sm font-semibold text-[#16191D]">
                  {isEn
                    ? 'Reserve Nakwon House on your favourite platform'
                    : '에어비앤비·부킹닷컴·아고다·위홈에서 예약하실 수 있습니다'}
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {BOOKING_PLATFORMS.map((platform) => (
                    <a
                      key={platform.id}
                      href={isEn ? platform.en : platform.ko}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg border border-[#16191D]/15 text-xs font-medium text-[#16191D] hover:bg-[#FAF9F6] transition-colors inline-flex items-center gap-1.5"
                    >
                      <span>{platform.label}</span>
                      <ExternalLink className="w-3 h-3 opacity-70" />
                    </a>
                  ))}
                  {!isEn && <a href={WEHOME_URL} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 rounded-lg border border-[#16191D]/15 text-xs font-medium text-[#16191D] hover:bg-[#FAF9F6] inline-flex items-center gap-1.5">Wehome<ExternalLink className="w-3 h-3 opacity-70" /></a>}
                </div>
              </div>

              <div className="space-y-4 text-sm text-[#3D434A] leading-relaxed">
                <div className="pb-3 border-b border-[#16191D]/10">
                  <span className="font-semibold text-[#16191D] block mb-0.5">
                    {isEn ? '01. Shoes Off Indoors' : '01. 실내 신발 벗기'}
                  </span>
                  {isEn
                    ? 'Please remove outdoor shoes at the entrance foyer and use the indoor slippers provided.'
                    : '현관에 신발을 벗어두고 비치된 실내화를 착용해 주세요.'}
                </div>
                <div className="pb-3 border-b border-[#16191D]/10">
                  <span className="font-semibold text-[#16191D] block mb-0.5">
                    {isEn ? '02. Ondol Floor Heating & Cooling' : '02. 온돌 난방 및 냉방 조절'}
                  </span>
                  {isEn
                    ? 'Korean Ondol heats from underneath the floor. Set the wall thermostat to 22–24°C for cozy warmth without overheating.'
                    : '바닥 온돌 난방은 벽면 조절기에서 22~24°C로 맞추시면 쾌적합니다. 외출 시에는 전원 절약 모드로 두어 주세요.'}
                </div>
                <div>
                  <span className="font-semibold text-[#16191D] block mb-0.5">
                    {isEn ? '03. Recycling & Quiet Hours (22:00–08:00)' : '03. 분리수거 및 정숙 시간 (22:00~08:00)'}
                  </span>
                  {isEn
                    ? 'Please rinse plastics/cans in the pantry bins and keep hallway voices low after 10 PM.'
                    : '공용 주방 분리수거함에 플라스틱·캔·일반쓰레기를 나누어 담아주시고, 밤 10시 이후에는 이웃을 위해 정숙을 부탁드립니다.'}
                </div>
              </div>
            </div>

            {/* Right: Host Concierge Form */}
            <div className="lg:col-span-6">
              <div className="bg-white border border-[#16191D]/10 rounded-2xl p-6 lg:p-8">
                <h3 className="text-xl font-display font-bold text-[#16191D] mb-1">
                  {isEn ? 'Message Your Nakwon Host' : '호스트에게 여행 도움 요청하기'}
                </h3>
                <p className="text-xs text-[#5A616A] mb-6">
                  {isEn
                    ? 'Need airport transit help, Hanbok rental tips, or a local restaurant recommendation? Send a quick note.'
                    : '공항 이동 안내, 한복 대여 추천, 로컬 식당 예약 등 도움이 필요하시면 아래 양식으로 메시지를 남겨주세요.'}
                </p>

                {formSubmitted ? (
                  <div className="p-5 rounded-xl bg-[#EEF5F3] border border-[#1E5C55]/25 space-y-4">
                    <div className="text-center space-y-2">
                      <Mail className="w-8 h-8 text-[#1E5C55] mx-auto" />
                      <div className="text-base font-semibold text-[#16191D]">
                        {isEn ? 'Your message has been sent' : '문의를 보내 드렸습니다'}
                      </div>
                      <p className="text-xs text-[#4A5058] leading-relaxed">
                        {isEn
                          ? `Your host will reply to ${guestContact.trim() || 'you'} within 24 hours. If you need to add anything, send it to ${HOST_EMAIL}.`
                          : `적어주신 연락처로 24시간 안에 답장드리겠습니다. 추가로 전할 내용이 있으면 ${HOST_EMAIL} 으로 보내주세요.`}
                      </p>
                    </div>

                    <div className="rounded-lg bg-white border border-[#16191D]/10 px-3.5 py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-[11px] text-[#5A616A]">
                          {isEn ? 'Host email' : '호스트 이메일'}
                        </div>
                        <div className="text-sm font-semibold text-[#16191D] truncate">{HOST_EMAIL}</div>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="px-3 py-1.5 rounded-lg border border-[#16191D]/15 text-xs font-medium hover:bg-[#FAF9F6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {copiedEmail ? (isEn ? 'Copied' : '복사됨') : isEn ? 'Copy' : '주소 복사'}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                      <a
                        href={`mailto:${HOST_EMAIL}`}
                        className="px-3 py-2 rounded-lg bg-[#1E5C55] text-white text-xs font-semibold hover:bg-[#174842] transition-colors inline-flex items-center justify-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Send another note by email' : '메일로 추가 문의 보내기'}</span>
                      </a>
                    </div>

                    <div className="text-center">
                      <button
                        type="button"
                        onClick={() => {
                          setFormSubmitted(false);
                          setMessage('');
                        }}
                        className="text-xs font-medium text-[#1E5C55] hover:underline cursor-pointer"
                      >
                        {isEn ? 'Write another note' : '추가 문의 작성하기'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <form
                    action={INQUIRY_ENDPOINT}
                    method="POST"
                    onSubmit={handleSubmitConcierge}
                    className="space-y-4"
                  >
                    {/* FormSubmit 숨김 필드 */}
                    <input
                      type="hidden"
                      name="_subject"
                      value={`낙원하우스 문의 — ${guestName.trim()}`}
                      readOnly
                    />
                    {/* _captcha를 넣지 않으면 FormSubmit 기본 reCAPTCHA가 켜져 스팸을 막는다. */}
                    <input type="hidden" name="_template" value="table" readOnly />
                    <input
                      type="hidden"
                      name="_next"
                      value={`https://nakwon-house.vercel.app/?sent=1&lang=${lang}`}
                      readOnly
                    />
                    <input type="hidden" name="lang" value={lang} readOnly />
                    <input
                      type="hidden"
                      name="topic"
                      value={isEn ? activeTopic.en : activeTopic.ko}
                      readOnly
                    />
                    {/* 스펨 봇 미끼 — 사람에게는 보이지 않는 빈 칸 */}
                    <input
                      type="text"
                      name="_honey"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      style={{ display: 'none' }}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-[#3D434A] mb-1.5">
                          {isEn ? 'Guest Name' : '투숙객 성함'}
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={guestName}
                          onChange={(e) => {
                            setGuestName(e.target.value);
                            if (formError) setFormError(null);
                          }}
                          placeholder={isEn ? 'e.g. Elena Vance' : '예: Alex Kim'}
                          autoComplete="name"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#16191D]/15 bg-[#FAF9F6] text-sm text-[#16191D] focus:outline-none focus:border-[#1E5C55]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#3D434A] mb-1.5">
                          {isEn ? 'Email or WhatsApp' : '이메일 또는 WhatsApp'}
                        </label>
                        <input
                          type="text"
                          name="contact"
                          value={guestContact}
                          onChange={(e) => {
                            setGuestContact(e.target.value);
                            if (formError) setFormError(null);
                          }}
                          placeholder="guest@example.com"
                          autoComplete="email"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-[#16191D]/15 bg-[#FAF9F6] text-sm text-[#16191D] focus:outline-none focus:border-[#1E5C55]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#3D434A] mb-1.5">
                        {isEn ? 'Request Topic' : '문의 유형'}
                      </label>
                      <select
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#16191D]/15 bg-[#FAF9F6] text-sm text-[#16191D] focus:outline-none focus:border-[#1E5C55]"
                      >
                        {INQUIRY_TOPICS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {isEn ? option.en : option.ko}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#3D434A] mb-1.5">
                        {isEn ? 'Preferred dates (optional)' : '희망 날짜 (선택)'}
                      </label>
                      <input
                        type="text"
                        name="dates"
                        value={guestDates}
                        onChange={(e) => setGuestDates(e.target.value)}
                        placeholder={isEn ? 'e.g. Dec 20 - Dec 23' : '예: 12월 20일 ~ 12월 23일'}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#16191D]/15 bg-[#FAF9F6] text-sm text-[#16191D] focus:outline-none focus:border-[#1E5C55]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#3D434A] mb-1.5">
                        {isEn ? 'Message' : '문의 내용'}
                      </label>
                      <textarea
                        rows={3}
                        name="message"
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          if (formError) setFormError(null);
                        }}
                        placeholder={
                          isEn
                            ? 'Share your arrival time or places you want to visit...'
                            : '도착 예정 시간이나 추천받고 싶은 장소를 적어주세요...'
                        }
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#16191D]/15 bg-[#FAF9F6] text-sm text-[#16191D] focus:outline-none focus:border-[#1E5C55]"
                      />
                    </div>

                    {formError && <p className="text-xs font-medium text-[#B43C2E]">{formError}</p>}

                    <button
                      type="submit"
                      className="w-full py-3 px-4 rounded-lg bg-[#1E5C55] text-white text-sm font-semibold hover:bg-[#174842] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>{isEn ? 'Send Inquiry' : '문의 보내기'}</span>
                    </button>

                    <p className="text-[11px] text-[#5A616A] text-center leading-relaxed">
                      {isEn
                        ? 'We reply within 24 hours.'
                        : '보내 주시면 24시간 안에 답장드립니다.'}
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-[#5A616A]">
                      <a
                        href={buildMailtoUrl()}
                        className="inline-flex items-center gap-1 underline underline-offset-2 hover:text-[#16191D]"
                      >
                        <Mail className="w-3 h-3" />
                        <span>{isEn ? 'Send from your mail app instead' : '메일 앱으로 보내기'}</span>
                      </a>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={handleCopyInquiry}
                        className="inline-flex items-center gap-1 hover:text-[#16191D] cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                        <span>
                          {copiedInquiry
                            ? isEn
                              ? 'Note copied'
                              : '문의 내용 복사됨'
                            : isEn
                              ? 'Copy the note'
                              : '문의 내용 복사'}
                        </span>
                      </button>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="inline-flex items-center gap-1 hover:text-[#16191D] cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                        <span>
                          {copiedEmail
                            ? isEn
                              ? 'Address copied'
                              : '주소 복사됨'
                            : isEn
                              ? 'Copy host email'
                              : '호스트 주소 복사'}
                        </span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#16191D]/10 bg-[#F2EFE9] py-10 mt-8">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="text-base font-display font-bold text-[#16191D]">
              {isEn ? 'Nakwon House · 낙원하우스' : '낙원하우스 · Nakwon House'}
            </div>
            <p className="text-xs text-[#5A616A] mt-1">
              {isEn ? STAY_ADDRESS_EN : STAY_ADDRESS_KO} · Korea Travel Hotline 1330
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#4A5058]">
            <a href="#neighborhood" className="hover:text-[#16191D]">
              {isEn ? 'Neighborhood' : '주변 명소'}
            </a>
            <a href="#routes" className="hover:text-[#16191D]">
              {isEn ? 'Seoul Routes' : '추천 코스'}
            </a>
            <a href="#transit" className="hover:text-[#16191D]">
              {isEn ? 'Transit' : '오시는 길'}
            </a>
            <a href={STAYGUIDE_URL} target="_blank" rel="noopener noreferrer" className="hover:text-[#16191D]">
              {isEn ? 'StayGuide for Hosts' : '호스트용 StayGuide'}
            </a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="hover:text-[#16191D]">
              Instagram
            </a>
            <a href="/supplies" className="hover:text-[#16191D]">
              {isEn ? 'Host Supplies' : '호스트 비품'}
            </a>
            <button
              type="button"
              onClick={onLaunch3DTour}
              className="text-[#1E5C55] font-semibold hover:underline cursor-pointer"
            >
              {isEn ? '3D Heritage Tour' : '3D 문화유산 투어'}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
