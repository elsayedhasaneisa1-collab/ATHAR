"use client";

import { useMemo, useRef, useState } from "react";
import { ZoomIn, ZoomOut, Maximize2, Printer, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface TreeMember { id: string; name: string; gender: string; relationship: string; generation: number; isLiving: boolean; birthDate: string; deathDate: string }

export function TreeView({ members, memorialName }: { members: TreeMember[]; memorialName: string }) {
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const last = useRef({ x: 0, y: 0 });

  const byGeneration = useMemo(() => {
    const map = new Map<number, TreeMember[]>();
    members.forEach((m) => {
      if (!map.has(m.generation)) map.set(m.generation, []);
      map.get(m.generation)!.push(m);
    });
    return [...map.entries()].sort(([a], [b]) => a - b);
  }, [members]);

  // Living members: warn that names are only visible to their owner
  const livingCount = members.filter((m) => m.isLiving).length;

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(true);
    last.current = { x: e.clientX - panX, y: e.clientY - panY };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setPanX(e.clientX - last.current.x);
    setPanY(e.clientY - last.current.y);
  };
  const onPointerUp = () => setDragging(false);

  const zoomPct = Math.round(zoom * 100);

  return (
    <div className="mt-6">
      {livingCount > 0 && (
        <div className="mb-3 flex items-start gap-2 rounded-2xl border border-[#d6a84f]/60 bg-[#fdf6ea] p-3 text-xs text-[#765238]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p><span className="font-sub font-bold">أحياء الأحياء ({livingCount}):</span> تظهر أسماهم هنا لأنك مالك الشجرة فقط. لن يُعرضون للعلن دون موافقة صريحة.</p>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <h2 className="font-sub font-bold text-lg text-[#3a2c1c] dark:text-[#f6ebdd]">{memorialName}</h2>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.15).toFixed(2)))} aria-label="تصغير" className="pressable inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#d9c3a0] text-[#765238]"><ZoomOut className="h-4 w-4" /></button>
          <span className="w-14 text-center font-num text-sm font-bold text-[#765238]">{zoomPct}%</span>
          <button type="button" onClick={() => setZoom((z) => Math.min(2.2, +(z + 0.15).toFixed(2)))} aria-label="تكبير" className="pressable inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#d9c3a0] text-[#765238]"><ZoomIn className="h-4 w-4" /></button>
          <button type="button" onClick={() => { setZoom(1); setPanX(0); setPanY(0); }} aria-label="إعادة الضبط" className="pressable inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#d9c3a0] text-[#765238]"><Maximize2 className="h-4 w-4" /></button>
          <button type="button" onClick={() => window.print()} aria-label="طباعة / PDF" className="pressable inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#d9c3a0] text-[#765238]"><Printer className="h-4 w-4" /></button>
        </div>
      </div>

      <div
        className="relative overflow-hidden rounded-3xl border-2 border-[#d9c3a0] bg-[#fdf6ea] touch-none select-none"
        style={{ height: 460, cursor: dragging ? "grabbing" : "grab" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        role="region"
        aria-label="شجرة العائلة"
      >
        <div className="absolute inset-0" style={{ transform: `translate(${panX}px, ${panY}px) scale(${zoom})`, transformOrigin: "top center", transition: dragging ? "none" : "transform 0.25s ease" }}>
          <div className="grid gap-6 p-8" style={{ gridTemplateColumns: `repeat(${byGeneration.length || 1}, minmax(120px, 1fr))` }}>
            {byGeneration.map(([gen, list]) => (
              <div key={gen} className="flex flex-col items-center gap-3">
                <span className="rounded-full bg-[#765238] px-4 py-1 font-sub font-bold text-xs text-[#f6ebdd]">الجيل {gen}</span>
                <div className="flex flex-col items-center gap-3">
                  {list.map((m) => (
                    <div key={m.id} className="w-full max-w-[140px] rounded-2xl border-2 border-[#d9c3a0] bg-[#fdf8ef] p-3 text-center shadow-[0_10px_24px_-12px_rgba(72,48,24,0.4)]">
                      <div className={cn("mx-auto flex h-12 w-12 items-center justify-center rounded-full text-lg font-display font-extrabold", m.gender === "female" ? "bg-gradient-to-b from-[#f3d0b1] to-[#c9a477] text-[#765238]" : "bg-gradient-to-b from-[#d6a84f] to-[#765238] text-[#fdf6ea]")}>{m.name.charAt(0)}</div>
                      <p className="mt-1.5 truncate font-sub font-bold text-sm text-[#3a2c1c]">{m.name}</p>
                      <p className="text-[10px] text-[#8a6a4a]">{m.relationship || "—"}</p>
                      {(m.birthDate || m.deathDate) && <p className="mt-0.5 text-[10px] text-[#8a6a4a]">{m.birthDate || "؟"} · {m.deathDate || "حيّ"}</p>}
                      {m.isLiving && <span className="mt-1 inline-flex rounded-full bg-[#354436]/10 px-2 py-0.5 text-[9px] font-sub font-bold text-[#354436]">حيّ</span>}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-2 text-center text-[11px] text-[#8a6a4a]">اسحبها لتتنقل، واستخدم التكبير للعجلة — PDF عند الطباعة.</p>
    </div>
  );
}
