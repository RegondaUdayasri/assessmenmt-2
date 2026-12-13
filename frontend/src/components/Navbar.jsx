import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  CalendarDays,
  LogOut,
  Menu,
  ShieldCheck,
  Ticket,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate("/login");
  };

  const navLinkClass = ({ isActive }) =>
    `rounded-full px-3.5 py-2 text-sm font-medium transition ${
      isActive
        ? "bg-violet-400/10 text-violet-200"
        : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#090911]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-white"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-[0_5px_18px_rgba(139,92,246,0.28)]">
            <Ticket className="h-[18px] w-[18px]" />
          </span>
          <span>
            Stage<span className="text-violet-300">Pass</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {isAuthenticated ? (
            <>
              <NavLink to="/" end className={navLinkClass}>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4" />
                  Discover
                </span>
              </NavLink>
              <NavLink to="/bookings" className={navLinkClass}>
                My bookings
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" className={navLinkClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4" />
                    Admin
                  </span>
                </NavLink>
              )}
              <div className="ml-3 flex items-center gap-3 border-l border-white/10 pl-4">
                <div className="text-right">
                  <p className="text-xs font-semibold text-white">
                    {user.full_name}
                  </p>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-slate-500">
                    {user.role}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3.5 py-2 text-sm font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/[0.05] hover:text-white"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <NavLink to="/login" className={navLinkClass}>
                Sign in
              </NavLink>
              <Link
                to="/register"
                className="rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-sm font-bold text-white transition hover:brightness-110"
              >
                Get started
              </Link>
            </div>
          )}
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="rounded-xl border border-white/10 p-2 text-slate-300 transition hover:bg-white/[0.06] md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-white/[0.07] bg-[#10101a] px-4 py-4 md:hidden">
          {isAuthenticated ? (
            <div className="flex flex-col gap-1.5">
              <div className="mb-2 rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2.5">
                <p className="text-sm font-semibold text-white">{user.full_name}</p>
                <p className="text-xs text-slate-500">
                  {user.email} · {user.role}
                </p>
              </div>
              <NavLink
                to="/"
                end
                className={navLinkClass}
                onClick={() => setMenuOpen(false)}
              >
                Discover events
              </NavLink>
              <NavLink
                to="/bookings"
                className={navLinkClass}
                onClick={() => setMenuOpen(false)}
              >
                My bookings
              </NavLink>
              {isAdmin && (
                <NavLink
                  to="/admin"
                  className={navLinkClass}
                  onClick={() => setMenuOpen(false)}
                >
                  Admin dashboard
                </NavLink>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2.5 text-left text-sm font-medium text-slate-300 hover:bg-white/[0.05]"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <NavLink
                to="/login"
                className={navLinkClass}
                onClick={() => setMenuOpen(false)}
              >
                Sign in
              </NavLink>
              <Link
                to="/register"
                className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2.5 text-center text-sm font-bold text-white"
                onClick={() => setMenuOpen(false)}
              >
                Create account
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
