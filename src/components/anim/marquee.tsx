"use client";
import { ReactNode } from "react";

export interface MarqueeProps { children: ReactNode; speed?: number }

export function Marquee({ children, speed = 20 }: MarqueeProps) {
  const duration = `${speed}s`;
  return (
    <div className="relative overflow-hidden">
      <div className="flex gap-6 whitespace-nowrap will-change-transform animate-[marquee_linear_infinite]" style={{ animationDuration: duration }}>
        <div className="flex gap-6">{children}</div>
        <div className="flex gap-6" aria-hidden>{children}</div>
      </div>
      <style>{`@keyframes marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}} .animate-[marquee_linear_infinite]{animation-name:marquee; animation-timing-function:linear; animation-iteration-count:infinite}`}</style>
    </div>
  );
}


