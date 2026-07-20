// Mantine-inspired dark primitives shared by the nexdev_hud settings panel.
// Strictly black and white: Mantine's dark gray scale with white as the
// only accent.
//   #1a1b1e body · #141517 dark.8 · #25262b dark.6 (surfaces/inputs)
//   #2c2e33 dark.5 (dividers/hover) · #373a40 dark.4 (borders)
//   #c1c2c5 text · #909296 dimmed · #ffffff accent

export function Icon({ name, className = 'w-4 h-4', strokeWidth = 2, style }) {
  const paths = {
    close: <path d="M18 6 6 18M6 6l12 12" />,
    check: <path d="M20 6 9 17l-5-5" />,
    move: (
      <path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20" />
    ),
    reset: (
      <>
        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
        <path d="M3 3v5h5" />
      </>
    ),
    sliders: (
      <>
        <path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3" />
        <path d="M14 2v4M8 10v4M16 18v4" />
      </>
    ),
    sparkle: (
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z" />
    ),
    palette: (
      <>
        <path d="M12 22a10 10 0 1 1 10-10c0 2.2-1.8 3-3.5 3H16a2 2 0 0 0-1.4 3.4c.4.4.6.9.6 1.4a2.2 2.2 0 0 1-3.2 2.2z" />
        <circle cx="7.5" cy="11.5" r="1" />
        <circle cx="11" cy="7.5" r="1" />
        <circle cx="16" cy="8.5" r="1" />
      </>
    ),
    heart: (
      <path d="M19.5 12.6 12 20l-7.5-7.4A5 5 0 1 1 12 6.3a5 5 0 1 1 7.5 6.3z" />
    ),
    shield: <path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10z" />,
    food: (
      <>
        <path d="M17 2v20M17 7c2 0 3.5-1.6 3.5-3.5V2" />
        <path d="M13.5 2v3.5A3.5 3.5 0 0 1 10 9v13" />
        <path d="M10 2v4M7 2v4" />
      </>
    ),
    droplet: <path d="M12 2.7 6.7 8a7.5 7.5 0 1 0 10.6 0L12 2.7z" />,
    brain: (
      <>
        <path d="M9.5 2A2.5 2.5 0 0 0 7 4.5v.55a3 3 0 0 0-2.4 4.53A3 3 0 0 0 4 15a3 3 0 0 0 3 4.5v.05A2.5 2.5 0 0 0 12 19V4.5A2.5 2.5 0 0 0 9.5 2z" />
        <path d="M14.5 2A2.5 2.5 0 0 1 17 4.5v.55a3 3 0 0 1 2.4 4.53A3 3 0 0 1 20 15a3 3 0 0 1-3 4.5v.05A2.5 2.5 0 0 1 12 19" />
      </>
    ),
    bubbles: (
      <>
        <circle cx="9" cy="13" r="5.5" />
        <circle cx="17.5" cy="6.5" r="2.5" />
        <circle cx="18.5" cy="15.5" r="1.5" />
      </>
    ),
    bolt: <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z" />,
    mic: (
      <>
        <rect x="9" y="2" width="6" height="12" rx="3" />
        <path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4" />
      </>
    ),
    engine: (
      <>
        <path d="M5 9h3l2-2h4v2h2l2 3h3v6h-3l-2 2h-8l-2-2H5l-1-2v-5l1-2z" />
        <path d="M9 4h6M12 4v3" />
      </>
    ),
    fuel: (
      <>
        <path d="M4 22V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v17" />
        <path d="M2 22h14M14 10h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V9l-3-3" />
        <path d="M6.5 6.5h5v4h-5z" />
      </>
    ),
    belt: (
      <>
        <circle cx="7" cy="5" r="2.5" />
        <path d="M7 8.5c-2 3-3 6-3.5 9.5M7 8.5c4 2.5 8 6 12 11" />
        <path d="M13 13.5 5.5 21" />
      </>
    ),
    anchor: (
      <>
        <circle cx="12" cy="5" r="2.5" />
        <path d="M12 7.5V22M12 22c-4.5 0-8-3-9-7l3 1M12 22c4.5 0 8-3 9-7l-3 1M8 11h8" />
      </>
    ),
    waves: (
      <path d="M2 7c1.7 1.3 3.3 1.3 5 0s3.3-1.3 5 0 3.3 1.3 5 0 3.3-1.3 5 0M2 12.5c1.7 1.3 3.3 1.3 5 0s3.3-1.3 5 0 3.3 1.3 5 0 3.3-1.3 5 0M2 18c1.7 1.3 3.3 1.3 5 0s3.3-1.3 5 0 3.3 1.3 5 0 3.3-1.3 5 0" />
    ),
    heli: (
      <>
        <path d="M3 4h18M12 4v4" />
        <path d="M6 12a6 4.5 0 0 1 12 0v1a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4v-1z" />
        <path d="M12 17v3M7 20h10" />
      </>
    ),
    plane: (
      <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
    ),
    altitude: (
      <>
        <path d="m12 3 4 5h-3v5h-2V8H8l4-5z" />
        <path d="M3 21c1.7-1.3 3.3-1.3 5 0s3.3 1.3 5 0 3.3-1.3 5 0 2.3.7 3 0" />
      </>
    ),
    compass: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m15.5 8.5-2 5-5 2 2-5 5-2z" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    pin: (
      <>
        <path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    crosshair: (
      <>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
      </>
    ),
    car: (
      <>
        <path d="M4 15V12l2-5a2 2 0 0 1 1.9-1.3h8.2A2 2 0 0 1 18 7l2 5v3" />
        <path d="M3 15h18v3h-2.5M3 18h2.5" />
        <circle cx="7.5" cy="18" r="1.8" />
        <circle cx="16.5" cy="18" r="1.8" />
      </>
    ),
    gauge: (
      <>
        <path d="M12 21a9 9 0 1 1 9-9" />
        <path d="m12 12 5-3M20 16l1.5 1" />
      </>
    ),
  }
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
    >
      {paths[name] ?? null}
    </svg>
  )
}

/** Mantine filled button (white). */
export function PrimaryButton({ children, onClick, small, disabled, className = '' }) {
  return (
    <div
      onClick={disabled ? undefined : onClick}
      className={`${small ? 'h-8 px-3.5 text-[13px]' : 'h-9 px-[18px] text-[14px]'} inline-flex items-center justify-center gap-2 bg-white text-black rounded-[8px] font-semibold cursor-pointer whitespace-nowrap hover:bg-white/[0.85] transition-colors ${
        disabled ? 'opacity-40 pointer-events-none' : ''
      } ${className}`}
    >
      {children}
    </div>
  )
}

/** Mantine default variant (dark surface + border); muted = subtle variant. */
export function OutlineButton({ children, onClick, muted, small, disabled, className = '' }) {
  return (
    <div
      onClick={disabled ? undefined : onClick}
      className={`${small ? 'h-8 px-3.5 text-[13px]' : 'h-9 px-[18px] text-[14px]'} inline-flex items-center justify-center gap-2 rounded-[8px] font-medium cursor-pointer whitespace-nowrap transition-colors ${
        muted
          ? 'text-[#909296] hover:bg-[#25262b] hover:text-[#c1c2c5]'
          : 'bg-[#25262b] border border-[#373a40] text-[#c1c2c5] hover:bg-[#2c2e33] hover:text-white'
      } ${disabled ? 'opacity-40 pointer-events-none' : ''} ${className}`}
    >
      {children}
    </div>
  )
}

/** Paper: bordered dark surface holding a group of rows. */
export function Card({ children, className = '' }) {
  return (
    <div className={`rounded-[8px] border border-[#373a40] bg-[#25262b] px-4 ${className}`}>
      <div className="divide-y divide-[#2c2e33]">{children}</div>
    </div>
  )
}

/** Label + description on the left, control on the right. */
export function Row({ label, hint, children }) {
  return (
    <div className="min-h-[54px] flex items-center justify-between gap-4 py-2.5">
      <div className="flex flex-col min-w-0">
        <span className="text-[14px] font-medium text-[#c1c2c5] leading-snug">{label}</span>
        {hint ? <span className="text-[12px] text-[#909296] leading-snug mt-0.5">{hint}</span> : null}
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">{children}</div>
    </div>
  )
}

/** SegmentedControl: raised indicator slides between options. */
export function Segmented({ value, onChange, options }) {
  const idx = Math.max(0, options.findIndex((o) => o.value === value))
  return (
    <div className="relative flex h-10 rounded-[8px] bg-[#141517] p-[4px]">
      <div
        className="absolute top-[4px] bottom-[4px] left-[4px] rounded-[6px] bg-[#373a40] shadow-[0_1px_3px_rgba(0,0,0,0.35)] transition-transform duration-200 ease-out"
        style={{
          width: `calc((100% - 8px) / ${options.length})`,
          transform: `translateX(${idx * 100}%)`,
        }}
      />
      {options.map((o) => (
        <div
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`relative flex-1 flex items-center justify-center px-3 text-[14px] cursor-pointer whitespace-nowrap transition-colors ${
            value === o.value ? 'text-white font-medium' : 'text-[#909296] font-medium hover:text-[#c1c2c5]'
          }`}
        >
          {o.label}
        </div>
      ))}
    </div>
  )
}

/** Compact segmented control that fits inside a Row. */
export function SegmentedSmall({ value, onChange, options }) {
  const idx = Math.max(0, options.findIndex((o) => o.value === value))
  return (
    <div className="relative flex h-9 rounded-[8px] bg-[#141517] p-[3px]">
      <div
        className="absolute top-[3px] bottom-[3px] left-[3px] rounded-[6px] bg-[#373a40] shadow-[0_1px_3px_rgba(0,0,0,0.35)] transition-transform duration-200 ease-out"
        style={{
          width: `calc((100% - 6px) / ${options.length})`,
          transform: `translateX(${idx * 100}%)`,
        }}
      />
      {options.map((o) => (
        <div
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`relative flex-1 flex items-center justify-center px-3 text-[13px] cursor-pointer whitespace-nowrap transition-colors ${
            value === o.value ? 'text-white font-medium' : 'text-[#909296] font-medium hover:text-[#c1c2c5]'
          }`}
        >
          {o.label}
        </div>
      ))}
    </div>
  )
}

/** Switch: white filled when on. */
export function Toggle({ checked, onChange }) {
  return (
    <div
      onClick={() => onChange(!checked)}
      className={`relative w-[42px] h-[24px] rounded-full cursor-pointer transition-colors ${
        checked ? 'bg-white' : 'bg-[#25262b] border border-[#373a40]'
      }`}
    >
      <span
        className={`absolute top-1/2 -translate-y-1/2 h-[18px] w-[18px] rounded-full transition-all shadow-[0_1px_3px_rgba(0,0,0,0.4)] ${
          checked ? 'left-[21px] bg-black' : 'left-[3px] bg-white/70'
        }`}
      />
    </div>
  )
}

/** Slider: white filled bar, white thumb (thumb styled in CSS). */
export function Slider({ value, min, max, step, onChange, format, onDragStart }) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100))
  return (
    <div className="flex items-center gap-3">
      <div className="relative w-[200px] h-4 flex items-center">
        <div className="absolute inset-x-0 h-[6px] rounded-full bg-[#373a40]" />
        <div className="absolute left-0 h-[6px] rounded-full bg-white/[0.85]" style={{ width: `${pct}%` }} />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          onMouseDown={onDragStart}
          className="nex-range absolute inset-0 w-full h-full"
        />
      </div>
      <span className="w-[52px] text-right text-[13px] font-medium text-[#c1c2c5] tabular-nums">
        {format ? format(value) : value}
      </span>
    </div>
  )
}

export function ColorField({ value, onChange }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="h-9 w-12 rounded-[8px] border border-[#373a40] bg-[#25262b] p-[5px]">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="nex-color w-full h-full"
        />
      </div>
      <span className="w-[62px] text-[13px] font-medium text-[#909296] tabular-nums">{value}</span>
    </div>
  )
}
