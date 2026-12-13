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
    <main className="min-h-screen bg-[#090911] px-4 py-9 text-white sm:px-6">
      <div className="mx-auto max-w-2xl rounded-3xl border border-white/[0.08] bg-[#11111d] p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-300">
          Admin workspace
        </p>
        <h1 className="mt-1 text-2xl font-bold text-white">Create New Event</h1>
        <p className="mt-1 text-sm text-slate-400">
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

