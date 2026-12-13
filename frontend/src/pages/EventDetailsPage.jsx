import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  Tag,
  Ticket,
  Users,
} from "lucide-react";
import { AlertBanner } from "../components/AlertBanner";
import { EventArtwork } from "../components/EventArtwork";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { bookingsApi, eventsApi, extractErrorMessage } from "../services/api";
import {
  formatCurrency,
  formatDateTime,
  isEventStarted,
} from "../utils/formatters";

export function EventDetailsPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    setLoading(true);
    setEvent(null);
    eventsApi
      .getById(id)
      .then((res) => setEvent(res.data))
      .catch((err) =>
        setFeedback({
          type: "error",
          message: extractErrorMessage(err, "Event not found."),
        })
      )
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <LoadingSpinner label="Loading event details..." />;
  }

  if (!event) {
    return (
      <main className="mx-auto min-h-[65vh] max-w-3xl px-4 py-10 sm:px-6">
        <AlertBanner type="error" message={feedback?.message || "Event not found."} />
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-violet-300 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to events
        </Link>
      </main>
    );
  }

  const started = isEventStarted(event.date_time);
  const soldOut = event.available_seats <= 0;
  const bookingDisabled = started || soldOut || busy;
  const quantity = Number(tickets);
  const estimatedTotal =
    Number(event.ticket_price) * (Number.isSafeInteger(quantity) ? quantity : 0);

  const handleBook = async (e) => {
    e.preventDefault();
    if (bookingDisabled || !Number.isSafeInteger(quantity) || quantity < 1) return;
    const qty = Math.min(quantity, event.available_seats);
    setBusy(true);
    setFeedback(null);
    try {
      const res = await bookingsApi.book(event.id, qty);
      setEvent((prev) => ({
        ...prev,
        available_seats: prev.available_seats - qty,
      }));
      setTickets(1);
      setFeedback({
        type: "success",
        message: `Booking #${res.data.id} confirmed for ${res.data.tickets} ticket(s)! Total charged: ${formatCurrency(
          res.data.total_price
        )}.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: extractErrorMessage(err, "Booking failed."),
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#090911] pb-16 text-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3.5 py-2 text-sm font-medium text-slate-300 transition hover:border-violet-300/30 hover:bg-white/[0.04] hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          All events
        </Link>

        {feedback && (
          <div className="mt-5">
            <AlertBanner
              type={feedback.type}
              message={feedback.message}
              onDismiss={() => setFeedback(null)}
            />
          </div>
        )}

        <section className="group relative mt-5 h-[280px] overflow-hidden rounded-[2rem] border border-white/10 sm:h-[390px] lg:h-[470px]">
          <EventArtwork event={event} className="absolute inset-0" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090911] via-[#090911]/20 to-black/10" />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 lg:p-12">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/35 px-3 py-1.5 text-xs font-semibold capitalize text-white backdrop-blur-md">
              <Tag className="h-3.5 w-3.5 text-violet-200" />
              {event.category}
            </span>
            <h1 className="mt-4 max-w-4xl text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
              {event.name}
            </h1>
            <p className="mt-3 flex items-center gap-2 text-sm text-white/80">
              <MapPin className="h-4 w-4 text-fuchsia-200" />
              {event.venue}
            </p>
          </div>
        </section>

        <div className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-[1fr_360px]">
          <section>
            <div className="grid gap-3 sm:grid-cols-2">
              <DetailFact
                icon={CalendarDays}
                label="Date"
                value={formatDateTime(event.date_time)}
              />
              <DetailFact
                icon={Clock3}
                label="Event code"
                value={event.event_code}
              />
              <DetailFact
                icon={MapPin}
                label="Venue"
                value={event.venue}
              />
              <DetailFact
                icon={Users}
                label="Availability"
                value={
                  soldOut
                    ? "Sold out"
                    : started
                    ? "Event started"
                    : `${event.available_seats} seats remaining`
                }
                warning={soldOut || started}
              />
            </div>

            <div className="mt-8 border-t border-white/[0.08] pt-7">
              <h2 className="text-xl font-bold text-white">The details</h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
                Make a plan for {event.name}. Check the event schedule and venue
                details above, then reserve your tickets while they’re available.
                Ticket quantities and availability are confirmed securely when
                you book.
              </p>
              <p className="mt-4 text-xs text-slate-500">
                Event listing: {event.event_code}
              </p>
            </div>

            {(soldOut || started) && (
              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
                <div>
                  <p className="font-semibold text-white">
                    {soldOut ? "This event is sold out" : "This event has started"}
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    {soldOut
                      ? "Ticket reservations are currently unavailable."
                      : "Ticket reservations are closed for events that have started."}
                  </p>
                </div>
              </div>
            )}
          </section>

          <aside className="h-fit rounded-3xl border border-white/10 bg-[#11111d] p-5 shadow-[0_20px_60px_rgba(0,0,0,0.2)] sm:p-6 lg:sticky lg:top-24">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-slate-400">
                  Tickets from
                </p>
                <p className="mt-1 text-3xl font-extrabold text-white">
                  {formatCurrency(event.ticket_price)}
                </p>
                <p className="mt-1 text-xs text-slate-500">per person</p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-400/10 text-violet-200">
                <Ticket className="h-5 w-5" />
              </span>
            </div>

            <div className="my-5 border-t border-white/[0.08]" />

            <form onSubmit={handleBook} className="space-y-4">
              <div>
                <label
                  htmlFor="detail-ticket-count"
                  className="block text-sm font-semibold text-slate-200"
                >
                  Number of tickets
                </label>
                <input
                  id="detail-ticket-count"
                  type="number"
                  min={1}
                  max={Math.max(1, event.available_seats)}
                  step={1}
                  required
                  disabled={started || soldOut}
                  value={tickets}
                  onChange={(e) => {
                    const raw = e.target.value;
                    if (raw === "") {
                      setTickets("");
                      return;
                    }
                    const val = Number(raw);
                    setTickets(
                      Number.isSafeInteger(val)
                        ? Math.min(Math.max(1, val), event.available_seats)
                        : raw
                    );
                  }}
                  onBlur={() => {
                    if (!Number.isSafeInteger(Number(tickets)) || Number(tickets) < 1) {
                      setTickets(1);
                    }
                  }}
                  className="mt-2 w-full rounded-xl border border-white/10 bg-[#191925] px-4 py-3 text-sm font-semibold text-white outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20 disabled:text-slate-500"
                />
              </div>

              <div className="rounded-2xl border border-white/[0.06] bg-[#191925] p-4">
                <div className="flex items-center justify-between text-sm text-slate-400">
                  <span>
                    {Number.isSafeInteger(quantity) ? quantity : 0} × ticket
                  </span>
                  <span>{formatCurrency(estimatedTotal)}</span>
                </div>
                <div className="my-3 border-t border-white/10" />
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">Total</span>
                  <span className="text-xl font-extrabold text-white">
                    {formatCurrency(estimatedTotal)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={bookingDisabled}
                className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-3.5 text-sm font-bold text-white shadow-[0_8px_24px_rgba(139,92,246,0.2)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:bg-none disabled:text-slate-500 disabled:shadow-none"
              >
                {started
                  ? "Event Has Started"
                  : soldOut
                  ? "Sold Out"
                  : busy
                  ? "Confirming booking..."
                  : "Book tickets"}
              </button>
              <p className="text-center text-xs leading-5 text-slate-500">
                Secure booking · Availability checked at checkout
              </p>
            </form>
          </aside>
        </div>
      </div>
    </main>
  );
}

function DetailFact({ icon: Icon, label, value, warning = false }) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-2xl border border-white/[0.08] bg-[#11111d] p-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-400/10 text-violet-200">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p
          className={`mt-1 break-words text-sm font-semibold ${
            warning ? "text-rose-300" : "text-slate-100"
          }`}
        >
          {value}
        </p>
      </div>
    </div>
  );
}
