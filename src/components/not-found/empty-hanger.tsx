/** An empty hanger on a bronze wardrobe rail, with a linen 404 tag. It sways like the footer's tags. */
export function EmptyHanger() {
  return (
    <div aria-hidden="true" className="relative flex justify-center pt-3">
      <div className="absolute inset-x-0 top-5 h-2 bg-linear-to-b from-accent-300 via-accent-600 to-primary-900 shadow-[0_10px_18px_-6px_rgb(48_37_28/0.45)]" />
      <div
        className="rail-tag relative w-72 sm:w-96"
        style={{ "--swing-time": "3.2s", "--swing-delay": "-1.6s" } as React.CSSProperties}
      >
        <svg viewBox="0 0 384 170" fill="none" className="block w-full drop-shadow-[0_14px_14px_rgb(48_37_28/0.18)]">
          {/* Hook, over the rail */}
          <path
            d="M178 14a14 14 0 1 1 22 11.5c-6 4-8 8-8 14V62"
            className="stroke-primary-800"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {/* Shoulders and bar */}
          <path
            d="M192 62 30 138c-9 5-6 17 5 17h314c11 0 14-12 5-17L192 62Z"
            className="stroke-accent-600"
            strokeWidth="11"
            strokeLinejoin="round"
          />
          <path d="M192 60 32 135" className="stroke-accent-300" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <div className="absolute left-1/2 top-[90%] flex -translate-x-1/2 flex-col items-center">
          <span className="h-9 w-px bg-primary-800" />
          <span className="-mt-3 block drop-shadow-[0_12px_14px_rgb(48_37_28/0.25)]">
            <span className="swing-tag relative block w-36 bg-linear-to-b from-primary-100 to-sand pb-5 pt-9 text-center">
              <span className="linen-texture absolute inset-0" />
              <span className="absolute left-1/2 top-3 size-3 -translate-x-1/2 rounded-full border-2 border-accent-500 bg-cream" />
              <span className="relative text-4xl font-light tracking-[-0.04em] text-typography">404</span>
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
