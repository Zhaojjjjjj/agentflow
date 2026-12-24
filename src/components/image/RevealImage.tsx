"use client";

import { useEffect, useRef } from "react";

/**
 * 聚光显露（reveal-hover-effect）：成图为底，指针处以羽化径向遮罩显露原图，
 * 位置与半径都经 rAF 缓动；离开时半径收回 0，不留残影。触屏只显示成图。
 */
export default function RevealImage({
  baseSrc,
  revealSrc,
  alt,
}: {
  baseSrc: string;
  revealSrc: string;
  alt: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const state = {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      radius: 0,
      targetRadius: 0,
      clientX: 0,
      clientY: 0,
      inside: false,
      frame: 0,
    };
    const getRadius = () => Math.min(200, Math.max(110, el.clientWidth * 0.5));
    const updateTarget = (clientX: number, clientY: number) => {
      const rect = el.getBoundingClientRect();
      state.clientX = clientX;
      state.clientY = clientY;
      state.targetX = clientX - rect.left;
      state.targetY = clientY - rect.top;
    };
    const schedule = () => {
      if (!state.frame) state.frame = requestAnimationFrame(tick);
    };
    const tick = () => {
      state.frame = 0;
      const posEase = reduce ? 1 : 0.1;
      const radiusEase = reduce ? 1 : 0.14;
      state.x += (state.targetX - state.x) * posEase;
      state.y += (state.targetY - state.y) * posEase;
      state.radius += (state.targetRadius - state.radius) * radiusEase;
      el.style.setProperty("--reveal-x", `${state.x.toFixed(2)}px`);
      el.style.setProperty("--reveal-y", `${state.y.toFixed(2)}px`);
      el.style.setProperty("--reveal-radius", `${state.radius.toFixed(2)}px`);
      const unsettled =
        Math.abs(state.targetX - state.x) > 0.1 ||
        Math.abs(state.targetY - state.y) > 0.1 ||
        Math.abs(state.targetRadius - state.radius) > 0.1;
      if (unsettled) schedule();
    };
    const enter = (clientX: number, clientY: number) => {
      state.inside = true;
      updateTarget(clientX, clientY);
      if (state.radius < 0.5) {
        state.x = state.targetX;
        state.y = state.targetY;
      }
      state.targetRadius = getRadius();
      schedule();
    };
    const onEnter = (e: PointerEvent) => enter(e.clientX, e.clientY);
    const onMove = (e: PointerEvent) => {
      if (!state.inside) return enter(e.clientX, e.clientY);
      updateTarget(e.clientX, e.clientY);
      schedule();
    };
    const hide = () => {
      state.inside = false;
      state.targetRadius = 0;
      schedule();
    };
    const onViewport = () => {
      if (!state.inside) return;
      updateTarget(state.clientX, state.clientY);
      state.targetRadius = getRadius();
      schedule();
    };

    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", hide);
    el.addEventListener("pointercancel", hide);
    window.addEventListener("blur", hide);
    window.addEventListener("scroll", onViewport, { passive: true, capture: true });
    const ro = new ResizeObserver(onViewport);
    ro.observe(el);
    return () => {
      if (state.frame) cancelAnimationFrame(state.frame);
      ro.disconnect();
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", hide);
      el.removeEventListener("pointercancel", hide);
      window.removeEventListener("blur", hide);
      window.removeEventListener("scroll", onViewport, { capture: true });
    };
  }, []);

  return (
    <div ref={ref} className="reveal-hover relative">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={baseSrc} alt={alt} className="block h-auto w-full" loading="lazy" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={revealSrc}
        alt=""
        aria-hidden
        loading="lazy"
        className="reveal-hover-overlay pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
    </div>
  );
}
