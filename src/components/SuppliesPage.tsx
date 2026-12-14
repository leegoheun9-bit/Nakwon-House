import React, { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bath,
  Battery,
  Bed,
  BedDouble,
  Layers,
  ScrollText,
  Trash2,
  Check,
  Droplets,
  Eraser,
  Footprints,
  HeartPulse,
  Wind,
} from 'lucide-react';
import {
  SUPPLY_CHECKLIST,
  SUPPLY_ITEMS,
  SUPPLY_TOTAL,
  SupplyItem,
} from '../data/suppliesData';

const ICONS: Record<SupplyItem['icon'], React.ComponentType<{ className?: string }>> = {
  towel: Bath,
  soap: Droplets,
  slipper: Footprints,
  mattress: Bed,
  scent: Wind,
  battery: Battery,
  roller: Eraser,
  firstaid: HeartPulse,
  bedding: BedDouble,
  pillow: Layers,
  tissue: ScrollText,
  trashbag: Trash2,
};

const won = (value: number) => `${value.toLocaleString('ko-KR')}원`;

const DISCLOSURE =
  '이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.';

export const SuppliesPage: React.FC = () => {
  useEffect(() => {
    document.title = '낙원하우스 호스트 비품 12선 · 게스트하우스 필수템 | Nakwon House';
    const desc = document.querySelector('meta[name="description"]');
    if (desc) {
      desc.setAttribute(
        'content',
        '서울 마포 게스트하우스 낙원하우스를 운영하며 다시 사게 되는 호스트 필수 비품 12가지 — 수건, 리필 어메니티, 슬리퍼, 방수 커버, 디퓨저, 건전지, 테이프클리너, 구급함, 침구, 베개, 휴지, 쓰레기봉투.',
      );
    }
  }, []);

  return (
    <div id="top" className="min-h-screen bg-[#FAF9F6] text-[#16191D]">
      <header className="sticky top-0 z-30 bg-[#FAF9F6]/95 border-b border-[#16191D]/10">
        <div className="max-w-[1200px] mx-auto px-6 py-4 flex items-center justify-between gap-6">
          <a
            href="/"
            className="text-lg font-display font-bold tracking-tight text-[#16191D] whitespace-nowrap shrink-0"
          >
            Nakwon House
          </a>
          <nav className="flex items-center gap-6 text-sm font-medium text-[#4A5058]">
            <span className="hidden md:inline text-[11px] font-mono tracking-[0.18em] uppercase text-[#1E5C55]">
              Host Supplies
            </span>
            <a
              href="/"
              className="inline-flex items-center gap-1.5 hover:text-[#16191D] hover:underline underline-offset-4 transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              게스트 가이드
            </a>
          </nav>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-6">
        {/* HERO */}
        <section className="pt-12 pb-10 border-b border-[#16191D]/10">
          <p className="text-[11px] font-mono tracking-[0.2em] uppercase text-[#1E5C55] mb-4">
            Host Supplies · 낙원하우스 운영 노트
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <h1 className="font-display text-3xl md:text-4xl lg:text-[42px] font-bold leading-[1.25] tracking-tight">
                게스트하우스 운영 3년,
                <br className="hidden md:block" /> 다시 사도 똑같이 사는 비품 12가지
              </h1>
              <p className="mt-5 text-[15px] leading-[1.85] text-[#4A5058] max-w-[62ch]">
                마포에서 게스트하우스 <strong className="font-semibold text-[#16191D]">낙원하우스</strong>를
                혼자 운영해 오면서, 매번 다시 사게 되는 것만 골랐습니다. 게스트가 바로 알아보는
                물건, 없으면 그날 밤 곤란해지는 물건 중심입니다. 광고가 아니라 호스트용 구매
                목록이니, 우리 숙소에 맞는 것만 골라 쓰세요.
              </p>
            </div>
            <div className="lg:col-span-4">
              <dl className="grid grid-cols-2 gap-px bg-[#16191D]/10 rounded-xl overflow-hidden border border-[#16191D]/10">
                <div className="bg-[#F2EFE9] px-4 py-4">
                  <dt className="text-[11px] font-mono uppercase tracking-wider text-[#5A616A]">
                    Items
                  </dt>
                  <dd className="font-display text-2xl font-bold mt-1">
                    12<span className="text-sm font-medium text-[#5A616A] ml-1">종</span>
                  </dd>
                </div>
                <div className="bg-[#F2EFE9] px-4 py-4">
                  <dt className="text-[11px] font-mono uppercase tracking-wider text-[#5A616A]">
                    Budget
                  </dt>
                  <dd className="font-display text-2xl font-bold mt-1 font-mono-num">
                    약 {(SUPPLY_TOTAL / 10000).toFixed(1)}
                    <span className="text-sm font-medium text-[#5A616A] ml-1">만원</span>
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <p className="mt-8 text-xs leading-relaxed text-[#5A616A] bg-[#EAE6DD]/60 border-l-2 border-[#1E5C55] px-4 py-3">
            {DISCLOSURE} 표시 가격은 2026년 12월 9일 기준이며, 쿠팡 판매가·재고는 수시로
            바뀝니다.
          </p>
        </section>

        {/* ITEM GRID */}
        <section className="py-12">
          <div className="flex flex-wrap items-baseline justify-between gap-3 mb-8">
            <h2 className="font-display text-xl md:text-2xl font-bold tracking-tight">
              호스트 체크리스트 · 12종
            </h2>
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#5A616A]">
              2026.12 기준 · Prices may change
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {SUPPLY_ITEMS.map((item) => {
              const Icon = ICONS[item.icon];
              return (
                <article
                  key={item.id}
                  className="group flex flex-col bg-white border border-[#16191D]/10 rounded-2xl p-6 hover:border-[#1E5C55]/40 hover:shadow-[0_10px_30px_-18px_rgba(22,25,29,0.35)] transition-all"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <span className="w-10 h-10 shrink-0 rounded-xl bg-[#EAE6DD] flex items-center justify-center text-[#1E5C55]">
                        <Icon className="w-5 h-5" />
                      </span>
                      <div>
                        <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#5A616A]">
                          {item.no} · {item.categoryKo}
                        </p>
                        <h3 className="mt-1.5 text-[15px] font-semibold leading-snug">
                          {item.titleKo}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
                    {item.price ? (
                      <span className="font-display text-lg font-bold font-mono-num">
                        {won(item.price)}
                      </span>
                    ) : (
                      <span className="text-sm font-semibold text-[#5A616A]">
                        쿠팡에서 가격 확인
                      </span>
                    )}
                    {item.originPrice && (
                      <span className="text-xs text-[#5A616A] line-through font-mono-num">
                        {won(item.originPrice)}
                      </span>
                    )}
                    {item.discountRate && (
                      <span className="text-[11px] font-semibold text-[#C0392B]">
                        {item.discountRate}% 할인
                      </span>
                    )}
                    <span className="text-[11px] text-[#5A616A] ml-auto">{item.unitKo}</span>
                  </div>

                  <p className="mt-4 text-[13.5px] leading-[1.8] text-[#4A5058]">{item.whyKo}</p>

                  <div className="mt-4 pt-4 border-t border-dashed border-[#16191D]/12">
                    <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#1E5C55] mb-1.5">
                      Host tip
                    </p>
                    <p className="text-[13px] leading-[1.8] text-[#5A616A]">{item.tipKo}</p>
                  </div>

                  <a
                    href={item.link}
                    target="_blank"
                    rel="sponsored noopener noreferrer"
                    className="mt-5 inline-flex items-center justify-center gap-1.5 w-full px-4 py-2.5 rounded-lg bg-[#1E5C55] text-white text-[13px] font-semibold hover:bg-[#174842] transition-colors"
                  >
                    쿠팡에서 보기
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </article>
              );
            })}
          </div>
        </section>

        {/* CHECKLIST */}
        <section className="py-10 border-t border-[#16191D]/10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4">
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#1E5C55] mb-3">
                Maintenance
              </p>
              <h2 className="font-display text-xl md:text-2xl font-bold tracking-tight leading-snug">
                사 놓고 끝이 아니라,
                <br /> 점검 주기를 정해 두면
                <br /> 다시 사는 일이 줄어듭니다.
              </h2>
            </div>
            <ul className="lg:col-span-8 space-y-3">
              {SUPPLY_CHECKLIST.map((row) => (
                <li
                  key={row.ko}
                  className="flex items-start gap-3 bg-[#F2EFE9] border border-[#16191D]/10 rounded-xl px-5 py-4"
                >
                  <span className="w-5 h-5 shrink-0 rounded-full bg-[#1E5C55] text-white flex items-center justify-center mt-0.5">
                    <Check className="w-3 h-3" />
                  </span>
                  <p className="text-[13.5px] leading-[1.75] text-[#4A5058]">{row.ko}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* NOTE */}
        <section className="py-10 border-t border-[#16191D]/10">
          <div className="bg-[#1E5C55] rounded-2xl px-6 py-8 md:px-10 md:py-10 text-white">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-white/70 mb-3">
              For hosts, not guests
            </p>
            <h2 className="font-display text-xl md:text-2xl font-bold leading-snug">
              이 페이지는 게스트 안내가 아니라 운영자를 위한 구매 목록입니다.
            </h2>
            <p className="mt-4 text-[13.5px] leading-[1.85] text-white/85 max-w-[70ch]">
              낙원하우스 투숙객이실라면 위 메뉴의 <strong className="font-semibold">게스트 가이드</strong>로
              돌아가 주세요. 공항버스·지하철 경로, 주변 산책 코스, 숙소 이용 안내가 정리되어
              있습니다.
            </p>
            <a
              href="/"
              className="mt-6 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white text-[#1E5C55] text-[13px] font-semibold hover:bg-[#F2EFE9] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              게스트 가이드로 돌아가기
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#16191D]/10 bg-[#F2EFE9] py-10 mt-4">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="text-base font-display font-bold text-[#16191D]">
              Nakwon House · 낙원하우스
            </div>
            <p className="text-xs text-[#5A616A] mt-1">
              Central Mapo, Seoul · Host Supplies List
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#4A5058]">
            <a href="/" className="hover:text-[#16191D]">
              게스트 가이드
            </a>
            <a
              href="https://blog.naver.com/leegoheun"
              target="_blank"
              rel="sponsored noopener noreferrer"
              className="hover:text-[#16191D]"
            >
              호스트 블로그
            </a>
            <a href="#top" className="hover:text-[#16191D]">
              맨 위로
            </a>
          </div>
        </div>
        <div className="max-w-[1200px] mx-auto px-6 mt-6">
          <p className="text-[11px] leading-relaxed text-[#5A616A]">{DISCLOSURE}</p>
        </div>
      </footer>
    </div>
  );
};
