"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { SalareadViewId } from "@/content/workshop";

export type HomeState = {
  mode: "editorial" | "xray";
  versusTab: "matches" | "ranking";
  versusMatchIndex: number;
  salareadView: SalareadViewId;
  xrayProjectId: string;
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
  metro: {
    stopIndex: 0,
    typed: "",
    statusText: "Ready",
    statusDetail: "",
    complete: false,
  },
};

type Session = {
  home: HomeState;
  origin: ReadingOrigin | null;
  patchHome: (patch: Partial<HomeState>) => void;
  setOrigin: (origin: ReadingOrigin) => void;
};

const SessionContext = createContext<Session>({
  home: initialHome,
  origin: null,
  patchHome: () => {},
  setOrigin: () => {},
});

export function useWorkshopSession() {
  return useContext(SessionContext);
}

export function WorkshopSessionProvider({ children }: { children: ReactNode }) {
  const [home, setHome] = useState(initialHome);
  const [origin, setOrigin] = useState<ReadingOrigin | null>(null);
  const patchHome = useCallback((patch: Partial<HomeState>) => {
    setHome((previous) => ({ ...previous, ...patch }));
  }, []);
  const value = useMemo(() => ({ home, origin, patchHome, setOrigin }), [home, origin, patchHome]);

  return <SessionContext value={value}>{children}</SessionContext>;
}
