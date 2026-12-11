"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { SalareadViewId } from "@/content/workshop";

export type HomeState = {
  mode: "editorial" | "xray";
  versusTab: "matches" | "ranking";
  versusMatchIndex: number;
  salareadView: SalareadViewId;
  xrayProjectId: string;
  websiteEntryY: number | null;
  metro: {
    stopIndex: number;
    typed: string;
    statusText: string;
    statusDetail: string;
    complete: boolean;
  };
};

export type ReadingOrigin = {
  slug: string;
  source: "versus" | "notebook";
  focusId: string;
  scrollY: number;
};

const initialHome: HomeState = {
  mode: "editorial",
  versusTab: "matches",
  versusMatchIndex: 0,
  salareadView: "present",
  xrayProjectId: "versus",
  websiteEntryY: null,
  metro: {
    stopIndex: 0,
    typed: "",
    statusText: "Ready",
    statusDetail: "",
    complete: false,
  },
};

type WorkshopEntry = {
  entryId: string | null;
  visitNumber: number;
  home: HomeState;
  origin: ReadingOrigin | null;
};

type HomeHref = "/#versus" | "/#notebook";

type Session = Omit<WorkshopEntry, "entryId"> & {
  patchHome: (patch: Partial<HomeState>) => void;
  beginReading: (href: string, origin: ReadingOrigin) => void;
  returnFromReading: (href: HomeHref) => void;
};

type Visit = {
  pathname: string;
  entry: WorkshopEntry;
};

type Arrival = Visit & {
  href: string;
  newEntry: boolean;
};

const historyKey = "workshopEntryId";
const initialEntry: WorkshopEntry = { entryId: null, visitNumber: 0, home: initialHome, origin: null };
const getServerEntry = () => initialEntry;
let fallbackIdCounter = 0;

function createEntryId() {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  return `workshop-${Date.now()}-${++fallbackIdCounter}`;
}

function getHistoryId(state: unknown) {
  if (typeof state !== "object" || !state || !(historyKey in state)) return null;
  const id = state[historyKey];
  return typeof id === "string" ? id : null;
}

function isNextAppState(state: unknown): state is Record<string, unknown> {
  return typeof state === "object" && state !== null && "__NA" in state && state.__NA === true;
}

function currentHref() {
  const { pathname, search, hash } = window.location;
  return pathname + search + hash;
}

function createWorkshopHistory() {
  const entries = new Map<string, WorkshopEntry>();
  const routerStates = new Map<string, Record<string, unknown>>();
  const listeners = new Set<() => void>();
  let active: Visit = { pathname: "", entry: initialEntry };
  let arrival: Arrival | null = null;
  let visitNumber = 0;

  function notify() {
    for (const listener of listeners) listener();
  }

  function captureRouterState(pathname: string) {
    const state = window.history.state;
    if (isNextAppState(state)) {
      const rest = { ...state };
      delete rest[historyKey];
      routerStates.set(pathname, rest);
    }
  }

  function stampHistoryEntry(pathname: string, id: string) {
    const current = window.history.state;
    const base = isNextAppState(current)
      ? current
      : (routerStates.get(pathname) ?? (typeof current === "object" && current ? current as Record<string, unknown> : {}));
    window.history.replaceState({ ...base, [historyKey]: id }, "");
  }

  function stampedHomeId() {
    const id = active.entry.entryId;
    return active.pathname === "/" && id === getHistoryId(window.history.state) ? id : null;
  }

  function updateHomeEntry(id: string | null, update: (entry: WorkshopEntry) => WorkshopEntry) {
    const entry = id ? entries.get(id) : undefined;
    if (id && entry) entries.set(id, update(entry));
  }

  function saveScroll(id: string | null) {
    updateHomeEntry(id, (entry) => {
      const { origin } = entry;
      const scrollY = window.scrollY;
      return origin && origin.scrollY !== scrollY ? { ...entry, origin: { ...origin, scrollY } } : entry;
    });
  }

  function prepareArrival(href: string, home: HomeState, origin: ReadingOrigin) {
    arrival = {
      href,
      pathname: new URL(href, window.location.href).pathname,
      entry: { entryId: createEntryId(), visitNumber: ++visitNumber, home, origin },
      newEntry: true,
    };
  }

  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    getEntry(pathname: string) {
      if (arrival?.pathname === pathname) return arrival.entry;
      return active.pathname === pathname ? active.entry : initialEntry;
    },
    commit(pathname: string) {
      captureRouterState(pathname);
      if (arrival?.pathname === pathname) {
        const destination = arrival;
        arrival = null;
        const arrived = currentHref() === destination.href;
        const nextEntry = arrived ? destination.entry : initialEntry;
        const id = nextEntry.entryId ?? createEntryId();
        const committedEntry: WorkshopEntry = { ...nextEntry, entryId: id };
        active = { pathname, entry: committedEntry };
        // Re-stamp after Next's HistoryUpdater runs so Back/Forward retains our entry ID.
        entries.set(id, committedEntry);
        stampHistoryEntry(pathname, id);
        notify();
      } else if (active.pathname !== pathname) {
        arrival = null;
        const id = createEntryId();
        const committedEntry: WorkshopEntry = { ...initialEntry, entryId: id };
        active = { pathname, entry: committedEntry };
        entries.set(id, committedEntry);
        stampHistoryEntry(pathname, id);
        notify();
      }
    },
    pop(event: PopStateEvent) {
      const { pathname } = window.location;
      const id = getHistoryId(event.state);
      // Cross-page popstate runs before the browser restores the destination scroll.
      if (active.pathname === "/" && pathname !== "/" && !window.location.hash) {
        saveScroll(active.entry.entryId);
      }
      // Plain in-page fragment links emit popstate without a workshop entry or Next router state.
      if (!id && active.pathname === pathname) {
        arrival = null;
        const newId = createEntryId();
        const fragmentEntry: WorkshopEntry = {
          ...active.entry,
          entryId: newId,
          origin: pathname === "/" ? null : active.entry.origin,
        };
        active = { pathname, entry: fragmentEntry };
        entries.set(newId, fragmentEntry);
        stampHistoryEntry(pathname, newId);
        notify();
        return;
      }
      const snapshot = id ? entries.get(id) : undefined;
      arrival = {
        href: currentHref(),
        pathname,
        entry: { ...(snapshot ?? initialEntry), entryId: id, visitNumber: ++visitNumber },
        newEntry: false,
      };
      notify();
    },
    patchHome(patch: Partial<HomeState>) {
      if (active.pathname !== "/") return;
      const home = { ...active.entry.home, ...patch };
      active = { ...active, entry: { ...active.entry, home } };
      updateHomeEntry(stampedHomeId(), (entry) => ({ ...entry, home }));
      notify();
    },
    recordScroll() {
      saveScroll(stampedHomeId());
    },
    beginReading(href: string, origin: ReadingOrigin) {
      const entryId = getHistoryId(window.history.state) ?? createEntryId();
      const { home } = active.entry;
      entries.set(entryId, { ...active.entry, entryId, origin });
      stampHistoryEntry(active.pathname || window.location.pathname, entryId);
      // Give the reader its own snapshot. A later visit can update the departing home entry.
      prepareArrival(href, home, origin);
    },
    returnFromReading(href: HomeHref) {
      const { home, origin } = active.entry;
      if (origin) prepareArrival(href, home, origin);
    },
  };
}

const SessionContext = createContext<Session>({
  visitNumber: initialEntry.visitNumber,
  home: initialHome,
  origin: null,
  patchHome: () => {},
  beginReading: () => {},
  returnFromReading: () => {},
});

export function useWorkshopSession() {
  return useContext(SessionContext);
}

export function WorkshopSessionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [history] = useState(createWorkshopHistory);
  const getEntry = useCallback(() => history.getEntry(pathname), [history, pathname]);
  const entry = useSyncExternalStore(history.subscribe, getEntry, getServerEntry);

  useLayoutEffect(() => {
    history.commit(pathname);
  }, [history, pathname, entry.visitNumber]);

  useLayoutEffect(() => {
    window.addEventListener("popstate", history.pop);
    window.addEventListener("scroll", history.recordScroll, { passive: true });
    return () => {
      window.removeEventListener("popstate", history.pop);
      window.removeEventListener("scroll", history.recordScroll);
    };
  }, [history]);

  const value = useMemo(() => ({
    visitNumber: entry.visitNumber,
    home: entry.home,
    origin: entry.origin,
    patchHome: history.patchHome,
    beginReading: history.beginReading,
    returnFromReading: history.returnFromReading,
  }), [entry, history]);

  return <SessionContext value={value}>{children}</SessionContext>;
}
