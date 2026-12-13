import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Plus, PlusCircle, Trash2 } from "lucide-react";
import { AlertBanner } from "../components/AlertBanner";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { eventsApi, extractErrorMessage } from "../services/api";
import {
  formatCurrency,
  formatDateTime,
  isEventStarted,
} from "../utils/formatters";

export function AdminDashboardPage() {
  const [events, setEvents] = useState([]);
  const [seatInputs, setSeatInputs] = useState({});
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await eventsApi.list(true);
      setEvents(res.data);
    } catch (err) {
      setFeedback({
        type: "error",
        message: extractErrorMessage(err, "Failed to load events."),
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleAddSeats = async (event) => {
    const seats = parseInt(seatInputs[event.id] || "10", 10);
    if (!Number.isInteger(seats) || seats < 1) {
      setFeedback({
        type: "error",
        message: "Please enter a whole number of seats (at least 1).",
      });
      return;
    }

    setFeedback(null);
    try {
      const res = await eventsApi.addSeats(event.id, seats);
      setEvents((prev) =>
        prev.map((item) => (item.id === event.id ? res.data : item))
      );
      setSeatInputs((prev) => ({ ...prev, [event.id]: "" }));
      setFeedback({
        type: "success",
        message: `Added ${seats} seats to "${event.name}". Available seats: ${res.data.available_seats}.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: extractErrorMessage(err, "Failed to add seats."),
      });
    }
  };

  const handleDelete = async (event) => {
    setFeedback(null);
    try {
      await eventsApi.remove(event.id);
      setEvents((prev) => prev.filter((item) => item.id !== event.id));
      setFeedback({
        type: "success",
        message: `Deleted event "${event.name}".`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: extractErrorMessage(err, "Failed to delete event."),
      });
    }
  };

  const totalSeats = events.reduce((sum, ev) => sum + ev.available_seats, 0);
  const upcomingCount = events.filter(
    (ev) => !isEventStarted(ev.date_time)
  ).length;

  return (
    <main className="min-h-screen bg-[#090911] px-4 py-9 text-white sm:px-6">
      <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-300">
            StagePass management
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Admin Dashboard
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Create events, update details, add seat inventory, or remove events.
          </p>
        </div>
        <Link
          to="/admin/events/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          Add Event
        </Link>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/[0.08] bg-[#11111d] p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Total Events
          </p>
          <p className="mt-1 text-2xl font-bold text-white">
            {events.length}
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#11111d] p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Upcoming Events
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-300">
            {upcomingCount}
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#11111d] p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Total Available Seats
          </p>
          <p className="mt-1 text-2xl font-bold text-violet-300">
            {totalSeats}
          </p>
        </div>
      </div>

      {feedback && (
        <AlertBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {loading ? (
        <LoadingSpinner label="Loading admin inventory..." />
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.025] py-16 text-center">
          <p className="text-base font-semibold text-white">
            No events created yet
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Click &ldquo;Add Event&rdquo; to publish your first event.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#11111d]">
          <table className="min-w-full divide-y divide-white/[0.08] text-left text-sm">
            <thead className="bg-white/[0.03] text-xs font-semibold uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Schedule &amp; Venue</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Seats</th>
                <th className="px-4 py-3">Add Seats</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {events.map((event) => {
                const started = isEventStarted(event.date_time);
                return (
                  <tr key={event.id} className="transition hover:bg-white/[0.025]">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-white">
                        {event.name}
                      </p>
                      <p className="font-mono text-xs text-slate-500">
                        {event.event_code} ·{" "}
                        <span className="capitalize font-sans">
                          {event.category}
                        </span>
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-300">
                      <p>{formatDateTime(event.date_time)}</p>
                      <p className="text-xs text-slate-500">
                        {event.venue}
                        {started ? " (Started)" : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-white">
                      {formatCurrency(event.ticket_price)}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-white">
                      {event.available_seats}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min={1}
                          step={1}
                          aria-label={`Seats to add for ${event.name}`}
                          placeholder="10"
                          value={seatInputs[event.id] ?? ""}
                          onChange={(e) =>
                            setSeatInputs((prev) => ({
                              ...prev,
                              [event.id]: e.target.value,
                            }))
                          }
                          className="w-20 rounded-lg border border-white/10 bg-[#191925] px-2.5 py-1.5 text-xs text-white outline-none focus:border-violet-400"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddSeats(event)}
                          className="inline-flex items-center gap-1 rounded-lg border border-violet-300/20 bg-violet-300/10 px-2.5 py-1.5 text-xs font-semibold text-violet-200 hover:bg-violet-300/20"
                        >
                          <PlusCircle className="h-3.5 w-3.5" />
                          Add
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/admin/events/${event.id}/edit`}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/[0.06]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(event)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-300/20 px-2.5 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-400/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      </div>
    </main>
  );
}

