import { useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, MapPin, Ticket, Users } from "lucide-react";
import {
  formatCurrency,
  formatDateTime,
  isEventStarted,
} from "../utils/formatters";

const CATEGORY_COLORS = {
  concert: "bg-indigo-50 text-indigo-700 border-indigo-200",
  conference: "bg-sky-50 text-sky-700 border-sky-200",
  sports: "bg-amber-50 text-amber-700 border-amber-200",
  theatre: "bg-rose-50 text-rose-700 border-rose-200",
};

export function EventCard({ event, onBook }) {
  const [tickets, setTickets] = useState(1);
  const [bookingBusy, setBookingBusy] = useState(false);

  const started = isEventStarted(event.date_time);
  const soldOut = event.available_seats <= 0;
  const disabled = started || soldOut || bookingBusy;

  const badgeClass =
    CATEGORY_COLORS[event.category?.toLowerCase()] ||
    "bg-slate-100 text-slate-700 border-slate-200";

  const handleBookClick = async () => {
    if (disabled || !onBook) return;
    const qty = Math.max(
      1,
      Math.min(parseInt(tickets || "1", 10) || 1, event.available_seats)
    );
    setBookingBusy(true);
    try {
      await onBook(event, qty);
      setTickets(1);
    } finally {
      setBookingBusy(false);
    }
  };

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${badgeClass}`}
          >
            {event.category}
          </span>
          <span className="font-mono text-xs text-slate-400">
            {event.event_code}
          </span>
        </div>

        <Link to={`/events/${event.id}`} className="mt-3 block group">
          <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition">
            {event.name}
          </h3>
        </Link>

        <dl className="mt-3 space-y-2 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
            <dd>{formatDateTime(event.date_time)}</dd>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
            <dd>{event.venue}</dd>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-slate-400" />
            <dd>
              {soldOut ? (
                <span className="font-semibold text-rose-600">Sold out</span>
              ) : (
                <span>
                  <strong className="text-slate-900">
                    {event.available_seats}
                  </strong>{" "}
                  seats available
                </span>
              )}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="flex items-baseline justify-between">
          <div>
            <span className="text-xs text-slate-500">Ticket Price</span>
            <p className="text-xl font-bold text-slate-900">
              {formatCurrency(event.ticket_price)}
            </p>
          </div>
          <Link
            to={`/events/${event.id}`}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            Details &rarr;
          </Link>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <label className="sr-only" htmlFor={`tickets-${event.id}`}>
            Tickets for {event.name}
          </label>
          <input
            id={`tickets-${event.id}`}
            type="number"
            min={1}
            max={Math.max(1, event.available_seats)}
            step={1}
            disabled={started || soldOut}
            value={tickets}
            onChange={(e) => {
              const raw = e.target.value;
              if (raw === "") {
                setTickets("");
                return;
              }
              const val = Math.max(1, parseInt(raw, 10) || 1);
              setTickets(
                event.available_seats > 0
                  ? Math.min(val, event.available_seats)
                  : 1
              );
            }}
            onBlur={() => {
              if (tickets === "" || Number(tickets) < 1) {
                setTickets(1);
              }
            }}
            className="w-20 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100 disabled:text-slate-400"
          />
          <button
            type="button"
            disabled={disabled}
            onClick={handleBookClick}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            <Ticket className="h-4 w-4" />
            {started
              ? "Event Started"
              : soldOut
              ? "Sold Out"
              : bookingBusy
              ? "Booking..."
              : "Book"}
          </button>
        </div>
      </div>
    </article>
  );
}
