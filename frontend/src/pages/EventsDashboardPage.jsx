import { useCallback, useEffect, useState } from "react";
import { CalendarX2 } from "lucide-react";
import { AlertBanner } from "../components/AlertBanner";
import { EventCard } from "../components/EventCard";
import { EventFilters } from "../components/EventFilters";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { bookingsApi, eventsApi, extractErrorMessage } from "../services/api";
import { formatCurrency } from "../utils/formatters";

const INITIAL_FILTERS = {
  name: "",
  venue: "",
  category: "",
  start_date: "",
  end_date: "",
  min_price: "",
  max_price: "",
};

export function EventsDashboardPage() {
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  const loadAllUpcoming = useCallback(async () => {
    setLoading(true);
    try {
      const res = await eventsApi.list();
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
    loadAllUpcoming();
  }, [loadAllUpcoming]);

  const handleSearch = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const params = {
        ...filters,
        start_date: filters.start_date
          ? new Date(filters.start_date).toISOString()
          : "",
        end_date: filters.end_date
          ? new Date(filters.end_date).toISOString()
          : "",
      };
      const hasAnyFilter = Object.values(params).some(Boolean);
      const res = hasAnyFilter
        ? await eventsApi.search(params)
        : await eventsApi.list();
      setEvents(res.data);
    } catch (err) {
      setFeedback({
        type: "error",
        message: extractErrorMessage(err, "Search failed."),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    setFeedback(null);
    loadAllUpcoming();
  };

  const handleBook = async (event, tickets) => {
    setFeedback(null);
    try {
      const res = await bookingsApi.book(event.id, tickets);
      const booking = res.data;
      setEvents((prev) =>
        prev.map((item) =>
          item.id === event.id
            ? { ...item, available_seats: item.available_seats - tickets }
            : item
        )
      );
      setFeedback({
        type: "success",
        message: `Booked ${booking.tickets} ticket(s) for "${event.name}" — Total paid: ${formatCurrency(
          booking.total_price
        )}.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: extractErrorMessage(err, "Could not complete booking."),
      });
      await loadAllUpcoming();
    }
  };

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Upcoming Events
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Discover live concerts, conferences, sports, and theatre near you.
          </p>
        </div>
        <p className="text-sm font-medium text-slate-500">
          {events.length} {events.length === 1 ? "event" : "events"} found
        </p>
      </div>

      <EventFilters
        filters={filters}
        onChange={setFilters}
        onSearch={handleSearch}
        onReset={handleReset}
      />

      {feedback && (
        <AlertBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {loading ? (
        <LoadingSpinner label="Loading upcoming events..." />
      ) : events.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center px-4">
          <CalendarX2 className="h-10 w-10 text-slate-400" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900">
            No matching upcoming events
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            Try clearing your search filters or check back soon for new event listings.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Show all upcoming events
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onBook={handleBook} />
          ))}
        </div>
      )}
    </main>
  );
}

