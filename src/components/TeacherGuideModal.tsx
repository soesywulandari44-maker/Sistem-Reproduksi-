import React, { useState } from 'react';
import { BookOpen, Gamepad2, Layers, Map, X } from 'lucide-react';
import { TEACHER_GUIDE } from '../data/curriculum';

interface TeacherGuideModalProps {
  onClose: () => void;
}

type GuideTab = 'analisis' | 'alur' | 'storyboard' | 'kontrol';

export const TeacherGuideModal: React.FC<TeacherGuideModalProps> = ({ onClose }) => {
  const [tab, setTab] = useState<GuideTab>('analisis');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-modal-title"
    >
      <div className="w-full max-w-3xl bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden max-h-[88vh] flex flex-col">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-800">
          <div>
            <div className="text-xs text-slate-400">
              Dokumen Perangkat MPI 3D · IPA Biologi Kelas 9 SMP
            </div>
            <h2 id="guide-modal-title" className="font-display text-lg font-semibold text-slate-50 mt-0.5">
              Analisis Materi, Alur Pembelajaran & Storyboard
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
            aria-label="Tutup panduan"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented Tab Bar */}
        <div className="px-5 pt-3 pb-2 border-b border-slate-800 flex items-center gap-1.5 overflow-x-auto">
          <button
            type="button"
            onClick={() => setTab('analisis')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              tab === 'analisis' ? 'bg-sky-600 text-white' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Analisis Materi</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('alur')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              tab === 'alur' ? 'bg-sky-600 text-white' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            <span>Alur Pembelajaran</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('storyboard')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              tab === 'storyboard' ? 'bg-sky-600 text-white' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Storyboard 3D</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('kontrol')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              tab === 'kontrol' ? 'bg-sky-600 text-white' : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            <span>Kontrol Laptop & HP</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-3 text-sm">
          {tab === 'analisis' && (
            <div className="space-y-3">
              {TEACHER_GUIDE.analisisMateri.map((item) => (
                <div key={item.aspek} className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-800">
                  <div className="font-semibold text-sky-300 text-sm">{item.aspek}</div>
                  <p className="text-slate-300 text-xs leading-relaxed mt-1">{item.ringkasan}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'alur' && (
            <div className="space-y-3">
              {TEACHER_GUIDE.alurPembelajaran.map((step) => (
                <div key={step.tahap} className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-800">
                  <div className="font-semibold text-amber-300 text-sm">{step.tahap}</div>
                  <p className="text-slate-300 text-xs leading-relaxed mt-1">{step.aktivitas}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'storyboard' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2 pr-3 font-semibold">Adegan</th>
                    <th className="py-2 pr-3 font-semibold">Objek 3D Prosedural</th>
                    <th className="py-2 font-semibold">Interaksi & Mekanik</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {TEACHER_GUIDE.storyboard.map((row) => (
                    <tr key={row.adegan}>
                      <td className="py-2.5 pr-3 font-semibold text-teal-300 whitespace-nowrap align-top">
                        {row.adegan}
                      </td>
                      <td className="py-2.5 pr-3 text-slate-200 align-top leading-relaxed">
                        {row.objek3D}
                      </td>
                      <td className="py-2.5 text-slate-300 align-top leading-relaxed">
                        {row.interaksi}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'kontrol' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-lg bg-slate-950/60 border border-slate-800 space-y-2">
                <div className="font-semibold text-sky-300 text-sm">Laptop / Desktop</div>
                <ul className="space-y-1.5 text-slate-300">
                  <li><strong className="text-slate-100">W A S D / Panah:</strong> Berlari & berenang</li>
                  <li><strong className="text-slate-100">Spasi:</strong> Meloncat / Berenang naik</li>
                  <li><strong className="text-slate-100">Shift / C:</strong> Menyelam turun di Zona 3</li>
                  <li><strong className="text-slate-100">E / Enter:</strong> Membuka pos misi terdekat</li>
                  <li><strong className="text-slate-100">Drag Mouse & Scroll:</strong> Putar & zoom kamera</li>
                  <li><strong className="text-slate-100">Klik Organ 3D:</strong> Inspeksi nama & fungsi organ</li>
                </ul>
              </div>
              <div className="p-4 rounded-lg bg-slate-950/60 border border-slate-800 space-y-2">
                <div className="font-semibold text-emerald-300 text-sm">Smartphone / Tablet</div>
                <ul className="space-y-1.5 text-slate-300">
                  <li><strong className="text-slate-100">Joystick Kiri:</strong> Menggerakkan karakter 360°</li>
                  <li><strong className="text-slate-100">Tombol Loncat / Naik:</strong> Loncat atau berenang naik</li>
                  <li><strong className="text-slate-100">Tombol Selam:</strong> Muncul otomatis saat di Zona 3</li>
                  <li><strong className="text-slate-100">Tombol Buka Misi:</strong> Muncul saat dekat kristal misi</li>
                  <li><strong className="text-slate-100">Geser Layar / Ketuk Organ:</strong> Putar kamera & inspeksi organ</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
