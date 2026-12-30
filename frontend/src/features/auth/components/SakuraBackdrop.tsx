"use client";

const PETALS = [
  { left: "14%", delay: "0s", duration: "20s", size: 8 },
  { left: "26%", delay: "5s", duration: "24s", size: 7 },
  { left: "38%", delay: "11s", duration: "22s", size: 9 },
  { left: "51%", delay: "3s", duration: "25s", size: 7 },
  { left: "64%", delay: "13s", duration: "21s", size: 8 },
  { left: "78%", delay: "8s", duration: "23s", size: 7 },
];

function SakuraFlower({
  x,
  y,
  size = 1,
  rotate = 0,
  tone = "main",
}: {
  x: number;
  y: number;
  size?: number;
  rotate?: number;
  tone?: "main" | "soft" | "bright";
}) {
  const petalClass =
    tone === "bright"
      ? "fill-[#f2c8ca] dark:fill-[#d68892]"
      : tone === "soft"
        ? "fill-[#e7b5b8] dark:fill-[#a65c67]"
        : "fill-[#dca2a6] dark:fill-[#be6f7a]";

  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${size})`}>
      {[0, 72, 144, 216, 288].map((deg) => (
        <path
          key={deg}
          d="M0 0 C-6.5 -10, -8.5 -21, 0 -24.5 C8.5 -21, 6.5 -10, 0 0 Z"
          transform={`rotate(${deg})`}
          className={petalClass}
        />
      ))}
      <circle
        cx="0"
        cy="0"
        r="2.6"
        className="fill-[#b83b2a] dark:fill-[#f0a8a3]"
      />
    </g>
  );
}

function LeafSpray({
  x,
  y,
  rotate = 0,
  scale = 1,
}: {
  x: number;
  y: number;
  rotate?: number;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <path
        d="M0 0 C-14 -8, -28 -18, -36 -10 C-26 2, -12 5, 0 0 Z"
        className="fill-[#98a395] dark:fill-[#5d6c64]"
      />
      <path
        d="M4 2 C18 -2, 32 -12, 42 -2 C30 10, 14 10, 4 2 Z"
        className="fill-[#869284] dark:fill-[#4f5d56]"
      />
      <path
        d="M-2 3 C-8 16, -18 28, -8 34 C4 26, 6 14, -2 3 Z"
        className="fill-[#a7b1a4] dark:fill-[#68776e]"
      />
    </g>
  );
}

function BlossomCluster({
  x,
  y,
  scale = 1,
  rotate = 0,
}: {
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <LeafSpray x={-8} y={4} rotate={-22} scale={0.92} />
      <SakuraFlower x={-16} y={-8} size={0.82} rotate={18} tone="soft" />
      <SakuraFlower x={4} y={-14} size={1.08} rotate={-10} tone="bright" />
      <SakuraFlower x={24} y={-2} size={0.78} rotate={34} tone="main" />
      <SakuraFlower x={12} y={14} size={0.68} rotate={-28} tone="soft" />
    </g>
  );
}

export function SakuraBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMinYMax slice"
        className="h-full w-full"
        fill="none"
      >
        <defs>
          {/* Trunk gradients */}
          <linearGradient id="barkLight" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#968575" />
            <stop offset="45%" stopColor="#b7a795" />
            <stop offset="100%" stopColor="#d5c6b5" />
          </linearGradient>

          <linearGradient id="barkDark" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#171b25" />
            <stop offset="55%" stopColor="#30394a" />
            <stop offset="100%" stopColor="#485265" />
          </linearGradient>

          {/* Branch gradients */}
          <linearGradient id="branchLight" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#887866" />
            <stop offset="55%" stopColor="#b3a18e" />
            <stop offset="100%" stopColor="#d2c2b0" />
          </linearGradient>

          <linearGradient id="branchDark" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#171b25" />
            <stop offset="55%" stopColor="#30394a" />
            <stop offset="100%" stopColor="#485265" />
          </linearGradient>

          {/* Canopy atmosphere */}
          <radialGradient id="canopyMistLight" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ecd0d1" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#ecd0d1" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="canopyMistDark" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#58303b" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#58303b" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Atmospheric mist */}
        <g className="dark:hidden">
          <circle cx="330" cy="210" r="190" fill="url(#canopyMistLight)" />
          <circle cx="490" cy="150" r="150" fill="url(#canopyMistLight)" />
          <circle cx="380" cy="390" r="160" fill="url(#canopyMistLight)" />
        </g>

        <g className="hidden dark:block">
          <circle cx="330" cy="210" r="190" fill="url(#canopyMistDark)" />
          <circle cx="490" cy="150" r="150" fill="url(#canopyMistDark)" />
          <circle cx="380" cy="390" r="160" fill="url(#canopyMistDark)" />
        </g>

        <g className="animate-branch-sway">
          {/* =====================================
              BRANCH STRUCTURE
              All branches connect to the trunk.
          ====================================== */}

          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Main upper branches */}
            <g
              stroke="url(#branchLight)"
              className="dark:!stroke-[url(#branchDark)]"
            >
              {/* Uppermost curved branch */}
              <path
                d="M47 245 C70 165 118 91 188 38 C240 -2 296 -22 355 -34"
                strokeWidth="25"
              />

              {/* Upper horizontal branch */}
              <path
                d="M51 285 C120 211 194 166 282 139 C358 115 436 112 516 132"
                strokeWidth="19"
              />

              {/* Upper secondary branch */}
              <path
                d="M142 188 C177 120 221 75 274 42 C303 24 332 10 364 -1"
                strokeWidth="12"
              />

              {/* Upper branch reaching right */}
              <path
                d="M266 145 C323 99 377 72 430 63 C470 56 510 61 550 78"
                strokeWidth="10"
              />

              {/* Main middle branch */}
              <path
                d="M28 449 C91 373 159 324 245 295 C331 266 414 270 503 301"
                strokeWidth="23"
              />

              {/* Middle upper split */}
              <path
                d="M174 321 C210 265 255 226 310 204 C365 181 419 181 475 196"
                strokeWidth="12"
              />

              {/* Middle lower split */}
              <path
                d="M278 285 C335 250 393 241 451 254 C491 263 523 282 552 302"
                strokeWidth="9"
              />

              {/* Lower main branch */}
              <path
                d="M30 604 C104 530 185 490 276 488 C365 486 443 521 525 568"
                strokeWidth="23"
              />

              {/* Lower upper split */}
              <path
                d="M171 510 C207 454 252 416 307 399 C366 380 420 389 473 413"
                strokeWidth="12"
              />

              {/* Lower branch split */}
              <path
                d="M300 487 C351 452 409 444 466 460 C502 469 531 490 555 515"
                strokeWidth="9"
              />

              {/* Bottom branch */}
              <path
                d="M29 737 C111 674 195 651 285 662 C355 671 420 704 480 751"
                strokeWidth="17"
              />
            </g>

            {/* Fine upper twigs */}
            <g
              stroke="url(#branchLight)"
              className="dark:!stroke-[url(#branchDark)]"
              strokeWidth="6"
            >
              <path d="M274 139 C280 98 267 66 245 39" />
              <path d="M355 115 C377 82 390 51 385 20" />
              <path d="M430 63 C450 38 465 14 462 -14" />
              <path d="M516 132 C532 107 545 95 570 91" />
              <path d="M310 204 C324 166 319 139 302 113" />
              <path d="M475 196 C502 169 526 157 554 158" />
            </g>

            {/* Fine middle twigs */}
            <g
              stroke="url(#branchLight)"
              className="dark:!stroke-[url(#branchDark)]"
              strokeWidth="5"
            >
              <path d="M245 295 C244 260 228 233 206 213" />
              <path d="M310 204 C337 183 349 159 345 133" />
              <path d="M451 254 C475 229 500 219 529 220" />
              <path d="M503 301 C529 282 551 276 574 283" />
              <path d="M307 399 C317 365 310 338 290 318" />
              <path d="M473 413 C496 389 523 379 549 384" />
            </g>

            {/* Fine lower twigs */}
            <g
              stroke="url(#branchLight)"
              className="dark:!stroke-[url(#branchDark)]"
              strokeWidth="5"
            >
              <path d="M276 488 C283 454 273 429 253 409" />
              <path d="M466 460 C493 437 519 432 546 440" />
              <path d="M525 568 C547 545 565 536 588 541" />
              <path d="M285 662 C305 632 304 603 286 580" />
              <path d="M420 704 C443 677 467 664 494 664" />
              <path d="M480 751 C505 725 528 716 555 719" />
            </g>
          </g>

          {/* =====================================
              MAIN TRUNK
          ====================================== */}

          <path
            d="
              M-105 920
              C-85 817 -61 727 -43 645
              C-23 553 -35 474 -24 395
              C-15 316 -5 245 19 177
              C42 108 88 37 135 -25
              L177 -25
              C131 55 100 125 82 193
              C59 277 57 350 54 422
              C50 505 61 567 43 646
              C26 731 39 830 75 920
              Z
            "
            fill="url(#barkLight)"
            className="dark:!fill-[url(#barkDark)]"
          />

          {/* Root flare */}
          <path
            d="
              M-105 920
              C-100 850 -115 800 -150 758
              C-105 775 -70 812 -43 850
              C-28 792 -15 750 15 708
              C8 795 38 865 75 920 Z
            "
            fill="url(#barkLight)"
            className="dark:!fill-[url(#barkDark)]"
          />

          {/* =====================================
              BARK TEXTURE
          ====================================== */}

          <g
            fill="none"
            stroke="#897968"
            strokeOpacity="0.35"
            strokeLinecap="round"
            className="dark:!stroke-[#657187]"
          >
            <path d="M-55 875 C-30 760 -25 680 -10 610" strokeWidth="3" />
            <path d="M5 850 C-2 760 15 675 23 600" strokeWidth="2" />
            <path d="M-10 530 C5 445 -2 365 20 290" strokeWidth="2.5" />
            <path d="M25 250 C38 180 68 110 105 50" strokeWidth="3" />
            <path d="M48 435 C68 380 77 340 78 295" strokeWidth="1.8" />
            <path d="M-30 700 C-5 650 5 615 8 565" strokeWidth="1.5" />
          </g>

          {/* Bark highlights */}
          <g
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.18"
            strokeLinecap="round"
            className="dark:!stroke-[#a6b0c0]"
          >
            <path d="M-70 860 C-45 755 -30 670 -24 595" strokeWidth="5" />
            <path d="M30 555 C28 470 35 400 48 335" strokeWidth="3" />
            <path d="M68 240 C80 170 107 105 143 45" strokeWidth="4" />
          </g>

          {/* =====================================
              BLOSSOMS
              Positioned at actual twig tips and
              branch junctions.
          ====================================== */}

          {/* Uppermost branch */}
          <BlossomCluster x={355} y={-34} scale={0.95} rotate={-15} />
          <BlossomCluster x={385} y={20} scale={0.82} rotate={12} />

          {/* Upper horizontal branch */}
          <BlossomCluster x={516} y={132} scale={1.05} rotate={12} />
          <BlossomCluster x={570} y={91} scale={0.78} rotate={-10} />

          {/* Upper secondary branch */}
          <BlossomCluster x={364} y={-1} scale={0.82} rotate={-12} />
          <BlossomCluster x={462} y={-14} scale={0.9} rotate={14} />

          {/* Upper middle branch */}
          <BlossomCluster x={554} y={158} scale={0.85} rotate={15} />
          <BlossomCluster x={345} y={133} scale={0.85} rotate={-12} />

          {/* Middle main branch */}
          <BlossomCluster x={503} y={301} scale={1.05} rotate={-10} />
          <BlossomCluster x={574} y={283} scale={0.82} rotate={12} />

          {/* Middle upper split */}
          <BlossomCluster x={475} y={196} scale={0.92} rotate={15} />
          <BlossomCluster x={529} y={220} scale={0.78} rotate={-12} />

          {/* Middle lower split */}
          <BlossomCluster x={206} y={213} scale={0.78} rotate={-20} />

          {/* Lower main branch */}
          <BlossomCluster x={525} y={568} scale={1.05} rotate={12} />
          <BlossomCluster x={588} y={541} scale={0.8} rotate={-10} />

          {/* Lower upper split */}
          <BlossomCluster x={473} y={413} scale={0.9} rotate={-12} />
          <BlossomCluster x={549} y={384} scale={0.82} rotate={15} />

          {/* Lower branch split */}
          <BlossomCluster x={546} y={440} scale={0.82} rotate={-12} />

          {/* Bottom branch */}
          <BlossomCluster x={480} y={751} scale={0.9} rotate={15} />
          <BlossomCluster x={494} y={664} scale={0.82} rotate={-15} />

          {/* Blossoms near the trunk */}
          <BlossomCluster x={150} y={65} scale={0.78} rotate={-10} />
          <BlossomCluster x={90} y={300} scale={0.82} rotate={15} />
          <BlossomCluster x={120} y={500} scale={0.85} rotate={-12} />
          <BlossomCluster x={286} y={580} scale={0.78} rotate={15} />
        </g>
      </svg>

      {/* Floating petals */}
      {PETALS.map((petal, idx) => (
        <span
          key={idx}
          className="animate-petal absolute top-0"
          style={{
            left: petal.left,
            width: `${petal.size}px`,
            height: `${petal.size * 1.4}px`,
            backgroundColor: "var(--petal)",
            borderRadius: "80% 20% 80% 20%",
            animationDelay: petal.delay,
            animationDuration: petal.duration,
          }}
        />
      ))}
    </div>
  );
}
