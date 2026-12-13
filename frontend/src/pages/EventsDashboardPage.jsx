import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight, CalendarDays, MapPin, Sparkles } from "lucide-react";
import { AlertBanner } from "../components/AlertBanner";
import { EventArtwork } from "../components/EventArtwork";
import { EventCard } from "../components/EventCard";
import { EventFilters } from "../components/EventFilters";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { bookingsApi, eventsApi, extractErrorMessage } from "../services/api";
import { formatCurrency, formatDateTime } from "../utils/formatters";

const INITIAL_FILTERS = {
  name: "",
  venue: "",
  category: "",
  start_date: "",
  end_date: "",
  min_price: "",
  max_price: "",
};

const CATEGORIES = [
  { label: "Music & Concerts", value: "concerts", icon: "♫" },
  { label: "DJ Nights", value: "dj nights", icon: "◉" },
  { label: "Nightlife & Parties", value: "nightlife", icon: "✦" },
  { label: "Festivals", value: "festivals", icon: "✺" },
  { label: "Comedy", value: "comedy", icon: "☺" },
  { label: "Sports", value: "sports", icon: "↗" },
  { label: "Workshops", value: "workshops", icon: "✳" },
  { label: "Conferences", value: "conferences", icon: "▦" },
];

const REASONS = [
  {
    icon: Sparkles,
    title: "Moments worth remembering",
    text: "Find the kind of nights you’ll be talking about long after the lights come up.",
  },
  {
    icon: CalendarDays,
    title: "Plans, made simple",
    text: "Discover what’s on, compare ticket prices, and book in just a few clicks.",
  },
  {
    icon: MapPin,
    title: "Local finds, big energy",
    text: "Explore experiences happening across Hyderabad and beyond.",
  },
];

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

  const handleSearch = async (overrides = {}) => {
    setLoading(true);
    setFeedback(null);
    const activeFilters = { ...filters, ...overrides };
    try {
      const params = {
        ...activeFilters,
        start_date: activeFilters.start_date
          ? new Date(activeFilters.start_date).toISOString()
          : "",
        end_date: activeFilters.end_date
          ? new Date(activeFilters.end_date).toISOString()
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

  const handleCategory = (category) => {
    const nextCategory = filters.category === category ? "" : category;
    const nextFilters = { ...INITIAL_FILTERS, category: nextCategory };
    setFilters(nextFilters);
    handleSearch(nextFilters);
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

  const featured = events[0];
  const trending = events.slice(1, 4);
  const nearby = events.slice(4, 7);
  const upcoming = events.length > 1 ? events.slice(7) : events;

  return (
    <main className="min-h-screen bg-[#090911] pb-20 text-white">
      <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
        <section className="relative isolate min-h-[440px] overflow-hidden rounded-[2rem] border border-white/10 bg-[#151322] px-6 py-10 sm:px-10 lg:min-h-[490px] lg:px-14 lg:py-14">
          <div
            className="absolute inset-0 -z-20 bg-cover bg-center opacity-55"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=2200&q=90')",
            }}
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#090911] via-[#090911]/90 to-[#090911]/20" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#090911]/90 via-transparent to-[#090911]/10" />

          <div className="max-w-3xl lg:max-w-[48%]">
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-300/25 bg-violet-300/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-violet-100 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-fuchsia-400 shadow-[0_0_12px_#e879f9]" />
              DISCOVER <span className="text-white/40">•</span> BOOK{" "}
              <span className="text-white/40">•</span> EXPERIENCE
            </span>
            <p className="mt-7 flex items-center gap-2 text-sm font-medium text-white/70">
              <MapPin className="h-4 w-4 text-fuchsia-300" />
              Find your next night out in Hyderabad
            </p>
            <h1 className="mt-3 max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Your next unforgettable night{" "}
              <span className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-pink-300 bg-clip-text text-transparent">
                starts here.
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
              From front-row sets to after-dark discoveries, find the experiences
              that make getting out the best part of your week.
            </p>
            <a
              href="#upcoming"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#171321] transition hover:bg-violet-100"
            >
              Explore events <ArrowDown className="h-4 w-4" />
            </a>
          </div>

          <div className="mt-9 lg:absolute lg:bottom-8 lg:right-8 lg:w-[min(48%,560px)]">
            <EventFilters
              filters={filters}
              onChange={setFilters}
              onSearch={handleSearch}
              onReset={handleReset}
            />
          </div>
        </section>

        <section aria-label="Browse event categories" className="py-9">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-300">
                Find your vibe
              </p>
              <h2 className="mt-1 text-xl font-bold text-white">Browse by category</h2>
            </div>
            {filters.category && (
              <button
                type="button"
                onClick={handleReset}
                className="text-sm font-medium text-violet-300 hover:text-white"
              >
                Clear filter
              </button>
            )}
          </div>
          <div className="flex gap-2.5 overflow-x-auto pb-2">
            {CATEGORIES.map((category) => (
              <button
                key={category.value}
                type="button"
                aria-pressed={filters.category === category.value}
                onClick={() => handleCategory(category.value)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition ${
                  filters.category === category.value
                    ? "border-violet-400 bg-violet-500/20 text-white"
                    : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-violet-400/40 hover:bg-violet-400/10 hover:text-white"
                }`}
              >
                <span className="text-violet-300">{category.icon}</span>
                {category.label}
              </button>
            ))}
          </div>
        </section>

        {feedback && (
          <AlertBanner
            type={feedback.type}
            message={feedback.message}
            onDismiss={() => setFeedback(null)}
          />
        )}

        {loading ? (
          <LoadingSpinner label="Finding your next great night..." />
        ) : events.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/15 bg-white/[0.025] px-5 py-16 text-center">
            <CalendarDays className="mx-auto h-10 w-10 text-violet-300" />
            <h2 className="mt-4 text-xl font-bold text-white">
              No matching upcoming events
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Try a different search or clear your filters to see what’s on.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-5 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Show all events
            </button>
          </div>
        ) : (
          <>
            {events.length > 1 && featured && (
              <section className="pb-11">
                <SectionHeading
                  eyebrow="Handpicked for you"
                  title="Featured experience"
                  action={<Sparkles className="h-5 w-5 text-fuchsia-300" />}
                />
                <article className="group mt-5 grid overflow-hidden rounded-3xl border border-white/10 bg-[#11111d] lg:grid-cols-[1.15fr_0.85fr]">
                  <Link
                    to={`/events/${featured.id}`}
                    className="relative block min-h-64 overflow-hidden lg:min-h-[340px]"
                  >
                    <EventArtwork event={featured} className="absolute inset-0" />
                    <span className="absolute left-5 top-5 rounded-full border border-white/20 bg-black/40 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
                      ✦ Featured
                    </span>
                  </Link>
                  <div className="flex flex-col justify-center p-6 sm:p-9">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide text-violet-200">
                      <span>{featured.category}</span>
                      <span className="text-white/30">/</span>
                      <span className="text-slate-400">StagePass pick</span>
                    </div>
                    <h2 className="mt-3 text-2xl font-extrabold leading-tight text-white sm:text-3xl">
                      {featured.name}
                    </h2>
                    <div className="mt-4 space-y-2 text-sm text-slate-300">
                      <p className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4 text-violet-300" />
                        {formatDateTime(featured.date_time)}
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-violet-300" />
                        {featured.venue}
                      </p>
                    </div>
                    <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                      <div>
                        <span className="text-xs text-slate-400">Tickets from</span>
                        <p className="text-2xl font-bold text-white">
                          {formatCurrency(featured.ticket_price)}
                        </p>
                      </div>
                          <Link
                            to={`/events/${featured.id}`}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-3 text-sm font-bold text-white transition hover:brightness-110"
                      >
                        Book tickets <ArrowRight className="h-4 w-4" />
                          </Link>
                    </div>
                  </div>
                </article>
              </section>
            )}

            {trending.length > 0 && (
              <EventSection
                id="trending"
                eyebrow="The crowd has good taste"
                title="Trending this week"
                events={trending}
                onBook={handleBook}
              />
            )}

            {nearby.length > 0 && (
              <EventSection
                id="near-you"
                eyebrow="Around your city"
                title="Popular near you"
                events={nearby}
                onBook={handleBook}
              />
            )}

            <section id="upcoming" className="scroll-mt-24 py-9">
              <SectionHeading
                eyebrow="Make a date with the good stuff"
                title="Upcoming events"
                action={
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-300">
                    {upcoming.length} {upcoming.length === 1 ? "experience" : "experiences"}
                  </span>
                }
              />
              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {upcoming.map((event) => (
                  <EventCard key={event.id} event={event} onBook={handleBook} />
                ))}
              </div>
            </section>

            <section className="mt-8 rounded-3xl border border-violet-300/15 bg-gradient-to-br from-violet-950/50 via-[#171324] to-fuchsia-950/30 p-6 sm:p-9">
              <div className="max-w-xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-fuchsia-300">
                  The StagePass difference
                </p>
                <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
                  Why book with us?
                </h2>
              </div>
              <div className="mt-7 grid gap-6 sm:grid-cols-3">
                {REASONS.map(({ icon: Icon, title, text }) => (
                  <div key={title}>
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-300/20 bg-violet-300/10 text-violet-200">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 font-bold text-white">{title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-slate-400">{text}</p>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}

function SectionHeading({ eyebrow, title, action }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.19em] text-violet-300">
          {eyebrow}
        </p>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}

function EventSection({ id, eyebrow, title, events, onBook }) {
  return (
    <section id={id} className="py-7">
      <SectionHeading eyebrow={eyebrow} title={title} />
      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {events.map((event) => (
          <EventCard key={event.id} event={event} onBook={onBook} />
        ))}
      </div>
    </section>
  );
}
