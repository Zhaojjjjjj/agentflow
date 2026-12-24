"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Fragment } from "react";

/**
 * 编辑式逐字浮现（staggered-word-reveal）：中文按字、英文按词拆分，
 * 每单元 opacity 0 + y 20 → 落位，0.8s expo-out，只播一次。
 * segments 按行传入，保留段内样式（如紫色衬线段）。
 */
export type RevealSegment = { text: string; className?: string };

function tokenize(text: string): string[] {
  const units: string[] = [];
  let latin = "";
  for (const ch of text) {
    if (/[A-Za-z0-9]/.test(ch)) {
      latin += ch;
      continue;
    }
    if (latin) {
      units.push(latin);
      latin = "";
    }
    units.push(ch);
  }
  if (latin) units.push(latin);
  return units;
}

export default function WordReveal({
  lines,
  as: Tag = "h1",
  className,
  delay = 0,
}: {
  lines: RevealSegment[][];
  as?: "h1" | "h2";
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  const plain = lines.map((l) => l.map((s) => s.text).join("")).join("");

  if (reduce) {
    return (
      <Tag className={className}>
        {lines.map((line, li) => (
          <Fragment key={li}>
            {li > 0 && <br />}
            {line.map((seg, si) => (
              <span key={si} className={seg.className}>
                {seg.text}
              </span>
            ))}
          </Fragment>
        ))}
      </Tag>
    );
  }

  const MotionTag = Tag === "h1" ? motion.h1 : motion.h2;
  return (
    <MotionTag
      className={className}
      aria-label={plain}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.045, delayChildren: delay } },
      }}
    >
      {lines.map((line, li) => (
        <Fragment key={li}>
          {li > 0 && <br aria-hidden />}
          {line.map((seg, si) =>
            tokenize(seg.text).map((unit, ui) =>
              unit === " " ? (
                <span key={`${si}-${ui}`} aria-hidden>
                  {" "}
                </span>
              ) : (
                <motion.span
                  key={`${si}-${ui}`}
                  aria-hidden
                  className={`inline-block ${seg.className ?? ""}`}
                  variants={{
                    hidden: { opacity: 0, y: 20 },
                    visible: {
                      opacity: 1,
                      y: 0,
                      transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
                    },
                  }}
                >
                  {unit}
                </motion.span>
              )
            )
          )}
        </Fragment>
      ))}
    </MotionTag>
  );
}
