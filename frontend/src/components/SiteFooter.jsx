import { Link } from "react-router-dom";
import { ArrowUpRight, Ticket } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/[0.07] bg-[#08080f] text-slate-400">
      <div className="mx-auto grid max-w-7xl gap-9 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-white"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-600">
              <Ticket className="h-4 w-4" />
            </span>
            <span>
              Stage<span className="text-violet-300">Pass</span>
            </span>
          </Link>
          <p className="mt-3 max-w-sm text-sm leading-6">
            Good nights out start here. Discover concerts, parties, and experiences
            worth getting dressed up for.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-bold text-white">Explore</h2>
          <div className="mt-3 flex flex-col gap-2 text-sm">
            <Link to="/" className="transition hover:text-violet-200">
              Discover events
            </Link>
            <Link to="/bookings" className="transition hover:text-violet-200">
              My bookings
            </Link>
            <Link to="/register" className="transition hover:text-violet-200">
              Create an account
            </Link>
          </div>
        </div>
        <div>
          <h2 className="text-sm font-bold text-white">Need a hand?</h2>
          <a
            href="mailto:support@stagepass.example"
            className="mt-3 inline-flex items-center gap-1.5 text-sm transition hover:text-violet-200"
          >
            Contact support <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <p className="mt-2 text-xs text-slate-600">
            Demo experience · Event details are for demonstration only.
          </p>
        </div>
      </div>
      <div className="border-t border-white/[0.06]">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 text-xs text-slate-600 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <span>© {new Date().getFullYear()} StagePass. Made for nights to remember.</span>
          <span>Discover · Book · Experience</span>
        </div>
      </div>
    </footer>
  );
}
