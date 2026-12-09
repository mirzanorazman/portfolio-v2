export type ProjectId = "versus" | "salaread" | "metro" | "website";

export type ProjectMedia = {
  src: string;
  alt: string;
  caption: string;
};

export type Project = {
  id: ProjectId;
  title: string;
  label: string;
  status: string;
  summary: string;
  makingNote: string;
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
  src: string;
  alt: string;
  frameLabel: string;
  specLabel: string;
  title: string;
  caption: string;
  isPlaceholder: boolean;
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
  quote: string;
  noteTitle: string;
  noteSubtitle: string;
};

export type NotebookEntry = {
  id: string;
  kind: "Reflection" | "Build log";
  title: string;
  excerpt: string;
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

export const photoStudy: PhotoStudy = {
  src: "/images/photo-study.svg",
  alt: "Illustration study of warm concrete buildings, deep shadows, and a pale blue sky.",
  frameLabel: "FRAME 04 / KL WALK",
  specLabel: "35MM",
  title: "Afternoon shadows",
  caption: "An illustration study holding space for a real photograph—light, concrete lines, and the in-between.",
  isPlaceholder: true,
  disclosure: "Placeholder study",
};

export const salareadViews: SalareadView[] = [
  {
    id: "past",
    label: "Past",
    src: encodeURI("/images/salaread/Past · Dark@2x.png"),
    alt: "Salaread Past screen showing monthly spend breakdown and daily spend calendar heatmap.",
    callout: "daily spend heatmap",
  },
  {
    id: "present",
    label: "Present",
    src: encodeURI("/images/salaread/Present · Dark@2x.png"),
    alt: "Salaread Present screen showing RM 192.50 safe to spend today and bills breakdown.",
    callout: "safe-to-spend model",
  },
  {
    id: "future",
    label: "Future",
    src: encodeURI("/images/salaread/Future · Dark@2x.png"),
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

export const tableFragment: TableFragment = {
  quote: "Small things are worth keeping visible—not everything needs to become a product.",
  noteTitle: "Note #06",
  noteSubtitle: "Table rule",
};

export const projectById: Record<ProjectId, Project> = {
  versus: {
    id: "versus",
    title: "Versus",
    label: "Badgerminton league & Elo tracker",
    status: "Out in the world",
    summary: "Tracks our badminton group's weekly doubles matches, pairings, and Elo leaderboard—built for friends and used on court.",
    makingNote: "My first fast build with Cursor. Getting it working quickly was the easy part; watching real games expose edge cases taught me why software design matters just as much as speed.",
    media: [
      {
        src: "/images/versus/02-matches.png",
        alt: "Versus: Badgerminton recent doubles matches screen.",
        caption: "Recent Badgerminton doubles match logs",
      },
      {
        src: "/images/versus/01-leaderboard.png",
        alt: "Versus: Badgerminton Elo ranking leaderboard screen.",
        caption: "Live group Elo leaderboard",
      },
      {
        src: "/images/versus/03-player-stats.png",
        alt: "Versus player Elo progression chart for Afiqah reaching 1700 Elo.",
        caption: "All-time Elo rating progression",
      },
    ],
  },
  salaread: {
    id: "salaread",
    title: "Salaread",
    label: "Salary-cycle finance app (formerly FinPulse)",
    status: "In the making",
    summary: "A personal finance app built around paydays—splitting your month into Past spend, Present safe-to-spend, and Future cash floor.",
    makingNote: "Previously called FinPulse. With Claude, I slowed down on purpose: scoping product decisions, data modeling, and clear issues before writing implementation code.",
    media: salareadViews.map((view) => ({
      src: view.src,
      alt: view.alt,
      caption: `${view.label} view — ${view.callout}`,
    })),
  },
  metro: {
    id: "metro",
    title: "KL Metro Typing",
    label: "Klang Valley rail typing game",
    status: "Weekend experiment",
    summary: "A typing toy built on top of the Klang Valley rail map—clear station dispatches and crowd surges across the Kelana Jaya and Monorail lines.",
    makingNote: "Started as a weekend experiment turning a transit map I see every week into a quick browser game with verifiable run cards.",
    liveUrl: "https://kl-metro-typing.vercel.app",
    liveLabel: "Play kl-metro-typing.vercel.app",
    media: [
      {
        src: encodeURI("/images/kl-metro-typing/Screenshot 2026-10-31 at 1.10.03\u202fPM.png"),
        alt: "KL-Metro Typing gameplay showing evening peak Kelana Jaya line dispatch at Masjid Jamek.",
        caption: "Shift 1 evening peak — KJ line dispatch",
      },
      {
        src: encodeURI("/images/kl-metro-typing/kl-metro-quick-run (2).png"),
        alt: "KL-Metro Typing Quick Run share card showing 18 stations in 30 seconds at 70 WPM.",
        caption: "Quick Run verified result card (70 WPM · 18 stations)",
      },
    ],
  },
  website: {
    id: "website",
    title: "This website",
    label: "Built & rearranged in public",
    status: "Always a work in progress",
    summary: "My personal workbench on the web—part warm table for real artifacts, part X-Ray teardown underneath, and a quieter notebook below.",
    makingNote: "A sandbox for typography, interaction craft, and documenting work without waiting for a polished case study.",
  },
};

export const projects: Project[] = Object.values(projectById);

export const notebookEntries: NotebookEntry[] = [
  {
    id: "three-projects",
    kind: "Reflection",
    title: "Three projects, three ways of building with AI.",
    excerpt: "Moving from shipping Versus fast in Cursor to slowing down and scoping Salaread properly—what broke when I skipped design, and what changed when I didn't.",
  },
  {
    id: "putting-things-together",
    kind: "Reflection",
    title: "On the enjoyment of putting things together: LEGO and software engineering.",
    excerpt: "Why snapping small, well-shaped pieces into place still feels like the best part of engineering.",
  },
  {
    id: "unfinished-things",
    kind: "Build log",
    title: "Making room for unfinished things.",
    excerpt: "Why a personal site shouldn't wait until a project has a case study, a launch post, and polished screenshots.",
  },
];
