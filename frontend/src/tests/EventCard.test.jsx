import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { EventCard } from "../components/EventCard";

const FUTURE_DATE = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();
const PAST_DATE = new Date(Date.now() - 24 * 3600 * 1000).toISOString();

function renderCard(eventOverrides = {}, onBook = vi.fn()) {
  const event = {
    id: 1,
    event_code: "ROCK-01",
    name: "Rock Fest",
    venue: "City Arena",
    category: "concert",
    date_time: FUTURE_DATE,
    ticket_price: 55,
    available_seats: 20,
    ...eventOverrides,
  };
  render(
    <MemoryRouter>
      <EventCard event={event} onBook={onBook} />
    </MemoryRouter>
  );
  return { event, onBook };
}

describe("EventCard", () => {
  it("renders event metadata and enables booking for upcoming available events", async () => {
    const user = userEvent.setup();
    const onBook = vi.fn().mockResolvedValue();
    const { event } = renderCard({}, onBook);

    expect(screen.getByText("Rock Fest")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Rock Fest event" })).toBeInTheDocument();
    expect(screen.getByText("City Arena")).toBeInTheDocument();
    expect(screen.getByText("20")).toBeInTheDocument();

    const qtyInput = screen.getByLabelText(/Tickets for Rock Fest/i);
    await user.clear(qtyInput);
    await user.type(qtyInput, "3");

    const bookBtn = screen.getByRole("button", { name: /^Book$/i });
    expect(bookBtn).toBeEnabled();
    await user.click(bookBtn);

    expect(onBook).toHaveBeenCalledWith(event, 3);
  });

  it("shows a branded fallback when an event image fails to load", () => {
    renderCard();

    fireEvent.error(screen.getByRole("img", { name: "Rock Fest event" }));

    expect(screen.getByText("StagePass")).toBeInTheDocument();
  });

  it("disables booking button when event is sold out", () => {
    renderCard({ available_seats: 0 });
    const btn = screen.getByRole("button", { name: /Sold Out/i });
    expect(btn).toBeDisabled();
  });

  it("disables booking button when event has already started", () => {
    renderCard({ date_time: PAST_DATE, available_seats: 15 });
    const btn = screen.getByRole("button", { name: /Event Started/i });
    expect(btn).toBeDisabled();
  });
});
