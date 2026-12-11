/** A project's id doubles as its `data-assemble` key on the table. */
export type ProjectId = string;
export type PhotoId = string;
export type FragmentId = string;

/** Where a project stands. Descriptive, not a required progression. */
export type ProjectState = "seed" | "experiment" | "in-progress" | "shipped" | "shelved";

export const PROJECT_STATE_LABEL: Record<ProjectState, string> = {
  seed: "Seed",
  experiment: "Experiment",
  "in-progress": "In progress",
  shipped: "Shipped",
  shelved: "Shelved",
};

/** The pastel sheet an object sits on. */
export type Sheet = "brick" | "sage" | "blue" | "lavender" | "paper";

/**
 * How much of the table's 12 columns an object takes. Size reflects the object's
 * role in the composition, not its importance.
 */
export type ObjectWidth = "full" | "wide" | "print" | "medium" | "narrow" | "slim";

export type MediaOrientation = "portrait" | "landscape" | "square";

export type ProjectMedia = {
  src: string;
  alt: string;
  /** Full sentence shown under the screenshot stage. */
  caption: string;
  /** Short label for the screenshot switcher button. */
  shortLabel?: string;
  /** Drives the dialog stage height so portrait phone screens stay readable. */
  orientation?: MediaOrientation;
};

export type Project = {
  id: ProjectId;
  title: string;
  label: string;
  /** Short mono topline name, e.g. "Finance app". */
  tag: string;
  state: ProjectState;
  /** Free-text status in my own words, shown in the Notes dialog and X-Ray. */
  status: string;
  /** Month/year last touched, shown quietly in Notes. */
  updated?: string;
  version?: string;
  /** The line in the object's footer. */
  footnote?: string;
  sheet?: Sheet;
  summary: string;
  makingNote: string;
  storySlug?: string;
  /** X-Ray's making-of log: a few short lines on how it was built, what broke, what changed. */
  makingOf?: string[];
  liveUrl?: string;
  liveLabel?: string;
  media?: ProjectMedia[];
};

export type VersusMatch = {
  id: string;
  winners: string;
  runnersUp: string;
  winnerScore: number;
  runnerUpScore: number;
  label: string;
};

export type VersusRanking = {
  rank: number;
  delta: string;
  deltaDirection: "up" | "down";
  name: string;
  played: number;
  won: number;
  lost: number;
  elo: number;
};

export type PhotoStudy = {
  id: PhotoId;
  tag: string;
  src: string;
  alt: string;
  frameLabel: string;
  specLabel: string;
  title: string;
  caption: string;
  isPlaceholder: boolean;
  /** Shown once if `isPlaceholder` is true. */
  disclosure: string;
};

export type SalareadViewId = "past" | "present" | "future";

export type SalareadView = {
  id: SalareadViewId;
  label: string;
  src: string;
  alt: string;
  callout: string;
};

export type MetroStation = {
  name: string;
  code: string;
  x: number;
};

export type TableFragment = {
  id: FragmentId;
  quote: string;
  noteSubtitle: string;
};

export type NotebookEntry = {
  id: string;
  kind: "Reflection" | "Build log";
  title: string;
  excerpt: string;
  updated?: string;
  draft?: boolean;
  /** Table objects discussed in this note, linked directly from the preview. */
  relatedProjectIds?: ProjectId[];
};

export const versusMatches: VersusMatch[] = [
  {
    id: "m1",
    winners: "Hazwan & Alif",
    runnersUp: "Ammar & Mirza",
    winnerScore: 21,
    runnerUpScore: 16,
    label: "Final · Doubles",
  },
  {
    id: "m2",
    winners: "Mujahid & Nadia",
    runnersUp: "Shazwan & Hidayat",
    winnerScore: 21,
    runnerUpScore: 16,
    label: "Final · Doubles",
  },
  {
    id: "m3",
    winners: "Mujahid & Shazwan",
    runnersUp: "Nadia & Hidayat",
    winnerScore: 21,
    runnerUpScore: 14,
    label: "Final · Doubles",
  },
];

export const versusRankings: VersusRanking[] = [
  { rank: 1, delta: "↑2", deltaDirection: "up", name: "Afiqah", played: 50, won: 38, lost: 12, elo: 1700 },
  { rank: 2, delta: "↓1", deltaDirection: "down", name: "Isha", played: 33, won: 24, lost: 9, elo: 1640 },
  { rank: 3, delta: "↓1", deltaDirection: "down", name: "Suraya", played: 21, won: 15, lost: 6, elo: 1626 },
  { rank: 4, delta: "↓2", deltaDirection: "down", name: "Ammar", played: 40, won: 27, lost: 13, elo: 1624 },
];

export const photoById: Record<PhotoId, PhotoStudy> = {
  annapurna: {
    id: "annapurna",
    tag: "Camera roll",
    src: "/images/annapurna-trail.jpg",
    alt: "Three hikers walking down a mountain trail beneath the snow-covered Annapurna massif.",
    frameLabel: "Annapurna",
    specLabel: "GR IIIx · 50mm",
    title: "Annapurna massif",
    caption: "Among mountains and still water, the vastness makes my presence feel small, almost insignificant.",
    isPlaceholder: false,
    disclosure: "",
  },
};

export const photos: PhotoStudy[] = Object.values(photoById);
export const photoStudy: PhotoStudy = photoById.annapurna;

export const salareadViews: SalareadView[] = [
  {
    id: "past",
    label: "Past",
    src: "/images/salaread/past-dark.png",
    alt: "Salaread Past screen showing monthly spend breakdown and daily spend calendar heatmap.",
    callout: "daily spend heatmap",
  },
  {
    id: "present",
    label: "Present",
    src: "/images/salaread/present-dark.png",
    alt: "Salaread Present screen showing RM 192.50 safe to spend today and bills breakdown.",
    callout: "safe-to-spend model",
  },
  {
    id: "future",
    label: "Future",
    src: "/images/salaread/future-dark.png",
    alt: "Salaread Future screen showing RM 5,080 after fixed bills and payday balance projection curve.",
    callout: "payday cash floor",
  },
];

export const metroStations: MetroStation[] = [
  { name: "KL SENTRAL", code: "KJ15", x: 34 },
  { name: "MASJID JAMEK", code: "KJ13", x: 154 },
  { name: "DANG WANGI", code: "KJ12", x: 274 },
  { name: "DAMAI", code: "KJ08", x: 386 },
];

export const fragmentById: Record<FragmentId, TableFragment> = {
  "table-rule": {
    id: "table-rule",
    quote: "Small things are worth keeping visible—not everything needs to become a product.",
    noteSubtitle: "Table rule",
  },
};

export const fragments: TableFragment[] = Object.values(fragmentById);
export const tableFragment: TableFragment = fragmentById["table-rule"];

export const tableUpdated = "Dec 2026";

export const projectById: Record<string, Project> = {
  versus: {
    id: "versus",
    storySlug: "versus",
    title: "Versus",
    label: "Badminton league & Elo tracker",
    tag: "Badminton league",
    state: "shipped",
    updated: "Dec 2026",
    footnote: "Built fast in Cursor — used on court weekly",
    sheet: "brick",
    status: "Out in the world",
    summary: "Tracks our badminton group's weekly doubles matches, pairings, and Elo leaderboard—built for friends and used on court.",
    makingNote: "My first fast build with Cursor. Getting it working quickly was the easy part; watching real games expose edge cases taught me why software design matters just as much as speed.",
    makingOf: [
      "Built in Cursor for my badminton group, when AI-assisted coding was new.",
      "Friends used it on court, and watching it break made it personal.",
      "Fast to build, but speed didn't replace design, robustness or maintainability.",
    ],
    media: [
      {
        src: "/images/versus/02-matches.png",
        alt: "Versus recent doubles matches screen.",
        caption: "Recent doubles match logs",
        shortLabel: "Matches",
        orientation: "portrait",
      },
      {
        src: "/images/versus/01-leaderboard.png",
        alt: "Versus Elo ranking leaderboard screen.",
        caption: "Live group Elo leaderboard",
        shortLabel: "Leaderboard",
        orientation: "portrait",
      },
      {
        src: "/images/versus/03-player-stats.png",
        alt: "Versus player Elo progression chart for Afiqah reaching 1700 Elo.",
        caption: "All-time Elo rating progression",
        shortLabel: "Elo chart",
        orientation: "portrait",
      },
    ],
  },
  salaread: {
    id: "salaread",
    title: "Salaread",
    label: "Salary-cycle finance app (formerly FinPulse)",
    tag: "Finance app",
    state: "in-progress",
    updated: "Dec 2026",
    version: "v0.4",
    sheet: "sage",
    status: "In the making",
    summary: "A personal finance app built around paydays—splitting your month into Past spend, Present safe-to-spend, and Future cash floor.",
    makingNote: "Previously called FinPulse. With Claude, I slowed down on purpose: scoping product decisions, data modeling, and clear issues before writing implementation code.",
    makingOf: [
      "My finance tools felt fragmented, so I started one that works for me.",
      "Run like a small product: requirements, issues, and AI as a collaborator.",
      "Still unfolding. The Past, Present and Future screens are where it stands now.",
    ],
    media: salareadViews.map((view) => ({
      src: view.src,
      alt: view.alt,
      caption: `${view.label} view — ${view.callout}`,
      shortLabel: view.label,
      orientation: "portrait" as const,
    })),
  },
  metro: {
    id: "metro",
    title: "KL Metro Typing",
    label: "Klang Valley rail typing game",
    tag: "Weekend toy",
    state: "experiment",
    updated: "Dec 2026",
    footnote: "Live at kl-metro-typing.vercel.app",
    sheet: "blue",
    status: "Weekend experiment",
    summary: "A typing toy built on top of the Klang Valley rail map—clear station dispatches and crowd surges across the Kelana Jaya and Monorail lines.",
    makingNote: "Started as a weekend experiment turning a transit map I see every week into a quick browser game with verifiable run cards.",
    makingOf: [
      "Took typing practice and set it on the Klang Valley LRT.",
      "No need to justify it as a serious product. It's a toy, and that's enough.",
      "The table holds a four-station miniature. The full game is live on Vercel.",
    ],
    liveUrl: "https://kl-metro-typing.vercel.app",
    liveLabel: "Play kl-metro-typing.vercel.app",
    media: [
      {
        src: "/images/kl-metro-typing/kj-evening-peak.png",
        alt: "KL-Metro Typing gameplay showing evening peak Kelana Jaya line dispatch at Masjid Jamek.",
        caption: "Shift 1 evening peak — KJ line dispatch",
        shortLabel: "KJ peak",
        orientation: "landscape",
      },
      {
        src: "/images/kl-metro-typing/quick-run-card.png",
        alt: "KL-Metro Typing Quick Run share card showing 18 stations in 30 seconds at 70 WPM.",
        caption: "Quick Run verified result card (70 WPM · 18 stations)",
        shortLabel: "Run card",
        orientation: "square",
      },
    ],
  },
  website: {
    id: "website",
    title: "This website",
    label: "Built & rearranged in public",
    tag: "Meta",
    state: "in-progress",
    updated: "Dec 2026",
    version: "v0.2",
    footnote: "Still rearranging",
    sheet: "lavender",
    status: "Always a work in progress",
    summary: "My personal workbench on the web—part warm table for real artifacts, part X-Ray teardown underneath, and a quieter notebook below.",
    makingNote: "A sandbox for typography, interaction craft, and documenting work without waiting for a polished case study.",
    makingOf: [
      "Began as a warm paper table of projects, set by a drawn entrance.",
      "Added X-Ray: Three.js particle specimens, then a teardown of the shuttlecock.",
      "Broke: a double-click to skip the teardown fell through to the stage. Fixed.",
      "Swapped “The workshop.” for my name, and promo art for real screens.",
    ],
  },
};

export const projects: Project[] = Object.values(projectById);

/** One thing laid on the table. */
export type TableItem =
  | { kind: "project"; id: ProjectId; width: ObjectWidth }
  | { kind: "photo"; id: PhotoId; width: ObjectWidth }
  | { kind: "note"; id: FragmentId; width: ObjectWidth };

/**
 * The table, in order. Objects fill the 12-column grid left to right and wrap
 * onto a new row when the next one doesn't fit. The entrance plan, the X-Ray
 * teardown and the wireframe tile are all drawn from this list.
 *
 * A project left out of this list is still on the bench: it sits in the
 * "Also on the bench" strip below the table.
 */
export const table: TableItem[] = [
  { kind: "project", id: "versus", width: "wide" },
  { kind: "photo", id: "annapurna", width: "print" },
  { kind: "project", id: "salaread", width: "narrow" },
  { kind: "project", id: "metro", width: "medium" },
  { kind: "project", id: "website", width: "slim" },
  { kind: "note", id: "table-rule", width: "full" },
];

export const notebookEntries: NotebookEntry[] = [
  {
    id: "three-projects",
    kind: "Reflection",
    title: "Three projects, three ways of building with AI.",
    excerpt: "Moving from shipping Versus fast in Cursor to slowing down and scoping Salaread properly—what broke when I skipped design, and what changed when I didn't.",
    updated: "Dec 2026",
    draft: true,
    relatedProjectIds: ["versus", "salaread", "metro"],
  },
  {
    id: "putting-things-together",
    kind: "Reflection",
    title: "On the enjoyment of putting things together: LEGO and software engineering.",
    excerpt: "Why snapping small, well-shaped pieces into place still feels like the best part of engineering.",
    updated: "Dec 2026",
    draft: true,
  },
  {
    id: "unfinished-things",
    kind: "Build log",
    title: "Making room for unfinished things.",
    excerpt: "Why a personal site shouldn't wait until a project has a case study, a launch post, and polished screenshots.",
    updated: "Dec 2026",
    draft: true,
  },
];
