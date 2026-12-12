import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertBanner } from "../components/AlertBanner";
import { EventForm } from "../components/EventForm";
import { eventsApi, extractErrorMessage } from "../services/api";

export function AdminCreateEventPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (payload) => {
    setBusy(true);
    setError("");
    try {
      await eventsApi.create(payload);
      navigate("/admin");
    } catch (err) {
      setError(extractErrorMessage(err, "Failed to create event."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">Create New Event</h1>
        <p className="mt-1 text-sm text-slate-500">
          Publish a new event with a unique event code and seat inventory.
        </p>

        <div className="mt-4">
          <AlertBanner type="error" message={error} onDismiss={() => setError("")} />
        </div>

        <div className="mt-6">
          <EventForm
            submitLabel="Create Event"
            busy={busy}
            onSubmit={handleSubmit}
          />
        </div>
      </div>
    </main>
  );
}

