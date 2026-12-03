import React, { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Sparkles } from 'lucide-react';
import { VirtualInputState } from './SceneViewport';

interface TouchControlsProps {
  virtualInputRef: React.MutableRefObject<VirtualInputState>;
  isSwimming: boolean;
  nearMissionTitle: string | null;
  onTriggerInteract: () => void;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  virtualInputRef,
  isSwimming,
  nearMissionTitle,
  onTriggerInteract,
}) => {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const activePointerRef = useRef<number | null>(null);

  const maxRadius = 42;

  const updateStick = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnobOffset({ x: dx, y: dy });
    virtualInputRef.current.moveX = dx / maxRadius;
    virtualInputRef.current.moveY = -dy / maxRadius; // Up on screen = forward (+1)
  };

  const resetStick = () => {
    activePointerRef.current = null;
    setKnobOffset({ x: 0, y: 0 });
    virtualInputRef.current.moveX = 0;
    virtualInputRef.current.moveY = 0;
  };

  return (
    <>
      {/* Left Virtual Analog Joystick */}
      <div className="fixed bottom-20 left-5 z-20 pointer-events-auto touch-none-control">
        <div
          ref={baseRef}
          onPointerDown={(e) => {
            e.stopPropagation();
            e.currentTarget.setPointerCapture(e.pointerId);
            activePointerRef.current = e.pointerId;
            updateStick(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (activePointerRef.current !== e.pointerId) return;
            e.stopPropagation();
            updateStick(e.clientX, e.clientY);
          }}
          onPointerUp={(e) => {
            if (activePointerRef.current !== e.pointerId) return;
            e.stopPropagation();
            resetStick();
          }}
          onPointerCancel={resetStick}
          className="relative w-28 h-28 rounded-full bg-slate-900/85 border border-slate-600/80 flex items-center justify-center shadow-lg"
          aria-label="Kontrol Arah Gerak Virtual"
        >
          <div className="w-16 h-16 rounded-full border border-slate-700/80 pointer-events-none" />
          <div
            className="absolute w-12 h-12 rounded-full bg-sky-500 border-2 border-sky-200 shadow-md pointer-events-none"
            style={{
              transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
            }}
          />
        </div>
        <div className="text-center text-[11px] font-medium text-slate-300 mt-1.5">
          {isSwimming ? 'Berenang' : 'Gerak'}
        </div>
      </div>

      {/* Right Action Buttons (Jump / Swim Up / Dive / Interact) */}
      <div className="fixed bottom-20 right-5 z-20 flex flex-col items-end gap-3 pointer-events-auto touch-none-control">
        {nearMissionTitle && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTriggerInteract();
            }}
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 font-semibold text-sm flex items-center gap-2 shadow-lg transition-transform"
          >
            <Sparkles className="w-4 h-4" />
            <span className="whitespace-nowrap">Buka Misi</span>
          </button>
        )}

        <div className="flex items-center gap-3">
          {isSwimming && (
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                virtualInputRef.current.dive = true;
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                virtualInputRef.current.dive = false;
              }}
              onPointerLeave={() => {
                virtualInputRef.current.dive = false;
              }}
              onPointerCancel={() => {
                virtualInputRef.current.dive = false;
              }}
              className="w-14 h-14 rounded-full bg-teal-900/90 border border-teal-400 text-teal-100 flex flex-col items-center justify-center shadow-lg active:scale-95 transition-transform"
              aria-label="Menyelam Turun"
            >
              <ArrowDown className="w-5 h-5" />
              <span className="text-[10px] font-semibold">Selam</span>
            </button>
          )}

          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              virtualInputRef.current.jump = true;
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              virtualInputRef.current.jump = false;
            }}
            onPointerLeave={() => {
              virtualInputRef.current.jump = false;
            }}
            onPointerCancel={() => {
              virtualInputRef.current.jump = false;
            }}
            className="w-16 h-16 rounded-full bg-sky-600 hover:bg-sky-500 border-2 border-sky-300 text-white flex flex-col items-center justify-center shadow-lg active:scale-95 transition-transform"
            aria-label={isSwimming ? 'Berenang Naik' : 'Meloncat'}
          >
            <ArrowUp className="w-6 h-6" />
            <span className="text-[11px] font-semibold">
              {isSwimming ? 'Naik' : 'Loncat'}
            </span>
          </button>
        </div>
      </div>
    </>
  );
};
