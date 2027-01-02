import React from "react";

export default function Spinner() {
  return <div role="status" className="notice glass">
    <span aria-hidden="true" className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--line)] border-t-[var(--accent)]" />
    Loading stories…
  </div>;
}
