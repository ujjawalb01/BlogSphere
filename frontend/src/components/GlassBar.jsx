import React, { useLayoutEffect, useRef } from "react";
import useGlassLight from "./useGlassLight";

// Links keep normal browser navigation. Filters keep their pressed-button semantics.
export default function GlassBar({ navigation = false, label, className = "", children }) {
  const ref = useRef(null);
  const Tag = navigation ? "nav" : "div";
  useGlassLight(ref);

  // Measure the controls, not their text. This also handles wrapped and resized tabs.
  useLayoutEffect(() => {
    const bar = ref.current;
    const selected = bar.querySelector('[aria-current="page"], [aria-pressed="true"]');
    if (!selected) {
      bar.removeAttribute("data-selected");
      return;
    }

    function position() {
      bar.style.setProperty("--tab-x", selected.offsetLeft + "px");
      bar.style.setProperty("--tab-y", selected.offsetTop + "px");
      bar.style.setProperty("--tab-w", selected.offsetWidth + "px");
      bar.style.setProperty("--tab-h", selected.offsetHeight + "px");
      bar.toggleAttribute("data-selected", selected.offsetWidth > 0);
    }
    position();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", position);
      return () => window.removeEventListener("resize", position);
    }
    const observer = new ResizeObserver(position);
    observer.observe(bar);
    for (const item of bar.children) observer.observe(item);
    return () => observer.disconnect();
  }, [children]);

  return (
    <Tag ref={ref} className={`glass glass-bar ${className}`}
      role={navigation ? undefined : "group"} aria-label={label}>
      {children}
    </Tag>
  );
}
