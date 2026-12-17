import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { content } from "@/shared/content";
import { messages } from "@/shared/i18n";
import { GlossaryScope } from "./glossary-scope";
import { GlossaryText, Izoh } from "./izoh";
import { TooltipProvider } from "./tooltip";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

const renderPage = (page: React.ReactNode) =>
  render(
    <TooltipProvider>
      <GlossaryScope>{page}</GlossaryScope>
    </TooltipProvider>,
  );

describe("Izoh", () => {
  it("marks a term only the first time it is used", () => {
    renderPage(
      <>
        <p>
          <Izoh term="ppm">ppm</Izoh>
        </p>
        <p>
          <Izoh term="ppm">ppm</Izoh>
        </p>
      </>,
    );
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it("opens on focus with the text of the glossary, and closes with Escape", () => {
    renderPage(<Izoh term="ppm">ppm</Izoh>);
    const trigger = screen.getByRole("button");
    act(() => trigger.focus());
    const tooltip = screen.getByRole("tooltip");
    expect(tooltip.textContent).toContain("425");
    expect(trigger.getAttribute("aria-describedby")).toBe(tooltip.id);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(trigger.getAttribute("aria-describedby")).toBeNull();
  });

  it("finds its terms inside running text, whatever their ending", () => {
    renderPage(
      <GlossaryText>Ekzosayyorada titan oksidi. Boshqa ekzosayyora. 4 mln M☉.</GlossaryText>,
    );
    expect(screen.getAllByRole("button").map(({ textContent }) => textContent)).toEqual([
      "Ekzosayyora",
      "M☉",
    ]);
  });

  it("knows only terms that the glossary has", () => {
    const terms = new Set(content.glossary.map(({ term }) => term));
    const { marks, sources } = messages.glossary;
    for (const term of [...Object.values(marks), ...Object.keys(sources)]) {
      expect(terms).toContain(term);
    }
  });
});
