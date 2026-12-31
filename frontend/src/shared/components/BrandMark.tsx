"use client";

export function BrandMark({
  compact = false,
  iconOnly = false,
}: {
  compact?: boolean;
  iconOnly?: boolean;
}) {
  return (
    <div
      className={`inline-flex items-center select-none ${
        compact ? "gap-2.5" : "gap-3.5"
      }`}
    >
      {/* Japanese vermilion seal */}
      <span
        aria-hidden="true"
        className={`
          relative inline-flex shrink-0 items-center justify-center
          bg-[#b83b35] text-[#fff8ed]
          font-brush leading-none
          ${compact || iconOnly ? "h-8 w-8 text-[17px]" : "h-10 w-10 text-[21px]"}
        `}
      >
        紅{/* Subtle inner seal detail */}
        <span className="absolute inset-[3px] border border-[#fff8ed]/30" />
      </span>

      {/* Wordmark (hidden when sidebar is collapsed) */}
      {!iconOnly && (
        <div className="flex flex-col justify-center">
          <span
            className={`
              font-editorial font-semibold uppercase
              leading-none text-foreground
              ${
                compact
                  ? "text-[13px] tracking-[0.22em]"
                  : "text-[16px] tracking-[0.28em]"
              }
            `}
          >
            REDTEAM
          </span>

          <span
            className={`
              mt-1 font-sans font-medium
              tracking-[0.24em] text-muted-foreground
              ${compact ? "text-[8px]" : "text-[9px]"}
            `}
          >
            - PLATFORM -
          </span>
        </div>
      )}
    </div>
  );
}
