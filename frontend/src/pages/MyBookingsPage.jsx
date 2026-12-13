import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, MapPin, TicketX } from "lucide-react";
import { AlertBanner } from "../components/AlertBanner";
import { EventArtwork } from "../components/EventArtwork";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { bookingsApi, extractErrorMessage } from "../services/api";
import {
  formatCurrency,
  formatDateTime,
  isEventStarted,
} from "../utils/formatters";

export function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await bookingsApi.myBookings();
      setBookings(res.data);
    } catch (err) {
      setFeedback({
        type: "error",
        message: extractErrorMessage(err, "Failed to load your bookings."),
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancel = async (booking) => {
    setCancellingId(booking.id);
    setFeedback(null);
    try {
      const res = await bookingsApi.cancel(booking.id);
      setBookings((prev) =>
        prev.map((item) =>
          item.id === booking.id ? { ...item, status: res.data.status } : item
        )
      );
      setFeedback({
        type: "success",
        message: `Booking #${booking.id} cancelled and ${booking.tickets} seat(s) returned to "${booking.event.name}".`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: extractErrorMessage(err, "Could not cancel booking."),
      });
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <main className="min-h-[70vh] bg-[#090911] px-4 py-9 text-white sm:px-6">
      <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-300">
            Your StagePass
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            My Bookings
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Review your ticket history and cancel eligible upcoming bookings.
          </p>
        </div>
        <Link
          to="/"
          className="text-sm font-semibold text-violet-300 hover:text-white"
        >
          Browse Events &rarr;
        </Link>
      </div>

      {feedback && (
        <AlertBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {loading ? (
        <LoadingSpinner label="Loading your bookings..." />
      ) : bookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 bg-white/[0.025] px-4 py-16 text-center">
          <TicketX className="h-10 w-10 text-violet-300" />
          <h2 className="mt-3 text-lg font-semibold text-white">
            No bookings yet
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-400">
            Once you book tickets for an upcoming event, they will appear here.
          </p>
          <Link
            to="/"
            className="mt-4 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2.5 text-sm font-semibold text-white hover:brightness-110"
          >
            Explore upcoming events
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const eventStarted = isEventStarted(booking.event?.date_time);
            const canCancel =
              booking.status === "confirmed" && !eventStarted;
            const statusStyle =
              booking.status === "confirmed"
                ? "bg-emerald-400/10 text-emerald-200 border-emerald-300/20"
                : "bg-white/[0.05] text-slate-300 border-white/10";

            return (
              <article
                key={booking.id}
                className="flex flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11111d] shadow-[0_12px_40px_rgba(0,0,0,0.18)] sm:flex-row sm:items-stretch"
              >
                <div className="flex min-w-0 flex-1 items-stretch">
                  <div className="relative hidden w-36 shrink-0 overflow-hidden sm:block">
                    <EventArtwork event={booking.event || { name: "Event" }} className="absolute inset-0" />
                  </div>
                  <div className="min-w-0 space-y-2.5 p-5">
                    <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${statusStyle}`}
                    >
                      {booking.status}
                    </span>
                    <span className="font-mono text-xs text-slate-500">
                      Booking #{booking.id} · {booking.event?.event_code}
                    </span>
                  </div>

                  <Link
                    to={`/events/${booking.event_id}`}
                    className="block text-lg font-bold text-white transition hover:text-violet-200"
                  >
                    {booking.event?.name || `Event #${booking.event_id}`}
                  </Link>

                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-4 w-4 text-violet-300" />
                      {formatDateTime(booking.event?.date_time)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-violet-300" />
                      {booking.event?.venue}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500">
                    Booked on {formatDateTime(booking.booked_at)}
                  </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-white/[0.08] bg-white/[0.02] px-5 py-4 sm:min-w-48 sm:flex-col sm:items-end sm:justify-center sm:border-l sm:border-t-0">
                  <div className="sm:text-right">
                    <p className="text-xs text-slate-400">
                      {booking.tickets}{" "}
                      {booking.tickets === 1 ? "ticket" : "tickets"}
                    </p>
                    <p className="text-xl font-bold text-white">
                      {formatCurrency(booking.total_price)}
                    </p>
                  </div>

                  {canCancel ? (
                    <button
                      type="button"
                      disabled={cancellingId === booking.id}
                      onClick={() => handleCancel(booking)}
                      className="rounded-xl border border-rose-300/20 bg-rose-400/10 px-3.5 py-2 text-sm font-semibold text-rose-200 transition hover:bg-rose-400/20 disabled:opacity-60"
                    >
                      {cancellingId === booking.id ? "Cancelling..." : "Cancel"}
                    </button>
                  ) : (
                    <span className="text-xs font-medium text-slate-500">
                      {booking.status === "cancelled"
                        ? "Cancelled"
                        : "Event started"}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
      </div>
    </main>
  );
}

