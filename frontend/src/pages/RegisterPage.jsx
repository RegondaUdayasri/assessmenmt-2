import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LoaderCircle, UserRoundPlus } from "lucide-react";
import { AlertBanner } from "../components/AlertBanner";
import { useAuth } from "../context/AuthContext";
import { extractErrorMessage } from "../services/api";

const INPUT_CLASS =
  "mt-1.5 w-full rounded-xl border border-white/10 bg-[#151520] px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setBusy(true);
    try {
      await register(fullName.trim(), email.trim(), password);
      navigate("/login", {
        state: {
          registeredEmail: email.trim(),
          notice: "Account created successfully! Please sign in.",
        },
      });
    } catch (err) {
      setError(extractErrorMessage(err, "Could not create account."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[calc(100vh-7rem)] max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-[2rem] border border-white/[0.08] bg-[#10101a] shadow-[0_30px_100px_rgba(0,0,0,0.3)] lg:grid-cols-[0.95fr_1.05fr]">
        <section className="flex items-center px-6 py-10 sm:px-10 lg:px-12">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-[0_8px_24px_rgba(139,92,246,0.25)] lg:hidden">
              <UserRoundPlus className="h-5 w-5" />
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-300">
              Make room for a good time
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white">
              Create your account
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Find your people, find your plans, and save your seat.
            </p>

            <AlertBanner
              type="error"
              message={error}
              onDismiss={() => setError("")}
            />

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="register-name"
                  className="block text-sm font-medium text-slate-200"
                >
                  Full name
                </label>
                <input
                  id="register-name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Your name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor="register-email"
                  className="block text-sm font-medium text-slate-200"
                >
                  Email address
                </label>
                <input
                  id="register-email"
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
                  htmlFor="register-password"
                  className="block text-sm font-medium text-slate-200"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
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
                {busy ? "Creating account..." : "Create account"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-400">
              Already a member?{" "}
              <Link
                to="/login"
                className="font-semibold text-violet-300 transition hover:text-white"
              >
                Sign in
              </Link>
            </p>
          </div>
        </section>

        <aside
          className="relative hidden min-h-[620px] flex-col justify-between overflow-hidden bg-cover bg-center p-10 lg:flex"
          style={{
            backgroundImage:
              "linear-gradient(180deg,rgba(8,8,15,.16),rgba(8,8,15,.93)),url('https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=1400&q=85')",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-fuchsia-900/35 via-transparent to-violet-900/30" />
          <div className="relative flex items-center gap-2 text-sm font-bold text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
              <UserRoundPlus className="h-4 w-4" />
            </span>
            STAGEPASS
          </div>
          <div className="relative max-w-md">
            <span className="rounded-full border border-white/25 bg-black/20 px-3 py-1.5 text-xs font-semibold tracking-wide text-white backdrop-blur">
              HYDERABAD IS CALLING
            </span>
            <h2 className="mt-5 text-4xl font-extrabold leading-tight text-white">
              Your next favorite memory is out there.
            </h2>
            <p className="mt-3 text-sm leading-6 text-white/75">
              Start exploring live music, late nights, and the people who make
              every experience better.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
