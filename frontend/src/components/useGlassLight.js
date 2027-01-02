import { useEffect } from "react";

// Write only visual properties, at most once per frame, without re-rendering the feed.
export default function useGlassLight(ref, parallax = false) {
  useEffect(() => {
    const surface = ref.current;
    const motion = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let frame;
    function reset() {
      cancelAnimationFrame(frame);
      surface.style.removeProperty("--pan-x");
      surface.style.removeProperty("--pan-y");
      surface.style.removeProperty("--reflection");
    }
    function follow(event) {
      if (!motion.matches || event.pointerType !== "mouse") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = surface.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        if (parallax) {
          surface.style.setProperty("--pan-x", (0.5 - x) * 14 + "px");
          surface.style.setProperty("--pan-y", (0.5 - y) * 8 + "px");
        }
        surface.style.setProperty("--reflection", x * 100 + "%");
      });
    }
    surface.addEventListener("pointermove", follow);
    surface.addEventListener("pointerleave", reset);
    surface.addEventListener("pointercancel", reset);
    motion.addEventListener("change", reset);
    return () => {
      reset();
      surface.removeEventListener("pointermove", follow);
      surface.removeEventListener("pointerleave", reset);
      surface.removeEventListener("pointercancel", reset);
      motion.removeEventListener("change", reset);
    };
  }, [ref, parallax]);
}
