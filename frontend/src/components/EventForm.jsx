import { useState } from "react";
import { Link } from "react-router-dom";

const DEFAULT_VALUES = {
  event_code: "",
  name: "",
  venue: "",
  category: "concert",
  date_time: "",
  ticket_price: "",
  available_seats: "",
};

export function EventForm({
  initialValues = DEFAULT_VALUES,
  submitLabel = "Save Event",
  busy = false,
  onSubmit,
}) {
  const [form, setForm] = useState({ ...DEFAULT_VALUES, ...initialValues });

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Convert local datetime-local input into ISO UTC string for the API.
    const isoDate = new Date(form.date_time).toISOString();
    onSubmit({
      event_code: form.event_code.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category.trim(),
      date_time: isoDate,
      ticket_price: Number(form.ticket_price),
      available_seats: Number(form.available_seats),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="event-code"
            className="block text-sm font-medium text-slate-200"
          >
            Event Code
          </label>
          <input
            id="event-code"
            type="text"
            required
            placeholder="e.g. CONF-2027"
            value={form.event_code}
            onChange={handleChange("event_code")}
            className="mt-1 w-full rounded-xl border border-white/10 bg-[#151520] px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20"
          />
        </div>

        <div>
          <label
            htmlFor="event-category"
            className="block text-sm font-medium text-slate-200"
          >
            Category
          </label>
          <select
            id="event-category"
            value={form.category}
            onChange={handleChange("category")}
            className="mt-1 w-full rounded-xl border border-white/10 bg-[#151520] px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20"
          >
            <option value="concerts">Music &amp; Concerts</option>
            <option value="dj nights">DJ Nights</option>
            <option value="nightlife">Nightlife &amp; Parties</option>
            <option value="festivals">Festivals</option>
            <option value="workshops">Workshops</option>
            <option value="conferences">Conferences</option>
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
            <option value="comedy">Comedy</option>
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="event-name"
          className="block text-sm font-medium text-slate-200"
        >
          Event Name
        </label>
        <input
          id="event-name"
          type="text"
          required
          placeholder="e.g. Global AI Builders Summit"
          value={form.name}
          onChange={handleChange("name")}
          className="mt-1 w-full rounded-xl border border-white/10 bg-[#151520] px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="event-venue"
            className="block text-sm font-medium text-slate-200"
          >
            Venue
          </label>
          <input
            id="event-venue"
            type="text"
            required
            placeholder="e.g. Symphony Hall"
            value={form.venue}
            onChange={handleChange("venue")}
            className="mt-1 w-full rounded-xl border border-white/10 bg-[#151520] px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20"
          />
        </div>

        <div>
          <label
            htmlFor="event-datetime"
            className="block text-sm font-medium text-slate-200"
          >
            Date &amp; Time
          </label>
          <input
            id="event-datetime"
            type="datetime-local"
            required
            value={form.date_time}
            onChange={handleChange("date_time")}
            className="mt-1 w-full rounded-xl border border-white/10 bg-[#151520] px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="event-price"
            className="block text-sm font-medium text-slate-700"
          >
            Ticket Price (INR)
          </label>
          <input
            id="event-price"
            type="number"
            min="0"
            step="0.01"
            required
            placeholder="49.99"
            value={form.ticket_price}
            onChange={handleChange("ticket_price")}
            className="mt-1 w-full rounded-xl border border-white/10 bg-[#151520] px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20"
          />
        </div>

        <div>
          <label
            htmlFor="event-seats"
            className="block text-sm font-medium text-slate-200"
          >
            Available Seats
          </label>
          <input
            id="event-seats"
            type="number"
            min="0"
            step="1"
            required
            placeholder="150"
            value={form.available_seats}
            onChange={handleChange("available_seats")}
            className="mt-1 w-full rounded-xl border border-white/10 bg-[#151520] px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Link
          to="/admin"
          className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/[0.05]"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={busy}
          className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
        >
          {busy ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}

