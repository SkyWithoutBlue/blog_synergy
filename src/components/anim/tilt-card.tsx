"use client";
import { ReactNode, useRef } from "react";

export interface TiltCardProps { children: ReactNode; maxTiltDeg?: number }

export function TiltCard({ children, maxTiltDeg = 10 }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  function onMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = ref.current; if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - y) * maxTiltDeg * 2;
    const ry = (x - 0.5) * maxTiltDeg * 2;
    el.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
  }

  function reset() {
    const el = ref.current; if (!el) return;
    el.style.transform = "perspective(800px) rotateX(0deg) rotateY(0deg) translateZ(0)";
  }

  return (
    <div
      className="[transform-style:preserve-3d] transition-transform duration-200 will-change-transform"
      ref={ref}
      onMouseMove={onMouseMove}
      onMouseLeave={reset}
    >
      {children}
    </div>
  );
}


