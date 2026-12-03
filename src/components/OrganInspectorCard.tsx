import React from 'react';
import { ChevronLeft, ChevronRight, Eye, X } from 'lucide-react';
import { ORGANS, OrganInfo } from '../data/curriculum';

interface OrganInspectorCardProps {
  organ: OrganInfo;
  onSelectOrgan: (organId: string | null) => void;
}

export const OrganInspectorCard: React.FC<OrganInspectorCardProps> = ({
  organ,
  onSelectOrgan,
}) => {
  const sameSystemOrgans = ORGANS.filter((o) => o.system === organ.system);
  const currentIdx = sameSystemOrgans.findIndex((o) => o.id === organ.id);

  const goPrev = () => {
    const prev = sameSystemOrgans[(currentIdx - 1 + sameSystemOrgans.length) % sameSystemOrgans.length];
    onSelectOrgan(prev.id);
  };

  const goNext = () => {
    const next = sameSystemOrgans[(currentIdx + 1) % sameSystemOrgans.length];
    onSelectOrgan(next.id);
  };

  return (
    <div className="fixed top-16 right-4 z-30 w-[min(360px,calc(100vw-2rem))] bg-slate-900/95 border border-slate-700 rounded-xl shadow-2xl overflow-hidden pointer-events-auto">
      <div className="px-4 py-3 border-b border-slate-800 flex items-start justify-between gap-3">
        <div>
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <span>{organ.system === 'pria' ? 'Sistem Reproduksi Pria' : 'Sistem Reproduksi Wanita'}</span>
            <span aria-hidden="true">·</span>
            <span>{organ.latinOrAlt}</span>
          </div>
          <h3 className="font-display text-base font-semibold text-slate-50 mt-0.5 flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-sm shrink-0"
              style={{ backgroundColor: organ.colorHex }}
            />
            <span>{organ.name}</span>
          </h3>
        </div>
        <button
          type="button"
          onClick={() => onSelectOrgan(null)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
          aria-label="Tutup inspeksi organ"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 space-y-2.5 text-xs leading-relaxed">
        <p className="text-slate-100 font-medium">{organ.summary}</p>
        <p className="text-slate-300">{organ.functionDetail}</p>
        <div className="pt-2 border-t border-slate-800 text-slate-400 flex items-center gap-2">
          <Eye className="w-3.5 h-3.5 text-sky-400 shrink-0" />
          <span>Keterkaitan Proses: <strong className="text-slate-200 font-medium">{organ.processLink}</strong></span>
        </div>
      </div>

      <div className="px-4 py-2.5 bg-slate-950/70 border-t border-slate-800 flex items-center justify-between text-xs">
        <button
          type="button"
          onClick={goPrev}
          className="inline-flex items-center gap-1 text-slate-300 hover:text-white py-1 px-2 rounded hover:bg-slate-800 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Sebelumnya</span>
        </button>
        <span className="font-mono-tabular text-slate-400">
          {currentIdx + 1} / {sameSystemOrgans.length}
        </span>
        <button
          type="button"
          onClick={goNext}
          className="inline-flex items-center gap-1 text-slate-300 hover:text-white py-1 px-2 rounded hover:bg-slate-800 transition-colors"
        >
          <span>Berikutnya</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
