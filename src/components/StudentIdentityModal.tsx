import React, { useState } from 'react';
import { UserCheck, X } from 'lucide-react';

export interface StudentProfile {
  nama: string;
  kelas: string;
  presensi: string;
}

interface StudentIdentityModalProps {
  initialProfile: StudentProfile | null;
  canDismiss: boolean;
  onSave: (profile: StudentProfile) => void;
  onClose: () => void;
}

export const StudentIdentityModal: React.FC<StudentIdentityModalProps> = ({
  initialProfile,
  canDismiss,
  onSave,
  onClose,
}) => {
  const [nama, setNama] = useState(initialProfile?.nama ?? '');
  const [kelas, setKelas] = useState(initialProfile?.kelas ?? '');
  const [presensi, setPresensi] = useState(initialProfile?.presensi ?? '');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNama = nama.trim();
    const cleanKelas = kelas.trim();
    const cleanPresensi = presensi.trim();

    if (!cleanNama || !cleanKelas || !cleanPresensi) {
      setErrorMsg('Mohon lengkapi Nama, Kelas, dan Nomor Presensi terlebih dahulu.');
      return;
    }

    onSave({
      nama: cleanNama,
      kelas: cleanKelas,
      presensi: cleanPresensi,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-id-title"
    >
      <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex items-start justify-between gap-4">
          <div>
            <div className="text-xs text-sky-400 font-medium">
              MPI 3D IPA Biologi · Kelas 9 SMP
            </div>
            <h2 id="student-id-title" className="font-display text-lg font-semibold text-slate-50 mt-0.5">
              Identitas Murid
            </h2>
          </div>
          {canDismiss && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
              aria-label="Tutup form identitas"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-sm">
          <p className="text-xs text-slate-300 leading-relaxed">
            Masukkan data dirimu sebelum memulai petualangan agar hasil skor dan progres misi tercatat pada rekap belajar.
          </p>

          <div className="space-y-1.5">
            <label htmlFor="input-nama-murid" className="block text-xs font-medium text-slate-200">
              Nama Lengkap
            </label>
            <input
              id="input-nama-murid"
              type="text"
              value={nama}
              onChange={(e) => {
                setNama(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="Contoh: Aulia Rahmawati"
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 placeholder:text-slate-500 text-sm focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="input-kelas-murid" className="block text-xs font-medium text-slate-200">
                Kelas
              </label>
              <input
                id="input-kelas-murid"
                type="text"
                value={kelas}
                onChange={(e) => {
                  setKelas(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Contoh: 9A"
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 placeholder:text-slate-500 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="input-presensi-murid" className="block text-xs font-medium text-slate-200">
                Nomor Presensi
              </label>
              <input
                id="input-presensi-murid"
                type="number"
                min={1}
                max={99}
                value={presensi}
                onChange={(e) => {
                  setPresensi(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Contoh: 14"
                className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 placeholder:text-slate-500 text-sm font-mono-tabular focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="text-xs text-rose-300 bg-rose-950/60 border border-rose-700/70 rounded-lg px-3 py-2">
              {errorMsg}
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5">
            {canDismiss && (
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium"
              >
                Batal
              </button>
            )}
            {!canDismiss && (
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-lg text-slate-400 hover:text-slate-200 text-xs font-medium"
              >
                Isi Nanti
              </button>
            )}
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <UserCheck className="w-4 h-4" />
              <span>{initialProfile ? 'Simpan Perubahan' : 'Mulai Petualangan'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
