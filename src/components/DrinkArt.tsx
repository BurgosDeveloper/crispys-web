interface DrinkArtProps {
  kind: string;
  className?: string;
}

export function DrinkArt({ kind, className = "" }: DrinkArtProps) {
  const palette: Record<string, { accent: string; label: string; sub: string }> = {
    "bottle-350": { accent: "#E8A824", label: "350 ml", sub: "Bien fría" },
    nestea: { accent: "#D9822B", label: "Nestea", sub: "Té frío" },
    beer: { accent: "#E2A01F", label: "Cerveza", sub: "Helada" },
    "bottle-2l": { accent: "#E8A824", label: "2 Litros", sub: "Para todos" },
    water: { accent: "#6FB7D6", label: "Agua", sub: "Pura y fría" },
    slush: { accent: "#D87A4A", label: "Granizado", sub: "Súper frío" },
    can: { accent: "#E8A824", label: "Lata", sub: "355 ml" },
  };

  const info = palette[kind] ?? { accent: "#E8A824", label: "Bebida", sub: "Fría" };

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#232329] via-[#18181d] to-[#121215] p-3 ${className}`}
    >
      <div
        className="pointer-events-none absolute -top-6 h-28 w-28 rounded-full opacity-35"
        style={{
          background: `radial-gradient(circle, ${info.accent} 0%, transparent 70%)`,
        }}
      />
      <svg
        viewBox="0 0 80 80"
        className="relative z-10 h-16 w-16"
        fill="none"
        aria-hidden="true"
      >
        {kind === "can" ? (
          <>
            <rect x="23" y="16" width="34" height="50" rx="8" fill="#2A2A32" stroke={info.accent} strokeWidth="2.5" />
            <rect x="27" y="29" width="26" height="22" rx="4" fill={info.accent} fillOpacity="0.22" />
            <path d="M33 21H47" stroke="#F4F1EA" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="40" cy="40" r="6" fill={info.accent} />
          </>
        ) : kind === "slush" ? (
          <>
            <path d="M25 32H55L50 66H30L25 32Z" fill="#2A2A32" stroke={info.accent} strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M24 32C24 23 56 23 56 32" fill={info.accent} fillOpacity="0.28" stroke={info.accent} strokeWidth="2.5" />
            <path d="M43 13L39 36" stroke="#F4F1EA" strokeWidth="3" strokeLinecap="round" />
          </>
        ) : kind === "beer" ? (
          <>
            <rect x="24" y="26" width="28" height="38" rx="6" fill={info.accent} fillOpacity="0.28" stroke={info.accent} strokeWidth="2.5" />
            <path d="M52 33H58C60.5 33 62 35 62 38V48C62 51 60.5 53 58 53H52" stroke={info.accent} strokeWidth="2.5" />
            <path d="M24 28C24 20 31 16 38 18C44 15 53 19 52 28Z" fill="#F4F1EA" />
          </>
        ) : (
          <>
            <rect x="33" y="11" width="14" height="7" rx="2.5" fill={info.accent} />
            <path
              d="M34 18H46L51 30V63C51 66 48.5 68 45 68H35C31.5 68 29 66 29 63V30L34 18Z"
              fill="#26262E"
              stroke={info.accent}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <rect x="31" y="37" width="18" height="16" rx="3" fill={info.accent} fillOpacity="0.24" />
            <circle cx="40" cy="45" r="4.5" fill={info.accent} />
          </>
        )}
      </svg>
      <span className="relative z-10 mt-1 text-xs font-semibold tracking-wide text-[#F4F1EA]">
        {info.label}
      </span>
      <span className="relative z-10 text-[10px] text-[#C9C3B8]">{info.sub}</span>
    </div>
  );
}
