import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { HERITAGE_SITES, HeritageId, SITE_BY_ID, TimeOfDay } from '../data/heritageSites';
import { Lang } from '../data/nakwonGuideData';
import { BgmTrackId, heritageAudio } from '../three/audio';
import { CameraMode, HeritageEngine } from '../three/HeritageEngine';
import { BottomDock } from './BottomDock';
import { HeritageModal } from './HeritageModal';

interface HeritageTour3DProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  onExitToGuide: () => void;
}

export const HeritageTour3D: React.FC<HeritageTour3DProps> = ({
  lang,
  onChangeLang,
  onExitToGuide,
}) => {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<HeritageEngine | null>(null);
  const isEn = lang === 'en';

  const [activeZone, setActiveZone] = useState<HeritageId>('deoksugung');
  const [nearbySiteId, setNearbySiteId] = useState<HeritageId | null>(null);
  const [modalSiteId, setModalSiteId] = useState<HeritageId | null>(null);
  const [discoveredSites, setDiscoveredSites] = useState<Record<string, boolean>>({
    deoksugung: true,
  });
  const [solvedQuizzes, setSolvedQuizzes] = useState<Record<string, boolean>>({});

  const [autoTour, setAutoTour] = useState(false);
  const [cameraMode, setCameraMode] = useState<CameraMode>('follow');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('morning');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [bgmTrack, setBgmTrack] = useState<BgmTrackId>(heritageAudio.getTrack());
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [avatarCoords, setAvatarCoords] = useState({ x: 0, z: 13.5, heading: Math.PI });

  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const engine = new HeritageEngine(mountEl, {
      onNearbySiteChange: (siteId) => {
        setNearbySiteId(siteId);
        if (siteId) {
          setDiscoveredSites((prev) => (prev[siteId] ? prev : { ...prev, [siteId]: true }));
        }
      },
      onActiveZoneChange: (siteId) => {
        setActiveZone(siteId);
        setDiscoveredSites((prev) => (prev[siteId] ? prev : { ...prev, [siteId]: true }));
      },
      onArtifactSelect: (siteId) => {
        setDiscoveredSites((prev) => ({ ...prev, [siteId]: true }));
        setModalSiteId(siteId);
      },
      onPortalUse: (siteId) => {
        setActiveZone(siteId);
        setDiscoveredSites((prev) => ({ ...prev, [siteId]: true }));
      },
      onAvatarMove: (x, z, heading) => {
        setAvatarCoords({ x, z, heading });
      },
      onContextLostChange: (lost) => {
        setContextLost(lost);
      },
    });

    engineRef.current = engine;

    if (heritageAudio.isEnabled()) {
      heritageAudio.unlockAndStartBgm();
    }

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setModalOpen(modalSiteId !== null);
  }, [modalSiteId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyH' && modalSiteId === null) {
        setDockCollapsed((prev) => !prev);
      }
      if (e.code === 'Escape' && modalSiteId !== null) {
        setModalSiteId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalSiteId]);

  useEffect(() => {
    const unlockMusic = () => {
      if (heritageAudio.isEnabled()) {
        heritageAudio.unlockAndStartBgm();
      }
    };
    window.addEventListener('pointerdown', unlockMusic, { once: true });
    window.addEventListener('keydown', unlockMusic, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockMusic);
      window.removeEventListener('keydown', unlockMusic);
    };
  }, []);

  const handleSelectSite = useCallback((siteId: HeritageId) => {
    setActiveZone(siteId);
    setAutoTour(false);
    engineRef.current?.setAutoTour(false);
    engineRef.current?.walkToSite(siteId);
  }, []);

  const handleToggleAutoTour = useCallback(() => {
    setAutoTour((prev) => {
      const next = !prev;
      engineRef.current?.setAutoTour(next);
      return next;
    });
  }, []);

  const handleToggleCameraMode = useCallback(() => {
    setCameraMode((prev) => {
      const next: CameraMode = prev === 'follow' ? 'overview' : 'follow';
      engineRef.current?.setCameraMode(next);
      return next;
    });
  }, []);

  const handleChangeTimeOfDay = useCallback((mode: TimeOfDay) => {
    setTimeOfDay(mode);
    engineRef.current?.setTimeOfDay(mode);
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      heritageAudio.setEnabled(next);
      return next;
    });
  }, []);

  const handleChangeBgmTrack = useCallback((track: BgmTrackId) => {
    setBgmTrack(track);
    setSoundEnabled(true);
    heritageAudio.setTrack(track);
  }, []);

  const handleSolveQuiz = useCallback((siteId: HeritageId) => {
    setSolvedQuizzes((prev) => ({ ...prev, [siteId]: true }));
  }, []);

  const discoveredCount = Object.values(discoveredSites).filter(Boolean).length;
  const solvedCount = Object.values(solvedQuizzes).filter(Boolean).length;
  const currentZoneSite = SITE_BY_ID[activeZone];
  const nearbySite = nearbySiteId ? SITE_BY_ID[nearbySiteId] : null;
  const modalSite = modalSiteId ? SITE_BY_ID[modalSiteId] : null;

  return (
    <div className="fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-[#111518]">
      <div ref={canvasMountRef} className="w-full h-full" />

      {/* Top-Left Minimal Badge + Back to Guide + Language Switcher */}
      <header className="fixed top-5 left-6 z-20 flex flex-col items-start gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExitToGuide}
            className="px-3.5 py-2 rounded-lg bg-[#14191e]/92 border border-white/15 text-xs font-medium text-[#F5F2EB] hover:bg-[#1e262d] flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-lg"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#D4A359]" />
            <span>{isEn ? 'Back to Nakwon Guide' : '낙원하우스 가이드로 돌아가기'}</span>
          </button>

          <div className="inline-flex items-center p-0.5 bg-[#14191e]/92 rounded-lg border border-white/15 shadow-lg">
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isEn ? 'bg-[#D4A359] text-[#111518] font-semibold' : 'text-[#BDB8AC] hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('ko')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !isEn ? 'bg-[#D4A359] text-[#111518] font-semibold' : 'text-[#BDB8AC] hover:text-white'
              }`}
            >
              한국어
            </button>
          </div>
        </div>

        <div className="bg-[#14191e]/88 border border-white/15 rounded-xl px-4 py-2.5 shadow-lg pointer-events-none">
          <div className="flex items-center gap-2 text-xs text-[#D4A359] font-medium">
            <span>
              {isEn
                ? `Current Zone: ${currentZoneSite.nameEn}`
                : `현재 구역: ${currentZoneSite.nameKo}`}
            </span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span className="text-[#BDB8AC]">
              {isEn ? currentZoneSite.eraEn : currentZoneSite.era}
            </span>
          </div>
          <h2 className="text-base font-display font-bold tracking-tight text-white mt-0.5">
            {isEn
              ? 'Nakwon House 3D Korean Heritage Tour'
              : '낙원하우스 3D 한국 문화유산 투어'}
          </h2>
          <div className="flex items-center gap-2 text-[11px] text-[#BDB8AC] mt-0.5 font-mono-num">
            <span>
              {isEn
                ? `Explored ${discoveredCount}/${HERITAGE_SITES.length}`
                : `탐험 ${discoveredCount}/${HERITAGE_SITES.length}`}
            </span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span>
              {isEn
                ? `Quizzes ${solvedCount}/${HERITAGE_SITES.length}`
                : `퀴즈 ${solvedCount}/${HERITAGE_SITES.length}`}
            </span>
            <span aria-hidden="true" className="text-white/30 hidden sm:inline">
              ·
            </span>
            <span className="hidden sm:inline font-sans">
              {isEn
                ? 'WASD Walk / Click Ground / Click Relic'
                : 'WASD 이동 / 지면 클릭 걷기 / 유물 클릭'}
            </span>
          </div>
        </div>
      </header>

      {nearbySite && !modalSite && (
        <div className="fixed bottom-36 left-1/2 -translate-x-1/2 z-20">
          <button
            type="button"
            onClick={() => engineRef.current?.triggerArtifactInspection(nearbySite.id)}
            className="px-4 py-2 rounded-lg bg-[#14191e]/95 border border-[#D4A359] text-sm font-medium text-white shadow-xl hover:bg-[#1e262d] transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#D4A359]" />
            <span>
              <strong className="text-[#D4A359]">
                {isEn ? nearbySite.artifactNameEn : nearbySite.artifactNameKo}
              </strong>{' '}
              {isEn ? '· Inspect & Quiz (E)' : '살펴보기 & 퀴즈 (E)'}
            </span>
          </button>
        </div>
      )}

      {contextLost && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#111518]/90 text-center p-6">
          <div className="max-w-md bg-[#161c22] border border-white/15 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-white mb-2">
              {isEn ? 'Restoring 3D Graphics Context' : '3D 그래픽 컨텍스트 복구 중'}
            </h3>
            <p className="text-sm text-[#BDB8AC]">
              {isEn
                ? 'Reloading browser WebGL resources. Please wait a moment.'
                : '브라우저 WebGL 리소스를 다시 불러오고 있습니다. 잠시만 기다려 주세요.'}
            </p>
          </div>
        </div>
      )}

      <BottomDock
        lang={lang}
        activeZone={activeZone}
        solvedQuizzes={solvedQuizzes}
        discoveredSites={discoveredSites}
        autoTour={autoTour}
        cameraMode={cameraMode}
        timeOfDay={timeOfDay}
        soundEnabled={soundEnabled}
        bgmTrack={bgmTrack}
        collapsed={dockCollapsed}
        avatarCoords={avatarCoords}
        onSelectSite={handleSelectSite}
        onToggleAutoTour={handleToggleAutoTour}
        onToggleCameraMode={handleToggleCameraMode}
        onChangeTimeOfDay={handleChangeTimeOfDay}
        onToggleSound={handleToggleSound}
        onChangeBgmTrack={handleChangeBgmTrack}
        onToggleCollapse={() => setDockCollapsed((p) => !p)}
      />

      {modalSite && (
        <HeritageModal
          lang={lang}
          site={modalSite}
          alreadySolved={Boolean(solvedQuizzes[modalSite.id])}
          onSolveQuiz={handleSolveQuiz}
          onClose={() => setModalSiteId(null)}
        />
      )}
    </div>
  );
};
