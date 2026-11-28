import { useState } from "react";
import { motion } from "framer-motion";
import { Lock, User } from "lucide-react";

interface AdminLoginProps {
  onSuccess: (username: string) => void;
}

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Usuario o clave incorrectos.");
        return;
      }
      onSuccess(data.username);
    } catch {
      setError("No pudimos comprobar tu acceso. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#121213] px-4 py-10 text-[#F4F1EA]">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="clay-glass-card w-full max-w-md rounded-[2rem] p-6 sm:p-8"
      >
        <div className="mb-6 flex flex-col items-center text-center">
          <img
            src="/images/brand/crispys-logo.png"
            alt="Crispys"
            className="h-14 w-auto"
          />
          <h1 className="mt-4 font-display text-2xl font-bold text-[#F4F1EA]">
            Espacio del Dueño
          </h1>
          <p className="mt-1 text-xs text-[#C9C3B8] sm:text-sm">
            Entra para ver tus ventas, pedidos y ajustar el menú
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-user"
              className="mb-1.5 block text-xs font-semibold text-[#C9C3B8]"
            >
              Usuario
            </label>
            <div className="clay-glass-soft flex items-center gap-2.5 rounded-2xl px-3.5 py-3">
              <User className="h-4 w-4 text-[#E8A824]" />
              <input
                id="admin-user"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-transparent text-sm text-[#F4F1EA] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-pass"
              className="mb-1.5 block text-xs font-semibold text-[#C9C3B8]"
            >
              Clave
            </label>
            <div className="clay-glass-soft flex items-center gap-2.5 rounded-2xl px-3.5 py-3">
              <Lock className="h-4 w-4 text-[#E8A824]" />
              <input
                id="admin-pass"
                type="password"
                required
                placeholder="Escribe tu clave"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent text-sm text-[#F4F1EA] placeholder-[#C9C3B8]/40 focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-2xl bg-red-500/15 px-3.5 py-2.5 text-xs font-semibold text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="clay-btn-gold w-full cursor-pointer rounded-2xl py-3.5 font-display text-base font-bold disabled:opacity-50"
          >
            {loading ? "Comprobando..." : "Entrar"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
