import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../context/AuthContext";
import { LoginPage } from "../pages/LoginPage";
import { RegisterPage } from "../pages/RegisterPage";
import { authApi } from "../services/api";

vi.mock("../services/api", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    authApi: {
      register: vi.fn(),
      login: vi.fn(),
      me: vi.fn(),
    },
  };
});

describe("Auth pages", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("displays an error alert when login fails", async () => {
    const user = userEvent.setup();
    authApi.login.mockRejectedValue({
      response: { data: { detail: "Invalid email or password." } },
    });

    render(
      <MemoryRouter>
        <AuthProvider>
          <LoginPage />
        </AuthProvider>
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/Email address/i), "alice@example.com");
    await user.type(screen.getByLabelText(/Password/i), "WrongPass1");
    await user.click(screen.getByRole("button", { name: /Sign in/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid email or password."
    );
  });

  it("allows the login password to be shown and hidden", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <AuthProvider>
          <LoginPage />
        </AuthProvider>
      </MemoryRouter>
    );

    const password = screen.getByLabelText(/Password/i);
    expect(password).toHaveAttribute("type", "password");
    await user.click(screen.getByRole("button", { name: "Show" }));
    expect(password).toHaveAttribute("type", "text");
    await user.click(screen.getByRole("button", { name: "Hide" }));
    expect(password).toHaveAttribute("type", "password");
  });

  it("submits valid registration details", async () => {
    const user = userEvent.setup();
    authApi.register.mockResolvedValue({
      data: { id: 1, email: "bob@example.com", full_name: "Bob", role: "user" },
    });

    render(
      <MemoryRouter>
        <AuthProvider>
          <RegisterPage />
        </AuthProvider>
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/Full name/i), "Bob Smith");
    await user.type(screen.getByLabelText(/Email address/i), "bob@example.com");
    await user.type(screen.getByLabelText(/Password/i), "StrongPass123");
    await user.click(screen.getByRole("button", { name: /Create account/i }));

    expect(authApi.register).toHaveBeenCalledWith({
      full_name: "Bob Smith",
      email: "bob@example.com",
      password: "StrongPass123",
    });
  });
});

