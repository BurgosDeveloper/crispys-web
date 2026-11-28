import { MessageCircle } from "lucide-react";
import { formatEur } from "../utils/format";

interface FloatingWhatsAppBarProps {
  count: number;
  totalEur: number;
  storeOpen: boolean;
  onClick: () => void;
}

export function FloatingWhatsAppBar({
  count,
  totalEur,
  storeOpen,
  onClick,
}: FloatingWhatsAppBarProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-3 sm:px-6 sm:pb-4">
      <div className="pointer-events-auto mx-auto max-w-[420px]">
        <button
          type="button"
          disabled={!storeOpen}
          onClick={onClick}
          className="flex h-[48px] w-full cursor-pointer items-center justify-between rounded-[6px] border border-[#2E2E2E] bg-[#171717] px-3.5 text-white shadow-[0_8px_24px_rgba(0,0,0,0.22)] transition-colors hover:bg-[#242426] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <div className="flex items-center gap-2.5">
            <span className="tabular-nums flex h-6 min-w-6 items-center justify-center rounded-[4px] bg-[#E8A824] px-1.5 text-xs font-extrabold text-[#171717]">
              {count}
            </span>
            <span className="flex items-center gap-1.5 text-[13.5px] font-bold tracking-tight whitespace-nowrap sm:text-sm">
              <MessageCircle className="h-4 w-4 text-[#25AF63]" />
              Enviar pedido a WhatsApp
            </span>
          </div>

          <span className="tabular-nums text-[13.5px] font-extrabold text-[#E8A824] sm:text-sm">
            {formatEur(totalEur)}
          </span>
        </button>
      </div>
    </div>
  );
}
