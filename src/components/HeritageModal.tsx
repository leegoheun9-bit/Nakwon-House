import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, X, XCircle } from 'lucide-react';
import { HeritageSite } from '../data/heritageSites';
import { Lang } from '../data/nakwonGuideData';
import { heritageAudio } from '../three/audio';

interface HeritageModalProps {
  lang: Lang;
  site: HeritageSite;
  alreadySolved: boolean;
  onSolveQuiz: (siteId: HeritageSite['id']) => void;
  onClose: () => void;
}

export const HeritageModal: React.FC<HeritageModalProps> = ({
  lang,
  site,
  alreadySolved,
  onSolveQuiz,
  onClose,
}) => {
  const isEn = lang === 'en';
  const quiz = isEn ? site.quizEn : site.quiz;

  const [selectedOption, setSelectedOption] = useState<number | null>(
    alreadySolved ? quiz.correctIndex : null,
  );
  const [submitted, setSubmitted] = useState(alreadySolved);

  const isCorrect = selectedOption === quiz.correctIndex;

  const handleSelectOption = (idx: number) => {
    setSelectedOption(idx);
    setSubmitted(true);
    if (idx === quiz.correctIndex) {
      heritageAudio.playQuizSuccess();
      onSolveQuiz(site.id);
    }
  };

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-black/55"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[86vh] overflow-y-auto heritage-scroll bg-[#151a1f] border border-white/15 rounded-xl p-6 shadow-2xl text-[#F5F2EB]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#BDB8AC] mb-1">
              <span>{isEn ? site.eraEn : site.era}</span>
              <span aria-hidden="true">·</span>
              <span>{isEn ? site.locationEn : site.location}</span>
              <span aria-hidden="true">·</span>
              <span>{isEn ? site.nameKo : site.nameEn}</span>
            </div>
            <h2 className="text-2xl font-display font-bold tracking-tight text-white">
              {isEn ? site.nameEn : site.nameKo}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close modal' : '창 닫기'}
            className="p-2 rounded-lg text-[#BDB8AC] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cultural Narrative & Artifact Spotlight */}
        <div className="py-4 space-y-3 border-b border-white/10">
          <div>
            <div className="text-xs font-medium text-[#D4A359] mb-1">
              {isEn
                ? `Discovered Artifact · ${site.artifactNameEn} (${site.artifactNameKo})`
                : `발견 문화유물 · ${site.artifactNameKo} (${site.artifactNameEn})`}
            </div>
            <p className="text-sm leading-relaxed text-[#E5E0D5]">
              {isEn ? site.summaryEn : site.summary}
            </p>
          </div>
          <p className="text-xs leading-relaxed text-[#A9A499]">
            {isEn ? site.architecturalNoteEn : site.architecturalNote}
          </p>
        </div>

        {/* Interactive Heritage Quiz */}
        <div className="pt-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <HelpCircle className="w-4 h-4 text-[#D4A359]" />
              <span>{isEn ? 'Cultural Heritage Quiz' : '문화유산 탐험 퀴즈'}</span>
            </div>
            {submitted && isCorrect && (
              <span className="text-xs font-medium text-[#6ec498]">
                {isEn ? 'Stamp Earned' : '스탬프 획득 완료'}
              </span>
            )}
          </div>

          <p className="text-sm font-medium text-[#F5F2EB] mb-3 leading-snug">
            {quiz.question}
          </p>

          <div className="space-y-2">
            {quiz.options.map((opt, idx) => {
              const isChosen = selectedOption === idx;
              const isRightOpt = idx === quiz.correctIndex;

              let btnStyle =
                'bg-white/[0.04] border-white/10 text-[#E5E0D5] hover:bg-white/[0.09] hover:border-white/25';

              if (submitted) {
                if (isRightOpt) {
                  btnStyle = 'bg-[#214737] border-[#6ec498] text-white font-semibold';
                } else if (isChosen && !isRightOpt) {
                  btnStyle = 'bg-[#4c2323] border-[#e06c6c] text-white';
                } else {
                  btnStyle = 'bg-white/[0.02] border-white/5 text-[#8E897E]';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full text-left px-4 py-2.5 rounded-lg border text-sm flex items-center justify-between gap-3 transition-colors cursor-pointer ${btnStyle}`}
                >
                  <span>
                    <span className="font-mono-num text-xs mr-2 opacity-75">{idx + 1}.</span>
                    {opt}
                  </span>
                  {submitted && isRightOpt && (
                    <CheckCircle2 className="w-4 h-4 text-[#6ec498] shrink-0" />
                  )}
                  {submitted && isChosen && !isRightOpt && (
                    <XCircle className="w-4 h-4 text-[#e06c6c] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {submitted && (
            <div className="mt-3 p-3.5 rounded-lg bg-[#1d242b] border border-white/10 text-xs leading-relaxed text-[#E5E0D5]">
              <span className="font-semibold text-[#D4A359] mr-1.5">
                {isCorrect
                  ? isEn
                    ? 'Correct!'
                    : '정답입니다!'
                  : isEn
                    ? 'Not quite — Explanation:'
                    : '아쉽네요! 정답 해설:'}
              </span>
              {quiz.explanation}
            </div>
          )}
        </div>

        {/* Footer Action */}
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-[#D4A359] text-[#111518] text-sm font-semibold hover:bg-[#e2b46b] transition-colors cursor-pointer"
          >
            {isEn ? 'Continue Exploring' : '계속 탐험하기'}
          </button>
        </div>
      </div>
    </div>
  );
};
