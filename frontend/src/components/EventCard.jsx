import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Calendar, MapPin, Ticket, Users } from "lucide-react";
import { EventArtwork } from "./EventArtwork";
import {
  formatCurrency,
  formatDateTime,
  isEventStarted,
} from "../utils/formatters";

export function EventCard({ event, onBook }) {
  const [tickets, setTickets] = useState(1);
  const [bookingBusy, setBookingBusy] = useState(false);

  const started = isEventStarted(event.date_time);
  const soldOut = event.available_seats <= 0;
  const disabled = started || soldOut || bookingBusy;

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
    <article className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11111d] shadow-[0_12px_40px_rgba(0,0,0,0.18)] transition duration-300 hover:-translate-y-1 hover:border-violet-400/30 hover:shadow-[0_18px_48px_rgba(124,58,237,0.14)]">
      <Link to={`/events/${event.id}`} className="relative block h-52 overflow-hidden">
        <EventArtwork event={event} className="h-full w-full" />
        <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/40 px-3 py-1 text-[11px] font-semibold capitalize tracking-wide text-white backdrop-blur-md">
          {event.category}
        </span>
        <span className="absolute right-4 top-4 rounded-full bg-black/40 px-3 py-1 text-[11px] font-medium text-white/80 backdrop-blur-md">
          {soldOut ? "Sold out" : started ? "Event started" : event.available_seats < 10 ? "Few tickets left" : "On sale"}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="font-mono">{event.event_code}</span>
          {!started && !soldOut && event.available_seats < 10 && (
            <span className="font-semibold text-pink-300">Selling fast</span>
          )}
        </div>

        <Link to={`/events/${event.id}`} className="mt-2 block">
          <h3 className="line-clamp-2 min-h-[3.5rem] text-lg font-bold leading-7 text-white transition group-hover:text-violet-200">
            {event.name}
          </h3>
        </Link>

        <dl className="mt-3 space-y-2.5 text-sm text-slate-400">
          <div className="flex items-center gap-2.5">
            <Calendar className="h-4 w-4 shrink-0 text-violet-300" />
            <dd>{formatDateTime(event.date_time)}</dd>
          </div>
          <div className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 shrink-0 text-violet-300" />
            <dd className="truncate">{event.venue}</dd>
          </div>
          <div className="flex items-center gap-2.5">
            <Users className="h-4 w-4 shrink-0 text-violet-300" />
            <dd>
              {soldOut ? (
                <span className="font-semibold text-rose-300">Sold out</span>
              ) : started ? (
                <span className="text-slate-500">Booking closed</span>
              ) : (
                <span>
                  <strong className="font-semibold text-white">
                    {event.available_seats}
                  </strong>{" "}
                  seats available
                </span>
              )}
            </dd>
          </div>
        </dl>

        <div className="mt-auto border-t border-white/[0.08] pt-4">
          <div className="flex items-end justify-between">
            <div>
              <span className="text-xs text-slate-500">From</span>
              <p className="text-xl font-bold text-white">
                {formatCurrency(event.ticket_price)}
              </p>
            </div>
            <Link
              to={`/events/${event.id}`}
              className="inline-flex items-center gap-1 text-sm font-medium text-violet-300 transition hover:text-white"
            >
              Details <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-4 flex items-center gap-2">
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
              className="w-20 rounded-xl border border-white/10 bg-[#191925] px-3 py-2.5 text-sm font-medium text-white outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20 disabled:text-slate-500"
            />
            <button
              type="button"
              disabled={disabled}
              onClick={handleBookClick}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(139,92,246,0.2)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:bg-none disabled:text-slate-500 disabled:shadow-none"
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
      </div>
    </article>
  );
}
