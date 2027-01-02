import React from "react";

// A two-ink mountain print. Seeded spacing keeps the treeline fixed on re-render.
function pineLine(count, x, width, baseline, height) {
  return Array.from({ length: count }, (_, i) => {
    const t = i / count;
    const size = (0.32 + Math.sin(i * 72.31) ** 2 * .68) * height(t);
    return <use key={i} href="#pine"
      transform={`translate(${x + width * t} ${baseline(t)}) scale(${size / 100})`} />;
  });
}

const near = pineLine(120, -10, 1500, t => 580 - 180 * Math.abs(t - .55),
  t => 12 + 185 * Math.pow(Math.abs(t - .5) * 2, 3));
const far = pineLine(180, 880, 620, t => 390 - t * 105 + 12 * Math.sin(t * 8),
  t => 6 + 58 * t);
const reflections = Array.from({ length: 72 }, (_, i) => (
  <path key={i} d={`M${1050 + Math.sin(i * 13) * (18 + i * 2)} ${390 + i * 2.6}h${10 + (i * 37) % 85}`}
    stroke="var(--moon)" strokeWidth={1 + (i % 3) / 2} opacity={0.34 - i / 250} />
));

export default function Landscape() {
  return (
    <div aria-hidden="true" className="landscape">
      <svg width="100%" height="100%" viewBox="0 0 1440 880" preserveAspectRatio="none">
        <defs>
          <linearGradient id="shade">
            <stop stopColor="var(--zenith)" />
            <stop offset=".75" stopColor="var(--zenith)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="lake" x2="0" y2="1">
            <stop stopColor="var(--ridge)" />
            <stop offset="1" stopColor="var(--canvas)" />
          </linearGradient>
          <path id="pine" d="M0 -100l-5 21 3 -2 -8 18 5 -2 -10 19 7 -2 -11 19 9 -3 -12 19 19 -4 1 17h4l1 -17 18 5 -10 -18 7 2 -10 -20 6 2 -9 -19 5 2 -8 -18 3 1Z"/>
          <path id="bird" d="M-16 -4Q-6 -5 0 0Q6 -8 17 -9Q6 -5 1 4Q-5 -2 -16 -4" />
        </defs>
        <g fill="var(--forest)">
          <use href="#bird" transform="translate(910 169) rotate(-8) scale(.84)" />
          <use href="#bird" transform="translate(952 148) rotate(12) scale(.58)" />
          <use href="#bird" transform="translate(968 177) rotate(4) scale(.42)" />
        </g>
        <path fill="var(--ridge)" opacity=".5" d="M0 210L192 281 270 268 420 307 553 290 659 318 807 242 856 249 914 210 996 249 1021 245 1081 270 1184 216 1215 223 1324 148 1342 161 1381 131 1440 162V420H0Z"/>
        <path fill="var(--ridge)" d="M0 195L98 262 128 249 214 293 245 288 365 344 607 355 773 285 797 295 850 260 918 269 944 289 1001 308 1088 302 1190 262 1220 268 1370 200 1440 202V414H0Z"/>
        <path fill="var(--hills)" d="M0 226Q130 262 230 335T653 365L812 342 918 315 1070 350 1175 325 1310 267 1440 231V409H0Z"/>
        <path fill="url(#shade)" d="M0 0H1440V390H0Z"/>
        <path fill="url(#lake)" d="M0 385H1440V632H0Z"/>
        {reflections}
        <g fill="var(--forest)">
          {far}
          <path d="M882 390L1030 375 1160 335 1250 312 1350 319 1440 265V396Z"/>
          <path d="M0 292Q120 376 326 385L830 402 0 420Z"/>
        </g>
        <g fill="var(--canvas)">
          {near}
          <path d="M0 465L300 508 606 527 803 559 1000 535 1260 498 1440 469V880H0Z"/>
        </g>
      </svg>
    </div>
  );
}
