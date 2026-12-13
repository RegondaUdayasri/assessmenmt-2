import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EventsDashboardPage } from "../pages/EventsDashboardPage";
import { bookingsApi, eventsApi } from "../services/api";

vi.mock("../services/api", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    eventsApi: {
      ...actual.eventsApi,
      list: vi.fn(),
      search: vi.fn(),
    },
    bookingsApi: {
      ...actual.bookingsApi,
      book: vi.fn(),
    },
  };
});

const FUTURE_DATE = new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString();

describe("EventsDashboardPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads upcoming events, supports search filtering, and books tickets", async () => {
    const user = userEvent.setup();
    const initialEvents = [
      {
        id: 10,
        event_code: "JAZZ-10",
        name: "Blue Note Jazz",
        venue: "Downtown Hall",
        category: "concert",
        date_time: FUTURE_DATE,
        ticket_price: 40,
        available_seats: 12,
      },
    ];
    eventsApi.list.mockResolvedValue({ data: initialEvents });
    eventsApi.search.mockResolvedValue({ data: initialEvents });
    bookingsApi.book.mockResolvedValue({
      data: { id: 99, event_id: 10, tickets: 2, total_price: 80, status: "confirmed" },
    });

    render(
      <MemoryRouter>
        <EventsDashboardPage />
      </MemoryRouter>
    );

    expect(await screen.findByText("Blue Note Jazz")).toBeInTheDocument();

    // Test search form
    await user.type(screen.getByLabelText(/Event Name/i), "Jazz");
    await user.click(screen.getByRole("button", { name: /Search/i }));
    await waitFor(() => {
      expect(eventsApi.search).toHaveBeenCalledWith(
        expect.objectContaining({ name: "Jazz" })
      );
    });

    // Test booking flow
    const qtyInput = screen.getByLabelText(/Tickets for Blue Note Jazz/i);
    await user.clear(qtyInput);
    await user.type(qtyInput, "2");
    await user.click(screen.getByRole("button", { name: /^Book$/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/Booked 2 ticket/i);
    expect(screen.getByText("10")).toBeInTheDocument();
  });

  it("filters events by a discovery category using the search API", async () => {
    const user = userEvent.setup();
    eventsApi.list.mockResolvedValue({ data: [] });
    eventsApi.search.mockResolvedValue({ data: [] });

    render(
      <MemoryRouter>
        <EventsDashboardPage />
      </MemoryRouter>
    );

    await user.click(await screen.findByRole("button", { name: /DJ Nights/i }));

    await waitFor(() => {
      expect(eventsApi.search).toHaveBeenCalledWith(
        expect.objectContaining({ category: "dj nights" })
      );
    });
  });
});

