import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, MapPin, TicketX } from "lucide-react";
import { AlertBanner } from "../components/AlertBanner";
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
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Bookings
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review your ticket history and cancel eligible upcoming bookings.
          </p>
        </div>
        <Link
          to="/"
          className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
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
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center px-4">
          <TicketX className="h-10 w-10 text-slate-400" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900">
            No bookings yet
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            Once you book tickets for an upcoming event, they will appear here.
          </p>
          <Link
            to="/"
            className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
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
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-slate-100 text-slate-600 border-slate-200";

            return (
              <article
                key={booking.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${statusStyle}`}
                    >
                      {booking.status}
                    </span>
                    <span className="font-mono text-xs text-slate-400">
                      Booking #{booking.id} · {booking.event?.event_code}
                    </span>
                  </div>

                  <Link
                    to={`/events/${booking.event_id}`}
                    className="block text-lg font-bold text-slate-900 hover:text-indigo-600"
                  >
                    {booking.event?.name || `Event #${booking.event_id}`}
                  </Link>

                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-slate-400" />
                      {formatDateTime(booking.event?.date_time)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-slate-400" />
                      {booking.event?.venue}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500">
                    Booked on {formatDateTime(booking.booked_at)}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                  <div className="sm:text-right">
                    <p className="text-xs text-slate-500">
                      {booking.tickets}{" "}
                      {booking.tickets === 1 ? "ticket" : "tickets"}
                    </p>
                    <p className="text-lg font-bold text-slate-900">
                      {formatCurrency(booking.total_price)}
                    </p>
                  </div>

                  {canCancel ? (
                    <button
                      type="button"
                      disabled={cancellingId === booking.id}
                      onClick={() => handleCancel(booking)}
                      className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
                    >
                      {cancellingId === booking.id ? "Cancelling..." : "Cancel"}
                    </button>
                  ) : (
                    <span className="text-xs font-medium text-slate-400">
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
    </main>
  );
}

