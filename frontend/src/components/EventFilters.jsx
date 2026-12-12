import { RotateCcw, Search } from "lucide-react";

const CATEGORIES = ["", "concert", "conference", "sports", "theatre", "comedy"];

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
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="filter-name"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            Event Name
          </label>
          <input
            id="filter-name"
            type="text"
            placeholder="e.g. Rock, Summit..."
            value={filters.name}
            onChange={handleField("name")}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div>
          <label
            htmlFor="filter-venue"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            Venue
          </label>
          <input
            id="filter-venue"
            type="text"
            placeholder="e.g. Grand Arena"
            value={filters.venue}
            onChange={handleField("venue")}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div>
          <label
            htmlFor="filter-category"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={handleField("category")}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat || "all"} value={cat}>
                {cat ? cat.charAt(0).toUpperCase() + cat.slice(1) : "All categories"}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label
              htmlFor="filter-min-price"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Min Price
            </label>
            <input
              id="filter-min-price"
              type="number"
              min="0"
              step="0.01"
              placeholder="0"
              value={filters.min_price}
              onChange={handleField("min_price")}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <div>
            <label
              htmlFor="filter-max-price"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Max Price
            </label>
            <input
              id="filter-max-price"
              type="number"
              min="0"
              step="0.01"
              placeholder="500"
              value={filters.max_price}
              onChange={handleField("max_price")}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:flex-1 sm:max-w-lg">
          <div>
            <label
              htmlFor="filter-start-date"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              From Date
            </label>
            <input
              id="filter-start-date"
              type="datetime-local"
              value={filters.start_date}
              onChange={handleField("start_date")}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <div>
            <label
              htmlFor="filter-end-date"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              To Date
            </label>
            <input
              id="filter-end-date"
              type="datetime-local"
              value={filters.end_date}
              onChange={handleField("end_date")}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <Search className="h-4 w-4" />
            Search
          </button>
        </div>
      </div>
    </form>
  );
}

