"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * 卡片组手电筒光效（gradient-border-flashlight）：一个指针作为整组光源，
 * 每张卡写未钳制的局部坐标，邻卡边框也能接到同一束光（缝隙两侧同时亮）。
 * 卡片需带 data-flashlight，内含一个 .flashlight-overlay 装饰层。
 */
const RADIUS = 240;

export default function FlashlightGroup({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let pointer: { x: number; y: number } | null = null;
    let frame = 0;

    const update = () => {
      frame = 0;
      const cards = root.querySelectorAll<HTMLElement>("[data-flashlight]");
      cards.forEach((card) => {
        const overlay = card.querySelector<HTMLElement>(".flashlight-overlay");
        if (!overlay) return;
        if (!pointer) {
          overlay.style.opacity = "0";
          return;
        }
        const rect = card.getBoundingClientRect();
        const x = pointer.x - rect.left;
        const y = pointer.y - rect.top;
        const dx = Math.max(0, -x, x - rect.width);
        const dy = Math.max(0, -y, y - rect.height);
        const lit = Math.hypot(dx, dy) < RADIUS;
        if (lit) {
          card.style.setProperty("--fx", `${x}px`);
          card.style.setProperty("--fy", `${y}px`);
        }
        overlay.style.opacity = lit ? "1" : "0";
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onMove = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
      schedule();
    };
    const clear = () => {
      pointer = null;
      schedule();
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true, capture: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("blur", clear);
    document.documentElement.addEventListener("pointerleave", clear);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", schedule);
      window.removeEventListener("blur", clear);
      document.documentElement.removeEventListener("pointerleave", clear);
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
