import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function SplashIntro() {
  const [visible, setVisible] = useState(() => {
    try {
      return !sessionStorage.getItem("crispys_intro_seen");
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible) return;
    try {
      sessionStorage.setItem("crispys_intro_seen", "1");
    } catch {
      // ignorar
    }
    const timer = setTimeout(() => setVisible(false), 950);
    return () => clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.35, ease: "easeOut" } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#121213]"
        >
          <motion.div
            initial={{ scale: 0.72, opacity: 0 }}
            animate={{ scale: [0.72, 1.06, 1], opacity: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-col items-center"
          >
            <motion.div
              initial={{ scale: 0.6, opacity: 0.6 }}
              animate={{ scale: 1.45, opacity: 0 }}
              transition={{ duration: 0.85, ease: "easeOut" }}
              className="absolute inset-0 rounded-full border-2 border-[#E8A824]/50"
            />
            <img
              src="/images/brand/crispys-logo.png"
              alt="Crispys"
              className="h-24 w-auto drop-shadow-[0_14px_30px_rgba(232,168,36,0.3)] sm:h-28"
            />
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.35 }}
              className="mt-3 text-sm font-medium tracking-wide text-[#C9C3B8]"
            >
              Crujientes de verdad
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
