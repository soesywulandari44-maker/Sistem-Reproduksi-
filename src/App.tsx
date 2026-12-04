import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  Gamepad2,
  Home,
  Music,
  RotateCcw,
  Sparkles,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ChallengeModal } from './components/ChallengeModal';
import { OrganInspectorCard } from './components/OrganInspectorCard';
import { SceneViewport, VirtualInputState } from './components/SceneViewport';
import { StudentIdentityModal, StudentProfile } from './components/StudentIdentityModal';
import { TeacherGuideModal } from './components/TeacherGuideModal';
import { TouchControls } from './components/TouchControls';
import { MISSIONS, ORGANS, ZONES, ZoneId } from './data/curriculum';
import { audioEngine } from './three/audio';

const STUDENT_STORAGE_KEY = 'mpi_reproduksi_student_v1';

function loadSavedStudent(): StudentProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STUDENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StudentProfile>;
    if (parsed.nama && parsed.kelas && parsed.presensi) {
      return {
        nama: String(parsed.nama),
        kelas: String(parsed.kelas),
        presensi: String(parsed.presensi),
      };
    }
  } catch {
    return null;
  }
  return null;
}

export default function App() {
  const virtualInputRef = useRef<VirtualInputState>({
    moveX: 0,
    moveY: 0,
    jump: false,
    dive: false,
  });

  const [currentZone, setCurrentZone] = useState<ZoneId>('zona1');
  const [isSwimming, setIsSwimming] = useState(false);
  const [nearMissionId, setNearMissionId] = useState<string | null>(null);
  const [activeMissionId, setActiveMissionId] = useState<string | null>(null);
  const [selectedOrganId, setSelectedOrganId] = useState<string | null>(null);
  const [completedMissions, setCompletedMissions] = useState<string[]>([]);
  const [score, setScore] = useState(0);

  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(() =>
    loadSavedStudent()
  );
  const [showIdentityModal, setShowIdentityModal] = useState<boolean>(() => !loadSavedStudent());
  const [copiedReport, setCopiedReport] = useState(false);

  const [showGuide, setShowGuide] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [muted, setMuted] = useState(false);
  const [bgmEnabled, setBgmEnabled] = useState(true);
  const [webglReady, setWebglReady] = useState(true);
  const [cameraResetNonce, setCameraResetNonce] = useState(0);
  const [teleportTarget, setTeleportTarget] = useState<{ zoneId: ZoneId; nonce: number } | null>(
    null
  );

  const [touchMode, setTouchMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 900;
  });

  const activeZoneInfo = useMemo(
    () => ZONES.find((z) => z.id === currentZone) ?? ZONES[0],
    [currentZone]
  );

  const nearMission = useMemo(
    () => (nearMissionId ? MISSIONS.find((m) => m.id === nearMissionId) ?? null : null),
    [nearMissionId]
  );

  const activeMission = useMemo(
    () => (activeMissionId ? MISSIONS.find((m) => m.id === activeMissionId) ?? null : null),
    [activeMissionId]
  );

  const selectedOrgan = useMemo(
    () => (selectedOrganId ? ORGANS.find((o) => o.id === selectedOrganId) ?? null : null),
    [selectedOrganId]
  );

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    audioEngine.setMuted(next);
  };

  const handleToggleBgm = () => {
    const next = !bgmEnabled;
    setBgmEnabled(next);
    audioEngine.setBgmEnabled(next);
  };

  // Unlock browser AudioContext & start Beauty and the Beast BGM on first user interaction
  useEffect(() => {
    const unlock = () => {
      audioEngine.unlockAndStartBgm();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  const handleCompleteMission = useCallback((missionId: string, pointsEarned: number) => {
    setCompletedMissions((prev) => {
      if (prev.includes(missionId)) return prev;
      const next = [...prev, missionId];
      if (next.length === MISSIONS.length) {
        setTimeout(() => setShowSummary(true), 450);
      }
      return next;
    });
    setScore((prev) => prev + pointsEarned);
  }, []);

  const handleTeleportZone = (zoneId: ZoneId) => {
    setSelectedOrganId(null);
    setTeleportTarget((prev) => ({ zoneId, nonce: (prev?.nonce ?? 0) + 1 }));
    setCurrentZone(zoneId);
  };

  const handleResetProgress = () => {
    setCompletedMissions([]);
    setScore(0);
    setShowSummary(false);
    handleTeleportZone('zona1');
  };

  const handleSaveStudent = (profile: StudentProfile) => {
    setStudentProfile(profile);
    try {
      window.localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
    setShowIdentityModal(false);
    audioEngine.unlockAndStartBgm();
  };

  const handleCopySummary = () => {
    const nama = studentProfile?.nama ?? 'Belum diisi';
    const kelas = studentProfile?.kelas ?? '-';
    const presensi = studentProfile?.presensi ?? '-';
    const text = [
      'REKAP PETUALANGAN MPI 3D - SISTEM REPRODUKSI MANUSIA',
      `Nama: ${nama}`,
      `Kelas: ${kelas}`,
      `No. Presensi: ${presensi}`,
      `Misi Selesai: ${completedMissions.length}/${MISSIONS.length}`,
      `Skor Total: ${score}`,
    ].join('\n');
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 2200);
    }).catch(() => {});
  };

  // Keyboard shortcut 'H' to toggle bottom dock
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyH' && !activeMissionId && !showGuide && !showSummary && !showIdentityModal) {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeMissionId, showGuide, showSummary, showIdentityModal]);

  const isPaused = Boolean(activeMissionId || showGuide || showSummary || showIdentityModal);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 text-slate-100">
      {/* Full-Viewport 3D Scene */}
      {webglReady ? (
        <SceneViewport
          virtualInputRef={virtualInputRef}
          completedMissions={completedMissions}
          focusedOrganId={selectedOrganId}
          teleportTarget={teleportTarget}
          cameraResetNonce={cameraResetNonce}
          paused={isPaused}
          onSelectOrgan={setSelectedOrganId}
          onNearMissionChange={setNearMissionId}
          onZoneChange={setCurrentZone}
          onSwimmingChange={setIsSwimming}
          onOpenMission={(id) => setActiveMissionId(id)}
          onPortalReach={() => setShowSummary(true)}
          onWebglStatus={setWebglReady}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center p-6 bg-slate-950">
          <div className="max-w-md bg-slate-900 border border-slate-700 rounded-xl p-6 text-center space-y-3">
            <h2 className="font-display text-lg font-semibold text-slate-50">
              WebGL Tidak Tersedia
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Peramban atau perangkat ini menonaktifkan akselerasi WebGL. Anda tetap dapat membaca ringkasan materi dan storyboard pembelajaran melalui tombol Panduan di atas.
            </p>
          </div>
        </div>
      )}

      {/* Top Navigation & Minimal Status Bar */}
      <header className="fixed top-0 left-0 right-0 z-20 px-4 py-2.5 bg-slate-950/90 border-b border-slate-800/90 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 min-w-0">
          <h1 className="font-display text-sm sm:text-base font-semibold text-slate-50 whitespace-nowrap shrink-0">
            Petualangan Reproduksi 3D
          </h1>

          {/* Unboxed clean metadata (zero pills, zero pulsing dots) */}
          <div className="hidden lg:flex items-center gap-2.5 text-xs text-slate-300 truncate">
            <span className="font-medium text-sky-300">{activeZoneInfo.code}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{activeZoneInfo.title}</span>
            <span aria-hidden="true">·</span>
            <span className="text-slate-400">
              Mode: {isSwimming ? 'Berenang' : activeZoneInfo.mechanic}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular text-emerald-300">
              {completedMissions.length}/{MISSIONS.length} Misi
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular text-amber-300">{score} Poin</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowIdentityModal(true)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border border-slate-700 bg-slate-900 text-slate-200 hover:border-sky-500 hover:text-white transition-colors max-w-[200px]"
            title="Ubah identitas murid (Nama, Kelas, No. Presensi)"
          >
            <User className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span className="truncate">
              {studentProfile
                ? `${studentProfile.nama} · ${studentProfile.kelas} (${studentProfile.presensi})`
                : 'Identitas Murid'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTouchMode((v) => !v)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border transition-colors ${
              touchMode
                ? 'bg-sky-600 border-sky-500 text-white'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
            }`}
            title="Aktifkan / nonaktifkan kontrol virtual layar sentuh"
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Kontrol Sentuh</span>
          </button>

          <button
            type="button"
            onClick={handleToggleBgm}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border transition-colors ${
              bgmEnabled && !muted
                ? 'bg-amber-500/20 border-amber-500/60 text-amber-200 hover:bg-amber-500/30'
                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
            }`}
            aria-label={bgmEnabled ? 'Matikan musik latar rock' : 'Putar musik latar rock'}
            title="Backsound Genre Rock"
          >
            <Music className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Musik Rock</span>
          </button>

          <button
            type="button"
            onClick={handleToggleMute}
            className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-white transition-colors"
            aria-label={muted ? 'Aktifkan suara' : 'Bisukan suara'}
            title={muted ? 'Aktifkan suara' : 'Bisukan suara'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setShowGuide(true)}
            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-white text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Materi & Storyboard</span>
          </button>
        </div>
      </header>

      {/* Mobile Compact Progress Line */}
      <div className="lg:hidden fixed top-12 left-0 right-0 z-10 px-4 py-1.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-[11px] text-slate-300">
        <span className="truncate">
          {activeZoneInfo.code} · {isSwimming ? 'Berenang' : activeZoneInfo.mechanic}
        </span>
        <span className="font-mono-tabular shrink-0 text-emerald-300">
          {completedMissions.length}/{MISSIONS.length} Misi · {score} Poin
        </span>
      </div>

      {/* Organ Inspector Card (when user clicks any 3D organ or launches inspector) */}
      {selectedOrgan && (
        <OrganInspectorCard organ={selectedOrgan} onSelectOrgan={setSelectedOrganId} />
      )}

      {/* Contextual Near-Mission Prompt OR Post-Completion Quick Return */}
      {nearMission && !activeMission ? (
        <div
          className={`fixed left-1/2 -translate-x-1/2 z-20 pointer-events-auto transition-all ${
            dockCollapsed ? 'bottom-12' : 'bottom-24'
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveMissionId(nearMission.id)}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs sm:text-sm shadow-xl flex items-center gap-2 whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>
              {completedMissions.includes(nearMission.id) ? 'Ulangi ' : 'Buka '}
              {nearMission.title}
            </span>
            <span className="hidden sm:inline font-mono-tabular text-[11px] px-1.5 py-0.5 rounded bg-slate-950/15">
              Tekan E
            </span>
          </button>
        </div>
      ) : (
        completedMissions.length === MISSIONS.length &&
        !isPaused &&
        currentZone === 'zona4' && (
          <div
            className={`fixed left-1/2 -translate-x-1/2 z-20 pointer-events-auto transition-all flex items-center gap-2 ${
              dockCollapsed ? 'bottom-12' : 'bottom-24'
            }`}
          >
            <button
              type="button"
              onClick={handleResetProgress}
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs sm:text-sm shadow-xl flex items-center gap-2 whitespace-nowrap"
            >
              <Home className="w-4 h-4 shrink-0" />
              <span>Semua Misi Selesai! Main Lagi dari Awal</span>
            </button>
          </div>
        )
      )}

      {/* Smartphone / Touch Virtual Controls */}
      {touchMode && !isPaused && (
        <TouchControls
          virtualInputRef={virtualInputRef}
          isSwimming={isSwimming}
          nearMissionTitle={nearMission?.title ?? null}
          onTriggerInteract={() => {
            if (nearMission) setActiveMissionId(nearMission.id);
          }}
        />
      )}

      {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
      <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center max-w-[95vw]">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="px-3 py-1 rounded-t-lg bg-slate-900/95 border border-b-0 border-slate-700 text-[11px] font-medium text-slate-300 hover:text-white inline-flex items-center gap-1 whitespace-nowrap"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              <span>Tampilkan Kontrol</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              <span>Sembunyikan Kontrol</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="bg-slate-900/95 border border-slate-700 rounded-xl px-3 py-2 shadow-2xl flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
            {/* Zone Quick Travel */}
            <div className="flex items-center gap-1 bg-slate-950/80 p-1 rounded-lg border border-slate-800">
              {ZONES.map((z, idx) => {
                const active = z.id === currentZone;
                return (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => handleTeleportZone(z.id)}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800'
                    }`}
                    title={z.title}
                  >
                    0{idx + 1}. {z.id === 'zona1' ? 'Pria' : z.id === 'zona2' ? 'Gamet & Wanita' : z.id === 'zona3' ? 'Berenang' : 'Hidup Sehat'}
                  </button>
                );
              })}
            </div>

            {/* Organ Quick Inspector */}
            <button
              type="button"
              onClick={() =>
                setSelectedOrganId(
                  currentZone === 'zona2' ? 'ovarium' : 'testis'
                )
              }
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-sky-400" />
              <span>Inspeksi Organ</span>
            </button>

            {/* Camera Reset */}
            <button
              type="button"
              onClick={() => {
                setSelectedOrganId(null);
                setCameraResetNonce((n) => n + 1);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              title="Reset sudut kamera"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset Kamera</span>
            </button>

            {/* Quick Return to Start (Zona 1) */}
            <button
              type="button"
              onClick={() => handleTeleportZone('zona1')}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              title="Kembali ke titik awal permainan (Zona 1)"
            >
              <Home className="w-3.5 h-3.5 text-amber-400" />
              <span>Ke Awal</span>
            </button>

            {/* Progress Summary */}
            <button
              type="button"
              onClick={() => setShowSummary(true)}
              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Award className="w-3.5 h-3.5" />
              <span>Rekap ({completedMissions.length}/8)</span>
            </button>
          </div>
        )}
      </div>

      {/* Mission Challenge Modal */}
      {activeMission && (
        <ChallengeModal
          mission={activeMission}
          alreadyCompleted={completedMissions.includes(activeMission.id)}
          onComplete={handleCompleteMission}
          onClose={() => setActiveMissionId(null)}
        />
      )}

      {/* Teacher Guide: Materi, Alur & Storyboard */}
      {showGuide && <TeacherGuideModal onClose={() => setShowGuide(false)} />}

      {/* Student Identity Modal (Nama, Kelas, Nomor Presensi) */}
      {showIdentityModal && (
        <StudentIdentityModal
          initialProfile={studentProfile}
          canDismiss={Boolean(studentProfile)}
          onSave={handleSaveStudent}
          onClose={() => setShowIdentityModal(false)}
        />
      )}

      {/* Summary & Achievement Modal */}
      {showSummary && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs text-emerald-400 font-medium">
                  Rekap Kompetensi · IPA Kelas 9 SMP
                </div>
                <h2 className="font-display text-xl font-semibold text-slate-50 mt-1">
                  {completedMissions.length === MISSIONS.length
                    ? 'Selamat! Semua 8 Misi Terselesaikan'
                    : 'Progres Petualangan Saat Ini'}
                </h2>
              </div>
              <div className="text-right shrink-0">
                <div className="text-xs text-slate-400">Skor Total</div>
                <div className="font-mono-tabular text-2xl font-bold text-amber-400">
                  {score}
                </div>
              </div>
            </div>

            {/* Student Identity Summary Strip */}
            <div className="px-3.5 py-2.5 rounded-lg bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-3 text-xs">
              {studentProfile ? (
                <div className="grid grid-cols-3 gap-3 flex-1 min-w-0">
                  <div className="min-w-0">
                    <div className="text-slate-400 text-[11px]">Nama Murid</div>
                    <div className="font-semibold text-slate-100 truncate">{studentProfile.nama}</div>
                  </div>
                  <div>
                    <div className="text-slate-400 text-[11px]">Kelas</div>
                    <div className="font-semibold text-slate-100">{studentProfile.kelas}</div>
                  </div>
                  <div>
                    <div className="text-slate-400 text-[11px]">No. Presensi</div>
                    <div className="font-mono-tabular font-semibold text-slate-100">
                      {studentProfile.presensi}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-slate-400">Identitas murid belum diisi.</div>
              )}
              <button
                type="button"
                onClick={() => setShowIdentityModal(true)}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-sky-300 font-medium shrink-0"
              >
                {studentProfile ? 'Ubah' : 'Isi Data'}
              </button>
            </div>

            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {MISSIONS.map((m) => {
                const done = completedMissions.includes(m.id);
                return (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-slate-950/70 border border-slate-800 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-medium text-slate-100 truncate">{m.title}</div>
                      <div className="text-slate-400">
                        {m.mechanic} · {m.type}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`font-semibold ${
                          done ? 'text-emerald-400' : 'text-slate-500'
                        }`}
                      >
                        {done ? 'Selesai' : 'Belum'}
                      </span>
                      {!done && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowSummary(false);
                            handleTeleportZone(m.zoneId);
                          }}
                          className="px-2 py-1 rounded bg-sky-600 hover:bg-sky-500 text-white font-medium"
                        >
                          Ke Zona
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetProgress}
                  className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Main Lagi (Reset)</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  {copiedReport ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-300">Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Salin Rekap</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowSummary(false);
                    handleTeleportZone('zona1');
                  }}
                  className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>Ke Zona 1</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowSummary(false)}
                  className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium whitespace-nowrap"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
