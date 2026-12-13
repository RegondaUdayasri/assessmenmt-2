import { useState } from "react";

const IMAGES = [
  "photo-1470229722913-7c0e2dbbafd3",
  "photo-1501386761578-eac5c94b800a",
  "photo-1459749411175-04bf5292ceea",
  "photo-1516450360452-9312f5e86fc7",
  "photo-1506157786151-b8491531f063",
  "photo-1478737270239-2f02b77fc618",
  "photo-1492684223066-81342ee5ff30",
  "photo-1524368535928-5b5e00ddc76b",
  "photo-1507874457470-272b3c8d8ee2",
  "photo-1514525253161-7a46d19cd819",
  "photo-1503095396549-807759245b35",
  "photo-1511795409834-ef04bbd61622",
  "photo-1528605248644-14dd04022da1",
  "photo-1527529482837-4698179dc6ce",
  "photo-1516321318423-f06f85e504b3",
];

const DEMO_IMAGE_INDEX = {
  "NEON-001": 0,
  "MASQ-002": 3,
  "BOLLY-003": 9,
  "SUNSET-004": 2,
  "INDIE-005": 4,
  "RETRO-006": 6,
  "COMEDY-007": 10,
  "SPLASH-008": 7,
  "TECHNO-009": 8,
  "ACOUSTIC-010": 5,
  "CARNIVAL-011": 12,
  "CREATE-012": 14,
  "CITY-013": 1,
  "BAND-014": 11,
  "STARTUP-015": 13,
};

function imageForEvent(event) {
  const code = event.event_code || String(event.id || event.name || "stagepass");
  const index =
    DEMO_IMAGE_INDEX[code] ??
    [...code].reduce((total, character) => total + character.charCodeAt(0), 0) %
      IMAGES.length;
  return `https://images.unsplash.com/${IMAGES[index]}?auto=format&fit=crop&w=1200&q=85`;
}

export function EventArtwork({ event, className = "" }) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`overflow-hidden bg-gradient-to-br from-violet-950 via-fuchsia-950 to-slate-950 ${className}`}
    >
      {!failed && (
        <img
          src={imageForEvent(event)}
          alt={`${event.name} event`}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090912]/70 via-transparent to-white/5" />
      {failed && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-bold uppercase tracking-[0.3em] text-white/60">
            StagePass
          </span>
        </div>
      )}
    </div>
  );
}
