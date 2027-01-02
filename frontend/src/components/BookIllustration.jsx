import React from "react";

// The orbital strokes echo the wordmark. Each fan of pages meets at the spine.
export default function BookIllustration() {
  return (
    <svg className="book-illustration" aria-hidden="true" viewBox="0 0 224 136"
      fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <g transform="translate(112 49) rotate(-34)">
        <circle r="32" fill="currentColor" fillOpacity=".045" />
        <ellipse rx="15" ry="32" opacity=".7" />
        <ellipse rx="32" ry="10" opacity=".7" />
        <path d="M-31 -9C-62 -6 -60 9 0 10C60 10 62 -6 31 -9" />
        <circle cx="43" cy="6" r="3" fill="currentColor" stroke="none" />
      </g>
      {[1, -1].map(side => (
        <g key={side} transform={`translate(112 0) scale(${side} 1)`}>
          <path d="M0 120Q34 102 97 108L81 67Q39 61 0 103Z" fill="currentColor" fillOpacity=".06" />
          <path d="M0 116Q34 94 91 100L76 59Q40 56 0 103" />
          <path d="M0 112Q33 85 84 91L70 50Q33 54 0 103" opacity=".72" />
          <path d="M0 108Q26 78 75 80L63 42Q35 52 0 103" />
        </g>
      ))}
    </svg>
  );
}
