import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MyBookingsPage } from "../pages/MyBookingsPage";
import { bookingsApi } from "../services/api";

vi.mock("../services/api", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    bookingsApi: {
      ...actual.bookingsApi,
      myBookings: vi.fn(),
      cancel: vi.fn(),
    },
  };
});

const FUTURE_DATE = new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString();
const PAST_DATE = new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString();

describe("MyBookingsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows Cancel only for upcoming confirmed bookings and updates on cancel", async () => {
    const user = userEvent.setup();
    bookingsApi.myBookings.mockResolvedValue({
      data: [
        {
          id: 1,
          user_id: 2,
          event_id: 10,
          tickets: 2,
          total_price: 90,
          booked_at: new Date().toISOString(),
          status: "confirmed",
          event: {
            id: 10,
            event_code: "UP-1",
            name: "Upcoming Concert",
            venue: "Main Stage",
            category: "concert",
            date_time: FUTURE_DATE,
            ticket_price: 45,
            available_seats: 50,
          },
        },
        {
          id: 2,
          user_id: 2,
          event_id: 11,
          tickets: 1,
          total_price: 30,
          booked_at: new Date().toISOString(),
          status: "confirmed",
          event: {
            id: 11,
            event_code: "OLD-1",
            name: "Started Show",
            venue: "Old Hall",
            category: "theatre",
            date_time: PAST_DATE,
            ticket_price: 30,
            available_seats: 10,
          },
        },
      ],
    });
    bookingsApi.cancel.mockResolvedValue({
      data: { id: 1, status: "cancelled" },
    });

    render(
      <MemoryRouter>
        <MyBookingsPage />
      </MemoryRouter>
    );

    expect(await screen.findByText("Upcoming Concert")).toBeInTheDocument();
    expect(screen.getByText("Started Show")).toBeInTheDocument();

    const cancelButtons = screen.getAllByRole("button", { name: /^Cancel$/i });
    expect(cancelButtons).toHaveLength(1);

    await user.click(cancelButtons[0]);
    expect(bookingsApi.cancel).toHaveBeenCalledWith(1);
    expect(await screen.findByRole("alert")).toHaveTextContent(/cancelled/i);
  });
});

