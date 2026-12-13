import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LoaderCircle, Ticket } from "lucide-react";
import { AlertBanner } from "../components/AlertBanner";
import { useAuth } from "../context/AuthContext";
import { extractErrorMessage } from "../services/api";

const INPUT_CLASS =
  "mt-1.5 w-full rounded-xl border border-white/10 bg-[#151520] px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const registeredEmail = location.state?.registeredEmail || "";
  const successNotice = location.state?.notice || "";

  const [email, setEmail] = useState(registeredEmail);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const from = location.state?.from?.pathname || "/";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, "Unable to sign in."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[calc(100vh-7rem)] max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-[2rem] border border-white/[0.08] bg-[#10101a] shadow-[0_30px_100px_rgba(0,0,0,0.3)] lg:grid-cols-[1.05fr_0.95fr]">
        <aside
          className="relative hidden min-h-[620px] flex-col justify-between overflow-hidden bg-cover bg-center p-10 lg:flex"
          style={{
            backgroundImage:
              "linear-gradient(180deg,rgba(8,8,15,.16),rgba(8,8,15,.93)),url('https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1400&q=85')",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-violet-900/35 via-transparent to-fuchsia-900/30" />
          <div className="relative flex items-center gap-2 text-sm font-bold text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
              <Ticket className="h-4 w-4" />
            </span>
            STAGEPASS
          </div>
          <div className="relative max-w-md">
            <span className="rounded-full border border-white/25 bg-black/20 px-3 py-1.5 text-xs font-semibold tracking-wide text-white backdrop-blur">
              DISCOVER · BOOK · EXPERIENCE
            </span>
            <h2 className="mt-5 text-4xl font-extrabold leading-tight text-white">
              Good nights out start with a great plan.
            </h2>
            <p className="mt-3 text-sm leading-6 text-white/75">
              Find a new favorite, rally your people, and make a night of it.
            </p>
          </div>
        </aside>

        <section className="flex items-center px-6 py-10 sm:px-10 lg:px-12">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-[0_8px_24px_rgba(139,92,246,0.25)] lg:hidden">
              <Ticket className="h-5 w-5" />
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-300">
              Your next night awaits
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
              Welcome back
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Sign in to discover events and keep your plans in one place.
            </p>

            <div className="mt-5 space-y-3">
              {successNotice && (
                <AlertBanner type="success" message={successNotice} />
              )}
              <AlertBanner
                type="error"
                message={error}
                onDismiss={() => setError("")}
              />
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-sm font-medium text-slate-200"
                >
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-sm font-medium text-slate-200"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${INPUT_CLASS} pr-12`}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide" : "Show"}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-white/5 hover:text-white"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-3 text-sm font-bold text-white shadow-[0_8px_24px_rgba(139,92,246,0.22)] transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
              >
                {busy && <LoaderCircle className="h-4 w-4 animate-spin" />}
                {busy ? "Signing in..." : "Sign in"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-400">
              New to StagePass?{" "}
              <Link
                to="/register"
                className="font-semibold text-violet-300 transition hover:text-white"
              >
                Create an account
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
