interface DrinkArtProps {
  kind: string;
  className?: string;
}

export function DrinkArt({ kind, className = "" }: DrinkArtProps) {
  const info: Record<string, { label: string }> = {
    "bottle-350": { label: "350 ml" },
    nestea: { label: "Nestea" },
    beer: { label: "Cerveza" },
    "bottle-2l": { label: "2 Litros" },
    water: { label: "Agua" },
    slush: { label: "Granizado" },
    can: { label: "Lata" },
    "burger-new": { label: "Foto pronto" },
    "extra-bacon": { label: "Tocineta" },
    "extra-protein": { label: "Proteína" },
  };

  const label = info[kind]?.label ?? "Crispys";

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden bg-[#FAFAFA] p-3 ${className}`}
    >
      <svg
        viewBox="0 0 80 80"
        className="h-14 w-14"
        fill="none"
        aria-hidden="true"
      >
        {kind === "burger-new" ? (
          <>
            <path
              d="M18 35C18 23 28 18 40 18C52 18 62 23 62 35H18Z"
              fill="#E8A824"
              fillOpacity="0.22"
              stroke="#2E2E2E"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M15 41H65"
              stroke="#1E9B56"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <rect
              x="16"
              y="46"
              width="48"
              height="8"
              rx="3"
              fill="#2E2E2E"
            />
            <path
              d="M18 58H62C62 63 58 66 53 66H27C22 66 18 63 18 58Z"
              fill="#FFFFFF"
              stroke="#2E2E2E"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          </>
        ) : kind === "extra-bacon" ? (
          <>
            <path
              d="M16 30C22 25 28 35 34 30C40 25 46 35 52 30C58 25 62 31 64 30"
              stroke="#2E2E2E"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d="M16 42C22 37 28 47 34 42C40 37 46 47 52 42C58 37 62 43 64 42"
              stroke="#E8A824"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <path
              d="M16 54C22 49 28 59 34 54C40 49 46 59 52 54C58 49 62 55 64 54"
              stroke="#2E2E2E"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </>
        ) : kind === "extra-protein" ? (
          <>
            <rect
              x="16"
              y="26"
              width="48"
              height="28"
              rx="10"
              fill="#E8A824"
              fillOpacity="0.22"
              stroke="#2E2E2E"
              strokeWidth="2.2"
            />
            <path d="M26 36L34 44" stroke="#2E2E2E" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M38 36L46 44" stroke="#2E2E2E" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M50 36L56 42" stroke="#2E2E2E" strokeWidth="2.2" strokeLinecap="round" />
          </>
        ) : kind === "can" ? (
          <>
            <rect
              x="24"
              y="16"
              width="32"
              height="48"
              rx="4"
              fill="#FFFFFF"
              stroke="#2E2E2E"
              strokeWidth="2.2"
            />
            <rect x="28" y="29" width="24" height="20" rx="2" fill="#E8A824" fillOpacity="0.22" />
            <path d="M33 21H47" stroke="#2E2E2E" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="40" cy="39" r="5" fill="#E8A824" />
          </>
        ) : kind === "slush" ? (
          <>
            <path
              d="M25 32H55L50 65H30L25 32Z"
              fill="#FFFFFF"
              stroke="#2E2E2E"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M25 32C25 23 55 23 55 32"
              fill="#E8A824"
              fillOpacity="0.25"
              stroke="#2E2E2E"
              strokeWidth="2.2"
            />
            <path d="M44 13L39 36" stroke="#E8A824" strokeWidth="2.6" strokeLinecap="round" />
          </>
        ) : kind === "beer" ? (
          <>
            <rect
              x="24"
              y="26"
              width="28"
              height="38"
              rx="3"
              fill="#E8A824"
              fillOpacity="0.22"
              stroke="#2E2E2E"
              strokeWidth="2.2"
            />
            <path
              d="M52 33H58C60.5 33 62 35 62 38V48C62 51 60.5 53 58 53H52"
              stroke="#2E2E2E"
              strokeWidth="2.2"
            />
            <path
              d="M24 28C24 20 31 16 38 18C44 15 53 19 52 28Z"
              fill="#FFFFFF"
              stroke="#2E2E2E"
              strokeWidth="2"
            />
          </>
        ) : (
          <>
            <rect x="33" y="11" width="14" height="7" rx="1.5" fill="#E8A824" />
            <path
              d="M34 18H46L51 30V63C51 66 48.5 68 45 68H35C31.5 68 29 66 29 63V30L34 18Z"
              fill="#FFFFFF"
              stroke="#2E2E2E"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <rect x="31" y="37" width="18" height="16" rx="2" fill="#E8A824" fillOpacity="0.22" />
            <circle cx="40" cy="45" r="4" fill="#E8A824" />
          </>
        )}
      </svg>
      <span className="mt-1 text-[11px] font-semibold tracking-wide text-[#6B6B6B]">
        {label}
      </span>
    </div>
  );
}
