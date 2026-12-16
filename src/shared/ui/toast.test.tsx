import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { toast, Toaster, useToastStore } from "./toast";

describe("toast", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    useToastStore.setState({ current: null });
  });

  it("announces the latest message and dismisses itself", () => {
    render(<Toaster />);
    act(() => toast({ title: "Saved", action: { label: "View", href: "/discoveries" } }));
    expect(screen.getByRole("status")).toHaveTextContent("Saved");
    expect(screen.getByRole("link", { name: "View" })).toHaveAttribute("href", "/discoveries");
    act(() => vi.advanceTimersByTime(4000));
    expect(useToastStore.getState().current).toBeNull();
  });
});
