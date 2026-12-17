import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { StarIcon, ZoomInIcon } from "@/shared/icons";
import {
  AchievementBadge,
  Breadcrumb,
  Button,
  ButtonLink,
  Chip,
  Drawer,
  Dropdown,
  EmptyState,
  GlassPanel,
  HistoryTimeline,
  IconButton,
  MetaPill,
  MetricCard,
  Modal,
  ObjectCard,
  Pagination,
  ProgressRing,
  SectionHeader,
  SegmentedControl,
  Skeleton,
  Slider,
  StatCard,
  StatusPill,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Tooltip,
  TooltipProvider,
} from ".";

const options = [
  { value: "low", label: "Low" },
  { value: "high", label: "High" },
] as const;
type Quality = (typeof options)[number]["value"];

describe("Button", () => {
  it("does not submit forms and reports clicks", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Explore</Button>);
    const button = screen.getByRole("button", { name: "Explore" });
    expect(button).toHaveAttribute("type", "button");
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("stays focusable but inert while loading", async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Explore
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Explore" });
    await userEvent.tab();
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.keyboard("{Enter}");
    expect(onClick).not.toHaveBeenCalled();
  });

  it("renders navigation as a link", () => {
    render(<ButtonLink href="/universe">Enter</ButtonLink>);
    expect(screen.getByRole("link", { name: "Enter" })).toHaveAttribute("href", "/universe");
  });
});

describe("toggles", () => {
  it("IconButton exposes its label and pressed state", () => {
    render(<IconButton icon={ZoomInIcon} label="Labels" active />);
    expect(screen.getByRole("button", { name: "Labels", pressed: true })).toBeInTheDocument();
  });

  it("Chip exposes its pressed state", () => {
    render(<Chip selected>Planets</Chip>);
    expect(screen.getByRole("button", { name: "Planets", pressed: true })).toBeInTheDocument();
  });

  it("Switch toggles with the keyboard", async () => {
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="Sound" onCheckedChange={onCheckedChange} />);
    await userEvent.tab();
    await userEvent.keyboard(" ");
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });
});

describe("choices", () => {
  it("SegmentedControl changes value but never ends up empty", async () => {
    const onValueChange = vi.fn();
    function Example() {
      const [value, setValue] = useState<Quality>("low");
      return (
        <SegmentedControl<Quality>
          label="Quality"
          options={options}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            onValueChange(next);
          }}
        />
      );
    }
    render(<Example />);
    await userEvent.click(screen.getByRole("radio", { name: "High" }));
    await userEvent.click(screen.getByRole("radio", { name: "High" }));
    expect(onValueChange.mock.calls).toEqual([["high"]]);
    expect(screen.getByRole("radio", { name: "High" })).toBeChecked();
  });

  it("Tabs move with the arrow keys", async () => {
    render(
      <Tabs defaultValue="a">
        <TabsList aria-label="Example">
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
        <TabsContent value="a">Panel A</TabsContent>
        <TabsContent value="b">Panel B</TabsContent>
      </Tabs>,
    );
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Panel B");
  });

  it("Slider moves by one step", async () => {
    const onValueChange = vi.fn();
    render(
      <Slider label="Volume" value={40} step={5} valueText="40%" onValueChange={onValueChange} />,
    );
    const thumb = screen.getByRole("slider", { name: "Volume" });
    expect(thumb).toHaveAttribute("aria-valuetext", "40%");
    thumb.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenCalledWith(45);
  });

  it("Dropdown selects an option", async () => {
    const onValueChange = vi.fn();
    render(
      <Dropdown<Quality>
        label="Quality"
        options={options}
        value="low"
        onValueChange={onValueChange}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: /Quality\s*Low/ }));
    await userEvent.click(await screen.findByRole("menuitemradio", { name: "High" }));
    expect(onValueChange).toHaveBeenCalledWith("high");
  });

  it("Pagination marks the current page and disables the ends", async () => {
    const onPageChange = vi.fn();
    render(<Pagination page={1} pageCount={9} onPageChange={onPageChange} />);
    expect(screen.getByRole("button", { name: "1-sahifa" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("button", { name: "Oldingi sahifa" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Keyingi sahifa" }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});

describe("overlays", () => {
  it.each([
    ["Modal", Modal],
    ["Drawer", Drawer],
  ])("%s is a labelled dialog that closes with Escape", async (_name, Overlay) => {
    const onOpenChange = vi.fn();
    render(
      <Overlay open onOpenChange={onOpenChange} title="Andromeda">
        Content
      </Overlay>,
    );
    expect(screen.getByRole("dialog", { name: "Andromeda" })).toHaveTextContent("Content");
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("Tooltip appears on keyboard focus", async () => {
    render(
      <TooltipProvider>
        <Tooltip title="Triton" detail="Uncharted">
          <button type="button">Marker</button>
        </Tooltip>
      </TooltipProvider>,
    );
    await userEvent.tab();
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Triton");
  });
});

describe("ObjectCard", () => {
  it("is one link, and the favourite button is separate from it", async () => {
    const onToggle = vi.fn();
    render(
      <ObjectCard
        href="/planet/saturn"
        title="Saturn"
        description="A ringed giant."
        category="Planet"
        classification="Quyosh tizimi · Gaz giganti"
        status={{ tone: "explored", label: "Explored" }}
        artwork={{ src: "/assets/planets/hero.webp" }}
        favourite={{ active: true, onToggle }}
      />,
    );
    expect(screen.getByRole("link", { name: "Saturn" })).toHaveAttribute("href", "/planet/saturn");
    await userEvent.click(
      screen.getByRole("button", { name: "Saturn: sevimlilarga qoʻshish", pressed: true }),
    );
    expect(onToggle).toHaveBeenCalledOnce();
  });
});

describe("display components", () => {
  it("label their data", () => {
    render(
      <>
        <StatusPill tone="explored">Explored</StatusPill>
        <MetaPill label="Status" value="Locked" />
        <MetricCard label="Diameter" value="18,140" unit="km" progress={62} />
        <StatCard label="Moons" value="11" />
        <ProgressRing label="Charted" value={140} />
        <GlassPanel>Panel</GlassPanel>
        <Skeleton />
        <AchievementBadge name="Deep Explorer" icon={StarIcon} unlocked={false} progress={42} />
        <EmptyState icon={StarIcon} title="No signal" description="Nothing here." />
        <SectionHeader id="title" index="01" overline="Map" title="Routes" />
        <HistoryTimeline events={[{ date: "2291", title: "Detection", description: "A pulse." }]} />
      </>,
    );
    expect(screen.getByRole("progressbar", { name: "Diameter" })).toHaveAttribute(
      "aria-valuenow",
      "62",
    );
    expect(screen.getByRole("progressbar", { name: "Charted" })).toHaveAttribute(
      "aria-valuenow",
      "100",
    );
    expect(screen.getByText("YOPIQ · 42%")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Routes", level: 2 })).toHaveAttribute(
      "id",
      "title",
    );
    expect(screen.getByRole("listitem")).toHaveTextContent("Detection");
  });

  it("Breadcrumb marks the current page", () => {
    render(<Breadcrumb items={[{ label: "NEXUS", href: "/" }, { label: "Andromeda" }]} />);
    const navigation = screen.getByRole("navigation", { name: "Sahifa yoʻli" });
    expect(within(navigation).getByText("Andromeda")).toHaveAttribute("aria-current", "page");
  });
});
