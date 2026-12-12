import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AlertBanner } from "../components/AlertBanner";
import { EventForm } from "../components/EventForm";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { eventsApi, extractErrorMessage } from "../services/api";
import { toDatetimeLocalValue } from "../utils/formatters";

export function AdminEditEventPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [initialValues, setInitialValues] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    eventsApi
      .getById(id)
      .then((res) => {
        const ev = res.data;
        setInitialValues({
          event_code: ev.event_code,
          name: ev.name,
          venue: ev.venue,
          category: ev.category,
          date_time: toDatetimeLocalValue(ev.date_time),
          ticket_price: String(ev.ticket_price),
          available_seats: String(ev.available_seats),
        });
      })
      .catch((err) => setError(extractErrorMessage(err, "Event not found.")))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (payload) => {
    setBusy(true);
    setError("");
    try {
      await eventsApi.update(id, payload);
      navigate("/admin");
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to update event."));
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading event..." />;
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">Edit Event</h1>
        <p className="mt-1 text-sm text-slate-500">
          Update event details, schedule, ticket pricing, or seat count.
        </p>

        <div className="mt-4">
          <AlertBanner type="error" message={error} onDismiss={() => setError("")} />
        </div>

        {initialValues && (
          <div className="mt-6">
            <EventForm
              initialValues={initialValues}
              submitLabel="Save Changes"
              busy={busy}
              onSubmit={handleSubmit}
            />
          </div>
        )}
      </div>
    </main>
  );
}

