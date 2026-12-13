import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";

const CATEGORIES = [
  ["", "All categories"],
  ["concerts", "Music & Concerts"],
  ["dj nights", "DJ Nights"],
  ["nightlife", "Nightlife & Parties"],
  ["festivals", "Festivals"],
  ["comedy", "Comedy"],
  ["sports", "Sports"],
  ["workshops", "Workshops"],
  ["conferences", "Conferences"],
  ["concert", "Concert"],
  ["conference", "Conference"],
  ["theatre", "Theatre"],
];

const INPUT_CLASS =
  "mt-1 w-full rounded-xl border border-white/10 bg-[#151520] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20";

export function EventFilters({ filters, onChange, onSearch, onReset }) {
  const handleField = (field) => (e) => {
    onChange({ ...filters, [field]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-white/10 bg-[#10101a]/95 p-3 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-4"
    >
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Event Name</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-violet-300" />
          <input
            id="filter-name"
            type="search"
            placeholder="Search events, artists, or venues"
            value={filters.name}
            onChange={handleField("name")}
            className="w-full rounded-xl border border-white/10 bg-[#191925] py-3 pl-10 pr-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20"
          />
        </label>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3 text-sm font-bold text-white shadow-[0_5px_20px_rgba(139,92,246,0.2)] transition hover:brightness-110"
        >
          <Search className="h-4 w-4" />
          Search
        </button>
      </div>

      <details className="group mt-3">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-xs font-semibold text-slate-400 transition hover:text-white [&::-webkit-details-marker]:hidden">
          <SlidersHorizontal className="h-3.5 w-3.5 text-violet-300" />
          More filters
          <span className="ml-auto text-[11px] text-slate-500 group-open:hidden">
            Category, date, price & venue
          </span>
        </summary>
        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-white/[0.08] pt-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="filter-venue" className="filter-label">
              Venue
            </label>
            <input
              id="filter-venue"
              type="text"
              placeholder="Search by venue"
              value={filters.venue}
              onChange={handleField("venue")}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="filter-category" className="filter-label">
              Category
            </label>
            <select
              id="filter-category"
              value={filters.category}
              onChange={handleField("category")}
              className={`${INPUT_CLASS} bg-[#151520]`}
            >
              {CATEGORIES.map(([value, label]) => (
                <option key={value || "all"} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="filter-min-price" className="filter-label">
                Min price
              </label>
              <input
                id="filter-min-price"
                type="number"
                min="0"
                step="0.01"
                placeholder="₹0"
                value={filters.min_price}
                onChange={handleField("min_price")}
                className={INPUT_CLASS}
              />
            </div>
            <div>
              <label htmlFor="filter-max-price" className="filter-label">
                Max price
              </label>
              <input
                id="filter-max-price"
                type="number"
                min="0"
                step="0.01"
                placeholder="₹5000"
                value={filters.max_price}
                onChange={handleField("max_price")}
                className={INPUT_CLASS}
              />
            </div>
          </div>
          <div>
            <label htmlFor="filter-start-date" className="filter-label">
              From date
            </label>
            <input
              id="filter-start-date"
              type="datetime-local"
              value={filters.start_date}
              onChange={handleField("start_date")}
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label htmlFor="filter-end-date" className="filter-label">
              To date
            </label>
            <input
              id="filter-end-date"
              type="datetime-local"
              value={filters.end_date}
              onChange={handleField("end_date")}
              className={INPUT_CLASS}
            />
          </div>
          <div className="flex items-end justify-end">
            <button
              type="button"
              onClick={onReset}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
            >
              <RotateCcw className="h-4 w-4" />
              Reset filters
            </button>
          </div>
        </div>
      </details>
    </form>
  );
}
