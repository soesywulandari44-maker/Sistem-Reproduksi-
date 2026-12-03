import React, { useState } from 'react';
import { Calculator, CheckCircle2, HelpCircle, X, XCircle } from 'lucide-react';
import { MissionData, QuizOption } from '../data/curriculum';
import { audioEngine } from '../three/audio';

interface ChallengeModalProps {
  mission: MissionData;
  alreadyCompleted: boolean;
  onComplete: (missionId: string, pointsEarned: number) => void;
  onClose: () => void;
}

export const ChallengeModal: React.FC<ChallengeModalProps> = ({
  mission,
  alreadyCompleted,
  onComplete,
  onClose,
}) => {
  const [selectedOption, setSelectedOption] = useState<QuizOption | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [showHint, setShowHint] = useState(false);

  // Interactive Menstrual Cycle Calculator (for Misi 6)
  const [firstDay, setFirstDay] = useState(2);
  const [cycleLength, setCycleLength] = useState(30);

  const ovulationOffset = cycleLength - 14;
  const estimatedOvulationDay = firstDay + ovulationOffset;
  const nextPeriodDay = firstDay + cycleLength;

  const formatMayJuneDate = (dayFromMay1: number) => {
    if (dayFromMay1 <= 31) return `${dayFromMay1} Mei`;
    return `${dayFromMay1 - 31} Juni`;
  };

  const handleChoose = (opt: QuizOption) => {
    setSelectedOption(opt);
    setAttempts((prev) => prev + 1);
    if (opt.isCorrect) {
      audioEngine.playCorrect();
      if (!alreadyCompleted) {
        const earned = attempts === 0 ? mission.points : Math.round(mission.points * 0.75);
        onComplete(mission.id, earned);
      }
    } else {
      audioEngine.playWrong();
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mission-modal-title"
    >
      <div className="w-full max-w-xl bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-800">
          <div>
            <div className="text-xs text-slate-400 flex items-center gap-2">
              <span>Misi {mission.order}</span>
              <span aria-hidden="true">·</span>
              <span>Aktivitas {mission.mechanic}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular text-amber-400">+{mission.points} Poin</span>
            </div>
            <h2 id="mission-modal-title" className="font-display text-lg font-semibold text-slate-50 mt-1">
              {mission.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
            aria-label="Tutup tantangan"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          <p className="text-slate-100 text-[15px] leading-relaxed font-medium">
            {mission.prompt}
          </p>

          {mission.hint && (
            <div>
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{showHint ? 'Sembunyikan Petunjuk' : 'Lihat Petunjuk Observasi 3D'}</span>
              </button>
              {showHint && (
                <p className="mt-2 text-xs text-slate-300 bg-slate-800/80 border border-slate-700 rounded-lg px-3 py-2 leading-relaxed">
                  {mission.hint}
                </p>
              )}
            </div>
          )}

          {/* Menstrual Cycle Quantitative Simulator (Misi 6) */}
          {mission.hasMenstrualCalculator && (
            <div className="bg-slate-950/80 border border-teal-800/70 rounded-lg p-3.5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-teal-300">
                <Calculator className="w-4 h-4" />
                <span>Simulasi Hitung Siklus Menstruasi</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label className="space-y-1 block">
                  <span className="text-slate-300 flex justify-between">
                    <span>Tanggal Haid Hari ke-1 (Mei):</span>
                    <span className="font-mono-tabular text-teal-300">{firstDay} Mei</span>
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={15}
                    value={firstDay}
                    onChange={(e) => setFirstDay(Number(e.target.value))}
                    className="w-full accent-teal-400"
                  />
                </label>
                <label className="space-y-1 block">
                  <span className="text-slate-300 flex justify-between">
                    <span>Panjang Siklus:</span>
                    <span className="font-mono-tabular text-teal-300">{cycleLength} Hari</span>
                  </span>
                  <input
                    type="range"
                    min={24}
                    max={34}
                    value={cycleLength}
                    onChange={(e) => setCycleLength(Number(e.target.value))}
                    className="w-full accent-teal-400"
                  />
                </label>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1 text-center border-t border-slate-800 text-xs">
                <div>
                  <div className="text-slate-400">Menstruasi</div>
                  <div className="font-mono-tabular font-semibold text-rose-300">
                    {firstDay}–{firstDay + 4} Mei
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Ovulasi (Siklus − 14)</div>
                  <div className="font-mono-tabular font-semibold text-emerald-300">
                    {formatMayJuneDate(estimatedOvulationDay)} (H-{ovulationOffset})
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Haid Berikutnya</div>
                  <div className="font-mono-tabular font-semibold text-sky-300">
                    {formatMayJuneDate(nextPeriodDay)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Options */}
          <div className="space-y-2.5">
            {mission.options.map((opt) => {
              const isSelected = selectedOption?.id === opt.id;
              let btnStyle =
                'border-slate-700 bg-slate-800/70 hover:bg-slate-800 hover:border-slate-500 text-slate-100';
              if (isSelected) {
                btnStyle = opt.isCorrect
                  ? 'border-emerald-500 bg-emerald-950/60 text-emerald-100'
                  : 'border-rose-500 bg-rose-950/60 text-rose-100';
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleChoose(opt)}
                  className={`w-full text-left px-4 py-3 rounded-lg border text-sm leading-relaxed transition-colors flex items-start gap-3 ${btnStyle}`}
                >
                  <span className="font-mono-tabular uppercase text-xs font-semibold px-1.5 py-0.5 rounded bg-slate-900/90 text-slate-300 shrink-0 mt-0.5">
                    {opt.id}
                  </span>
                  <span className="flex-1">{opt.label}</span>
                </button>
              );
            })}
          </div>

          {/* Instant Feedback Box */}
          {selectedOption && (
            <div
              className={`rounded-lg border p-4 text-sm leading-relaxed flex items-start gap-3 ${
                selectedOption.isCorrect
                  ? 'bg-emerald-950/50 border-emerald-600/80 text-emerald-100'
                  : 'bg-rose-950/50 border-rose-600/80 text-rose-100'
              }`}
            >
              {selectedOption.isCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <div className="font-semibold">
                  {selectedOption.isCorrect
                    ? 'Jawaban Benar — Konsep Tervalidasi'
                    : 'Kurang Tepat — Mari Cek Alasannya'}
                </div>
                <p className="text-slate-200 text-xs leading-relaxed">
                  {selectedOption.feedback}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-800 flex items-center justify-between gap-4 bg-slate-900">
          <span className="text-xs text-slate-400">
            {alreadyCompleted || selectedOption?.isCorrect
              ? 'Misi selesai. Lanjutkan penjelajahan 3D.'
              : 'Pilih jawaban paling ilmiah berdasarkan pengamatan 3D.'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedOption?.isCorrect
                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
          >
            {selectedOption?.isCorrect ? 'Lanjut Petualangan' : 'Tutup'}
          </button>
        </div>
      </div>
    </div>
  );
};
