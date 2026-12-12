import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, MapPin, Tag, Ticket, Users } from "lucide-react";
import { AlertBanner } from "../components/AlertBanner";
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
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <AlertBanner type="error" message={feedback?.message || "Event not found."} />
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Events
        </Link>
      </main>
    );
  }

  const started = isEventStarted(event.date_time);
  const soldOut = event.available_seats <= 0;
  const bookingDisabled = started || soldOut || busy;
  const estimatedTotal = Number(event.ticket_price) * Number(tickets || 0);

  const handleBook = async (e) => {
    e.preventDefault();
    if (bookingDisabled) return;
    const qty = Math.max(
      1,
      Math.min(parseInt(tickets || "1", 10) || 1, event.available_seats)
    );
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
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Events
      </Link>

      {feedback && (
        <AlertBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold capitalize text-indigo-700">
              <Tag className="h-3.5 w-3.5" />
              {event.category}
            </span>
            <span className="font-mono text-xs text-slate-500">
              Code: {event.event_code}
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-bold text-slate-900 sm:text-3xl">
            {event.name}
          </h1>

          <dl className="mt-6 grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <Calendar className="mt-0.5 h-5 w-5 text-indigo-600" />
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Date &amp; Time
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-slate-900">
                  {formatDateTime(event.date_time)}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 text-indigo-600" />
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Venue
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-slate-900">
                  {event.venue}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Users className="mt-0.5 h-5 w-5 text-indigo-600" />
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Availability
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-slate-900">
                  {soldOut ? (
                    <span className="text-rose-600">Sold out</span>
                  ) : (
                    `${event.available_seats} seats remaining`
                  )}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Ticket className="mt-0.5 h-5 w-5 text-indigo-600" />
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Ticket Price
                </dt>
                <dd className="mt-0.5 text-sm font-medium text-slate-900">
                  {formatCurrency(event.ticket_price)} per ticket
                </dd>
              </div>
            </div>
          </dl>
        </section>

        <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Reserve Tickets</h2>
          <p className="mt-1 text-xs text-slate-500">
            Instant confirmation. Cancel anytime before the event starts.
          </p>

          <form onSubmit={handleBook} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="detail-ticket-count"
                className="block text-sm font-medium text-slate-700"
              >
                Number of tickets
              </label>
              <input
                id="detail-ticket-count"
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
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-semibold focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
              />
            </div>

            <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3.5 py-3 text-sm">
              <span className="text-slate-600">Total price</span>
              <span className="text-lg font-bold text-slate-900">
                {formatCurrency(estimatedTotal)}
              </span>
            </div>

            <button
              type="submit"
              disabled={bookingDisabled}
              className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
            >
              {started
                ? "Event Has Started"
                : soldOut
                ? "Sold Out"
                : busy
                ? "Confirming..."
                : "Book Tickets"}
            </button>

            <Link
              to="/bookings"
              className="block text-center text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View My Bookings &rarr;
            </Link>
          </form>
        </aside>
      </div>
    </main>
  );
}
