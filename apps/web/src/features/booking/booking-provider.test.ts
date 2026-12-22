// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import type { ComponentProps } from "react";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { dictionary } from "@/content/dictionary";
import { BookButton } from "./book-button";
import { BookingProvider } from "./booking-provider";

const { booking, common } = dictionary.en;

beforeAll(async () => {
  // Compiled up front, which can take longer than the queries below wait.
  await import("./booking-session");
  // Not every DOM implementation opens modal dialogs.
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
});
afterEach(() => {
  cleanup();
  vi.doUnmock("./booking-session");
  vi.resetModules();
});

function renderButton(): void {
  const button: ComponentProps<typeof BookButton> = {
    className: "",
    serviceId: "womens-cut",
    children: "Reserve",
  };
  const provider: ComponentProps<typeof BookingProvider> = {
    locale: "en",
    text: booking,
    common,
    children: createElement(BookButton, button),
  };
  render(createElement(BookingProvider, provider));
}

it("opens on the stylist step from the first press, and keeps the draft when reopened", async () => {
  renderButton();
  expect(screen.queryByRole("dialog")).toBeNull();
  fireEvent.click(screen.getByText("Reserve"));
  fireEvent.click(await screen.findByText("Temuulen"));
  fireEvent.click(screen.getByLabelText(booking.close));
  expect(screen.queryByText("Temuulen")).toBeNull();
  fireEvent.click(screen.getByText("Reserve"));
  const option = screen.getByText("Temuulen").closest("button");
  expect(option?.getAttribute("aria-pressed")).toBe("true");
});

it("says so when the panel cannot be downloaded", async () => {
  vi.doMock("./booking-session", () => {
    throw new Error("offline");
  });
  renderButton();
  fireEvent.click(screen.getByText("Reserve"));
  expect(await screen.findByText(booking.notices.network)).toBeTruthy();
});
