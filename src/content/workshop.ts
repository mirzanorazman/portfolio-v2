export type ProjectId = "versus" | "salaread" | "metro" | "website";

export type Project = {
  id: ProjectId;
  title: string;
  label: string;
  status: string;
  summary: string;
  makingNote: string;
};

export type NotebookEntry = {
  id: string;
  kind: "Reflection" | "Build log";
  title: string;
  excerpt: string;
};

export const projectById: Record<ProjectId, Project> = {
  versus: {
    id: "versus",
    title: "Versus",
    label: "A badminton league, among friends",
    status: "Out in the world",
    summary: "A little structure for the games we already love playing. A badminton league app, made for and used by my group of friends.",
    makingNote: "An early, rapid build with Cursor. It taught me that getting software to work is the beginning; learning how to design it matters just as much.",
  },
  salaread: {
    id: "salaread",
    title: "Salaread",
    label: "Personal finance, thoughtfully",
    status: "In the making",
    summary: "An ongoing personal finance app. A slower, more deliberate kind of build.",
    makingNote: "Previously called FinPulse. With Claude, I am taking more time over product planning, design decisions, and clearly scoped issues before implementation.",
  },
  metro: {
    id: "metro",
    title: "KL Metro Typing",
    label: "A small detour through the city",
    status: "Weekend experiment",
    summary: "A typing toy inspired by the Klang Valley rail network. Familiar station names, a different kind of journey.",
    makingNote: "A small weekend experiment in turning an everyday reference into something playful.",
  },
  website: {
    id: "website",
    title: "This website",
    label: "A space that can keep changing",
    status: "Always a work in progress",
    summary: "The workshop itself. An ongoing experiment in making a small corner of the internet feel like my own.",
    makingNote: "A place to try things, keep what feels right, and leave room for the next idea.",
  },
};

export const projects: Project[] = Object.values(projectById);

export const notebookEntries: NotebookEntry[] = [
  {
    id: "three-projects",
    kind: "Reflection",
    title: "Three projects, three ways of building with AI.",
    excerpt: "Draft — notes on moving from a quick first build toward a more deliberate process.",
  },
  {
    id: "putting-things-together",
    kind: "Reflection",
    title: "On the enjoyment of putting things together: LEGO and software engineering.",
    excerpt: "Draft — a thought about the quiet appeal of assembling small pieces into something whole.",
  },
  {
    id: "unfinished-things",
    kind: "Build log",
    title: "Making room for unfinished things.",
    excerpt: "Draft — a few notes on keeping a workshop open to experiments and loose ends.",
  },
];
