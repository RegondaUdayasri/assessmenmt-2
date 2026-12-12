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
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create events, update details, add seat inventory, or remove events.
          </p>
        </div>
        <Link
          to="/admin/events/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Add Event
        </Link>
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Total Events
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {events.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Upcoming Events
          </p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">
            {upcomingCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Total Available Seats
          </p>
          <p className="mt-1 text-2xl font-bold text-indigo-600">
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
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <p className="text-base font-semibold text-slate-900">
            No events created yet
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Click &ldquo;Add Event&rdquo; to publish your first event.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Schedule &amp; Venue</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Seats</th>
                <th className="px-4 py-3">Add Seats</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map((event) => {
                const started = isEventStarted(event.date_time);
                return (
                  <tr key={event.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">
                        {event.name}
                      </p>
                      <p className="font-mono text-xs text-slate-500">
                        {event.event_code} ·{" "}
                        <span className="capitalize font-sans">
                          {event.category}
                        </span>
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      <p>{formatDateTime(event.date_time)}</p>
                      <p className="text-xs text-slate-500">
                        {event.venue}
                        {started ? " (Started)" : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">
                      {formatCurrency(event.ticket_price)}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">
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
                          className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddSeats(event)}
                          className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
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
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(event)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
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
    </main>
  );
}

