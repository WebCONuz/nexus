"use client";

import { useState, type ReactNode } from "react";
import { getAsset } from "@/shared/config/assets";
import * as icons from "@/shared/icons";
import { ArrowRightIcon, PlanetIcon, SearchIcon, StarIcon, ZoomInIcon } from "@/shared/icons";
import {
  AchievementBadge,
  BottomSheet,
  Breadcrumb,
  Button,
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
  ObjectCardSkeleton,
  Pagination,
  ProgressBar,
  ProgressRing,
  SectionHeader,
  SegmentedControl,
  Slider,
  StatCard,
  StatusPill,
  StatusTag,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  toast,
  Tooltip,
  type StatusTone,
} from "@/shared/ui";

const tones: StatusTone[] = [
  "explored",
  "partial",
  "restricted",
  "uncharted",
  "new-signal",
  "neutral",
  "filter",
  "info",
];
const typeStyles = [
  "type-display-l",
  "type-h1",
  "type-h2",
  "type-h3",
  "type-h4",
  "type-card-title",
  "type-body-l",
  "type-body-m",
  "type-body-s",
  "type-label-m",
  "type-label-s",
  "type-overline",
  "type-data-l",
  "type-data-m",
  "type-data-s",
];
const qualityOptions = ["Low", "Medium", "High", "Ultra"].map((label) => ({ value: label, label }));
const iconEntries = Object.entries(icons).flatMap(([name, Component]) =>
  name.endsWith("Icon") ? [{ name, Component: Component as icons.Icon }] : [],
);

export function Gallery() {
  const [quality, setQuality] = useState("High");
  const [volume, setVolume] = useState(40);
  const [page, setPage] = useState(5);
  const [chip, setChip] = useState(true);
  const [favourite, setFavourite] = useState(false);
  const [overlay, setOverlay] = useState<"modal" | "drawer" | "sheet" | null>(null);

  const card = {
    href: "#",
    title: "Yer",
    description: "Quyoshdan uchinchi sayyora va hayot borligi maʼlum boʻlgan yagona joy.",
    category: "Sayyora",
    categoryIcon: <PlanetIcon size={12} />,
    classification: "Somon yoʻli · Quyosh tizimi",
    coordinates: "1 a.b.",
    status: { tone: "explored", label: "Oʻrganilgan" },
    artwork: getAsset("hero2"),
    favourite: { active: favourite, onToggle: () => setFavourite(!favourite) },
  } as const;
  const overlayProps = (name: NonNullable<typeof overlay>) => ({
    open: overlay === name,
    onOpenChange: (open: boolean) => setOverlay(open ? name : null),
    title: "Yer",
  });

  return (
    <main id="main" className="page-container space-y-16 py-20">
      <h1 className="type-h1">UI gallery</h1>

      <Group title="Typography">
        <div className="w-full space-y-4">
          {typeStyles.map((style) => (
            <p key={style} className={style}>
              {style.replace("type-", "")} — Oʻrganilgan koinot: 4 ʻOumuamua, maʼlumot
            </p>
          ))}
        </div>
      </Group>

      <Group title="Icons">
        {iconEntries.map(({ name, Component }) => (
          <Component key={name} size={24} label={name} className="text-ink-secondary" />
        ))}
      </Group>

      {(["light", "glass", "indigo"] as const).map((variant) => (
        <Group key={variant} title={`Button · ${variant}`}>
          <Button variant={variant} icon={ArrowRightIcon}>
            Begin exploration
          </Button>
          <Button variant={variant}>No icon</Button>
          <Button variant={variant} size="sm">
            Small
          </Button>
          <Button variant={variant} loading>
            Loading
          </Button>
          <Button variant={variant} disabled icon={ArrowRightIcon}>
            Disabled
          </Button>
        </Group>
      ))}

      <Group title="Icon button">
        <IconButton icon={ZoomInIcon} label="Default" />
        <IconButton icon={ZoomInIcon} label="Active" active />
        <IconButton icon={ZoomInIcon} label="Disabled" disabled />
        <IconButton icon={ZoomInIcon} label="Ghost" variant="ghost" />
        <IconButton icon={ZoomInIcon} label="Small" size="sm" />
      </Group>

      <Group title="Pills and tags">
        {tones.map((tone) => (
          <StatusPill key={tone} tone={tone}>
            {tone}
          </StatusPill>
        ))}
        {tones.map((tone) => (
          <StatusTag key={tone} tone={tone}>
            {tone}
          </StatusTag>
        ))}
        <MetaPill tone="explored" label="System status" value="Voyager 1 · 1 yorugʻlik kuni" />
      </Group>

      <Group title="Controls">
        <SegmentedControl
          label="Quality"
          options={qualityOptions}
          value={quality}
          onValueChange={setQuality}
        />
        <Dropdown
          label="Quality"
          options={qualityOptions}
          value={quality}
          onValueChange={setQuality}
        />
        <Chip selected={chip} count="12" onClick={() => setChip(!chip)}>
          Planets
        </Chip>
        <Chip disabled>Disabled</Chip>
        <Switch aria-label="On" defaultChecked />
        <Switch aria-label="Off" />
        <Switch aria-label="Disabled" disabled />
        <Slider
          label="Volume"
          value={volume}
          onValueChange={setVolume}
          valueText={`${volume}%`}
          className="w-60"
        />
        <Tooltip title="Triton" detail="Voyager 2 · 1989">
          <Button variant="glass" size="sm">
            Hover for tooltip
          </Button>
        </Tooltip>
      </Group>

      <Group title="Tabs">
        <Tabs defaultValue="planets" className="w-full">
          <TabsList aria-label="Example">
            <TabsTrigger value="planets" count="6,118">
              Planets
            </TabsTrigger>
            <TabsTrigger value="moons">Moons</TabsTrigger>
            <TabsTrigger value="artifacts" disabled>
              Artifacts
            </TabsTrigger>
          </TabsList>
          <TabsContent value="planets" className="pt-4 type-body-s">
            Planets panel
          </TabsContent>
          <TabsContent value="moons" className="pt-4 type-body-s">
            Moons panel
          </TabsContent>
        </Tabs>
      </Group>

      <Group title="Overlays">
        <Button size="sm" variant="glass" onClick={() => setOverlay("modal")}>
          Modal
        </Button>
        <Button size="sm" variant="glass" onClick={() => setOverlay("drawer")}>
          Drawer
        </Button>
        <Button size="sm" variant="glass" onClick={() => setOverlay("sheet")}>
          Bottom sheet
        </Button>
        <Button
          size="sm"
          variant="glass"
          onClick={() =>
            toast({
              title: "Yer kashfiyotlarimga qoʻshildi",
              description: "Jurnalga yozildi",
              action: { label: "View", href: "/discoveries" },
            })
          }
        >
          Toast
        </Button>
        <Modal {...overlayProps("modal")} description="Toshli sayyora.">
          <p className="p-6 type-body-m">Modal content</p>
        </Modal>
        <Drawer {...overlayProps("drawer")} footer={<Button fullWidth>Explore details</Button>}>
          <p className="p-8 type-body-m">Drawer content</p>
        </Drawer>
        <BottomSheet {...overlayProps("sheet")}>
          <p className="type-body-m">Drag the handle between peek, half and full.</p>
        </BottomSheet>
      </Group>

      <Group title="Object card">
        <ObjectCard {...card} layout="fixed" />
        <ObjectCard {...card} layout="fixed" selected />
        <ObjectCard
          {...card}
          layout="fixed"
          isNew
          favourite={undefined}
          status={{ tone: "restricted", label: "Restricted" }}
        />
        <ObjectCardSkeleton className="w-70.5" />
      </Group>

      <Group title="Data">
        <MetricCard
          label="Diameter"
          value="12 756"
          unit="km"
          progress={62}
          note="= 1 Yer diametri"
          className="w-72"
        />
        <StatCard label="Visited galaxies" value="3 / 4" note="1 tasi qoldi" className="w-60" />
        <ProgressRing value={71} label="Somon yoʻli">
          <span className="type-data-m">71%</span>
        </ProgressRing>
        <ProgressBar value={34} label="Andromeda" className="w-60" />
        <AchievementBadge
          name="Yulduz sayyohi"
          requirement="50 ta obyekt sahifasini ochish"
          icon={StarIcon}
          unlocked
        />
        <AchievementBadge name="Chuqur koinot" icon={StarIcon} unlocked={false} progress={42} />
      </Group>

      <Group title="Navigation and layout">
        <Breadcrumb
          items={[
            { label: "NEXUS", href: "/universe" },
            { label: "Somon yoʻli", href: "/galaxy/somon-yoli" },
            { label: "Quyosh tizimi" },
          ]}
        />
        <Pagination page={page} pageCount={992} onPageChange={setPage} />
        <GlassPanel className="p-6">Glass panel</GlassPanel>
        <GlassPanel strength="strong" radius="2xl" className="p-6">
          Strong glass panel
        </GlassPanel>
        <SectionHeader
          index="01"
          overline="Section header"
          title="Somon yoʻli xaritasi"
          className="w-full"
        />
        <HistoryTimeline
          className="w-full"
          events={[
            {
              date: "1964",
              title: "Relikt nurlanish",
              description: "Penzias va Uilson uni tasodifan topdi.",
            },
            { date: "1977", title: "Voyager 1", description: "Kosmik apparat yoʻlga chiqdi." },
          ]}
        />
        <EmptyState
          icon={SearchIcon}
          title="No signal"
          description="Nothing in the archive matches that name."
          className="w-full"
        />
      </Group>
    </main>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-6 border-b border-line-subtle pb-3 type-overline text-ink-muted">
        {title}
      </h2>
      <div className="flex flex-wrap items-center gap-5">{children}</div>
    </section>
  );
}
