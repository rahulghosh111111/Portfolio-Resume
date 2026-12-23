"use client";

import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { useRef } from "react";

/** Lies back in 3D, rises to face the reader as it scrolls in, then leans towards the pointer. */
export function Tilt({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center 60%"] });
  const rise = useTransform(scrollYProgress, [0, 1], [32, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.88, 1]);

  const leanX = useSpring(useMotionValue(0), { stiffness: 160, damping: 20 });
  const leanY = useSpring(useMotionValue(0), { stiffness: 160, damping: 20 });
  const rotateX = useTransform(() => rise.get() + leanX.get());

  return (
    <div
      ref={ref}
      className={className}
      style={{ perspective: 1100 }}
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== "mouse") return;
        const box = e.currentTarget.getBoundingClientRect();
        leanY.set(((e.clientX - box.left) / box.width - 0.5) * 9);
        leanX.set(-((e.clientY - box.top) / box.height - 0.5) * 9);
      }}
      onPointerLeave={() => {
        leanX.set(0);
        leanY.set(0);
      }}
    >
      <motion.div style={reduced ? undefined : { rotateX, rotateY: leanY, scale }}>{children}</motion.div>
    </div>
  );
}
