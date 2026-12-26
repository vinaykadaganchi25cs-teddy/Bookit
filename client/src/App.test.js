import { renderHook } from "@testing-library/react";
import { BookItProvider, useBookIt } from "./context/BookItContext";

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

test("a malformed booking collection falls back to demo data", () => {
  localStorage.setItem("bookit_civic_bookings_v2", "{}");
  const { result } = renderHook(useBookIt, { wrapper: BookItProvider });
  expect(result.current.bookings.length).toBeGreaterThan(0);
  expect(result.current.isAuthenticated).toBe(false);
});

test("blocked storage reads leave the portal signed out and usable", () => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("storage blocked");
  });
  const { result } = renderHook(useBookIt, { wrapper: BookItProvider });
  expect(result.current.isAuthenticated).toBe(false);
  expect(result.current.halls.length).toBeGreaterThan(0);
});
