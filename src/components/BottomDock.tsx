import React, { useState } from 'react';
import {
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Map as MapIcon,
  Moon,
  Music,
  Play,
  Square,
  Sun,
  Sunset,
  VolumeX,
} from 'lucide-react';
import { HERITAGE_SITES, HeritageId, TimeOfDay } from '../data/heritageSites';
import { Lang } from '../data/nakwonGuideData';
import { BGM_TRACKS, BgmTrackId } from '../three/audio';
import { CameraMode } from '../three/HeritageEngine';

interface BottomDockProps {
  lang: Lang;
  activeZone: HeritageId;
  solvedQuizzes: Record<string, boolean>;
  discoveredSites: Record<string, boolean>;
  autoTour: boolean;
  cameraMode: CameraMode;
  timeOfDay: TimeOfDay;
  soundEnabled: boolean;
  bgmTrack: BgmTrackId;
  collapsed: boolean;
  avatarCoords: { x: number; z: number; heading: number };
  onSelectSite: (id: HeritageId) => void;
  onToggleAutoTour: () => void;
  onToggleCameraMode: () => void;
  onChangeTimeOfDay: (mode: TimeOfDay) => void;
  onToggleSound: () => void;
  onChangeBgmTrack: (track: BgmTrackId) => void;
  onToggleCollapse: () => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  lang,
  activeZone,
  solvedQuizzes,
  discoveredSites,
  autoTour,
  cameraMode,
  timeOfDay,
  soundEnabled,
  bgmTrack,
  collapsed,
  avatarCoords,
  onSelectSite,
  onToggleAutoTour,
  onToggleCameraMode,
  onChangeTimeOfDay,
  onToggleSound,
  onChangeBgmTrack,
  onToggleCollapse,
}) => {
  const [showMinimap, setShowMinimap] = useState(false);
  const isEn = lang === 'en';

  const toMapCoord = (val: number) => 80 + (val / 68) * 66;

  return (
    <div
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none"
      style={{ maxWidth: 'min(1080px, 95vw)' }}
    >
      {/* Interactive Minimap Popover */}
      {showMinimap && !collapsed && (
        <div className="mb-3 pointer-events-auto bg-[#14191e]/95 border border-white/15 rounded-xl p-4 shadow-2xl w-[280px]">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-semibold text-[#F5F2EB] tracking-tight">
              {isEn ? 'Heritage World Minimap' : '문화유산 월드 미니맵'}
            </span>
            <span className="text-[11px] text-[#A9A499]">
              {isEn ? 'Click to travel' : '클릭하여 바로 이동'}
            </span>
          </div>

          <div className="relative bg-[#0f1417] border border-white/10 rounded-lg overflow-hidden">
            <svg viewBox="0 0 160 160" className="w-full h-[180px] block">
              <circle
                cx="80"
                cy="80"
                r="68"
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeDasharray="3 3"
              />
              {HERITAGE_SITES.filter((s) => s.id !== 'deoksugung').map((site) => (
                <line
                  key={`path-${site.id}`}
                  x1={toMapCoord(0)}
                  y1={toMapCoord(0)}
                  x2={toMapCoord(site.position[0])}
                  y2={toMapCoord(site.position[1])}
                  stroke="rgba(212,163,89,0.28)"
                  strokeWidth="1.5"
                />
              ))}

              {HERITAGE_SITES.map((site) => {
                const cx = toMapCoord(site.position[0]);
                const cy = toMapCoord(site.position[1]);
                const isActive = activeZone === site.id;
                const isSolved = Boolean(solvedQuizzes[site.id]);
                const shortName = isEn
                  ? site.id === 'folkvillage'
                    ? 'Folk'
                    : site.nameEn.split(' ')[0]
                  : site.nameKo;
                return (
                  <g
                    key={site.id}
                    className="cursor-pointer"
                    onClick={() => {
                      onSelectSite(site.id);
                      setShowMinimap(false);
                    }}
                  >
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isActive ? 7.5 : 6}
                      fill={isActive ? site.accentColor : '#242b33'}
                      stroke={isSolved ? '#6ec498' : site.accentColor}
                      strokeWidth={isActive ? 2 : 1.5}
                    />
                    <text
                      x={cx}
                      y={cy + 14}
                      textAnchor="middle"
                      fill="#E5E0D5"
                      fontSize="7"
                      fontWeight={isActive ? '700' : '500'}
                    >
                      {shortName}
                    </text>
                  </g>
                );
              })}

              <g
                transform={`translate(${toMapCoord(avatarCoords.x)}, ${toMapCoord(
                  avatarCoords.z,
                )})`}
              >
                <circle r="4.2" fill="#F5F2EB" stroke="#C84B31" strokeWidth="1.8" />
              </g>
            </svg>
          </div>
        </div>
      )}

      {/* Collapse / Expand Toggle Handle */}
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-label={
          collapsed
            ? isEn
              ? 'Show Controls'
              : '컨트롤 도크 열기'
            : isEn
              ? 'Hide Controls'
              : '컨트롤 도크 숨기기'
        }
        className="pointer-events-auto mb-1.5 px-3.5 py-1 rounded-t-lg bg-[#14191e]/95 border border-b-0 border-white/15 text-[11px] font-medium text-[#D6D1C7] hover:text-white flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        {collapsed ? (
          <>
            <ChevronUp className="w-3.5 h-3.5 text-[#D4A359]" />
            <span>{isEn ? 'Show Controls (H)' : '탐험 컨트롤 열기 (H)'}</span>
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5 text-[#D4A359]" />
            <span>{isEn ? 'Hide Controls (H)' : '화면 넓게 보기 (H)'}</span>
          </>
        )}
      </button>

      {/* Main Collapsible Bottom Control Dock */}
      <div
        className="pointer-events-auto max-w-full transition-transform duration-200 ease-out origin-bottom"
        style={{
          transform: collapsed ? 'translateY(140%)' : 'translateY(0)',
          opacity: collapsed ? 0 : 1,
          pointerEvents: collapsed ? 'none' : 'auto',
        }}
      >
        <div className="bg-[#14191e]/95 border border-white/15 rounded-xl px-3 py-2.5 shadow-2xl flex flex-col gap-2 max-w-full">
          {/* Row 1: 12 Cultural Heritage Sites */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 max-w-full">
            {HERITAGE_SITES.map((site) => {
              const isActive = activeZone === site.id;
              const isSolved = Boolean(solvedQuizzes[site.id]);
              const isDiscovered = Boolean(discoveredSites[site.id]);
              return (
                <button
                  key={site.id}
                  type="button"
                  onClick={() => onSelectSite(site.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    isActive
                      ? 'bg-[#D4A359] text-[#111518] border-[#D4A359] font-semibold'
                      : 'bg-white/[0.04] text-[#EAE6DC] border-white/10 hover:bg-white/10'
                  }`}
                >
                  <span>{isEn ? site.nameEn : site.nameKo}</span>
                  {isSolved ? (
                    <Check
                      className={`w-3.5 h-3.5 ${isActive ? 'text-[#111518]' : 'text-[#6ec498]'}`}
                    />
                  ) : isDiscovered ? (
                    <Compass
                      className={`w-3 h-3 ${isActive ? 'text-[#111518]' : 'text-[#D4A359]'}`}
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          {/* Row 2: Exploration Tools, Camera, Time of Day, Minimap & Audio */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-white/10">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleAutoTour}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  autoTour
                    ? 'bg-[#C84B31] text-white border-[#C84B31]'
                    : 'bg-white/[0.05] text-[#E5E0D5] border-white/10 hover:bg-white/10'
                }`}
              >
                {autoTour ? (
                  <>
                    <Square className="w-3 h-3 fill-current" />
                    <span>{isEn ? 'Stop Auto Tour' : '자동 순회 중지'}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 fill-current" />
                    <span>{isEn ? 'Auto Heritage Tour' : '자동 문화유산 투어'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onToggleCameraMode}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.05] text-[#E5E0D5] border border-white/10 hover:bg-white/10 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5 text-[#D4A359]" />
                <span>
                  {cameraMode === 'follow'
                    ? isEn
                      ? 'Follow Cam'
                      : '아바타 추적 뷰'
                    : isEn
                      ? 'Overview Cam'
                      : '전체 조망 뷰'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowMinimap((prev) => !prev)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  showMinimap
                    ? 'bg-white/15 text-white border-white/30'
                    : 'bg-white/[0.05] text-[#E5E0D5] border-white/10 hover:bg-white/10'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5 text-[#D4A359]" />
                <span>{isEn ? 'Minimap' : '미니맵'}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Time-of-Day Segmented Control */}
              <div className="flex items-center bg-black/35 p-0.5 rounded-lg border border-white/10">
                <button
                  type="button"
                  onClick={() => onChangeTimeOfDay('morning')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    timeOfDay === 'morning'
                      ? 'bg-[#D4A359] text-[#111518] font-semibold'
                      : 'text-[#BDB8AC] hover:text-white'
                  }`}
                >
                  <Sun className="w-3 h-3" />
                  <span>{isEn ? 'Morning' : '아침'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTimeOfDay('sunset')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    timeOfDay === 'sunset'
                      ? 'bg-[#C84B31] text-white font-semibold'
                      : 'text-[#BDB8AC] hover:text-white'
                  }`}
                >
                  <Sunset className="w-3 h-3" />
                  <span>{isEn ? 'Sunset' : '노을'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTimeOfDay('night')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    timeOfDay === 'night'
                      ? 'bg-[#3A5A8C] text-white font-semibold'
                      : 'text-[#BDB8AC] hover:text-white'
                  }`}
                >
                  <Moon className="w-3 h-3" />
                  <span>{isEn ? 'Night' : '밤'}</span>
                </button>
              </div>

              <div className="flex items-center gap-1">
                <select
                  aria-label={isEn ? 'Select traditional music' : '배경음악 선택'}
                  value={bgmTrack}
                  onChange={(e) => onChangeBgmTrack(e.target.value as BgmTrackId)}
                  className="px-2 py-1.5 rounded-lg text-xs font-medium bg-white/[0.06] text-[#E5E0D5] border border-white/15 hover:bg-white/10 focus:outline-none focus:border-[#D4A359] cursor-pointer"
                >
                  {BGM_TRACKS.map((t) => (
                    <option key={t.id} value={t.id} className="bg-[#14191e] text-[#F5F2EB]">
                      {isEn
                        ? `${t.nameEn} (${t.instrumentEn})`
                        : `${t.nameKo} (${t.instrumentKo})`}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={onToggleSound}
                  aria-label={
                    soundEnabled
                      ? isEn
                        ? 'Mute music'
                        : '국악 배경음 끄기'
                      : isEn
                        ? 'Unmute music'
                        : '국악 배경음 켜기'
                  }
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                    soundEnabled
                      ? 'bg-white/[0.08] text-[#F5F2EB] border-[#D4A359]/40 hover:bg-white/15'
                      : 'bg-white/[0.04] text-[#8E897E] border-white/10 hover:bg-white/10'
                  }`}
                >
                  {soundEnabled ? (
                    <>
                      <Music className="w-3.5 h-3.5 text-[#D4A359]" />
                      <span>{isEn ? 'Music On' : '켜짐'}</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-3.5 h-3.5 text-[#8E897E]" />
                      <span>{isEn ? 'Muted' : '음소거'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
