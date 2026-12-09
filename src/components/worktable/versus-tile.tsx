"use client";

import { useState } from "react";
import { versusMatches, versusRankings, type Project } from "@/content/workshop";
import { BadmintonArt } from "./project-art";

type VersusTileProps = {
  project: Project;
  onOpen: (project: Project) => void;
};

type ScorecardTab = "matches" | "ranking";

export function VersusTile({ project, onOpen }: VersusTileProps) {
  const [tab, setTab] = useState<ScorecardTab>("matches");
  const [matchIndex, setMatchIndex] = useState(0);
  const activeMatch = versusMatches[matchIndex % versusMatches.length];

  function nextMatch() {
    setMatchIndex((current) => (current + 1) % versusMatches.length);
  }

  return (
    <article className="project-object versus-object" data-assemble="versus">
      <BadmintonArt />

      <div className="object-topline">
        <span>01 / Badgerminton league</span>
        <span className="status-dot">{project.status}</span>
      </div>

      <div className="versus-body">
        <div className="versus-copy">
          <h3>{project.title}</h3>
          <p>{project.label}.</p>
        </div>

        <div className="versus-scorecard" aria-label="Badgerminton league scorecard">
          <div className="scorecard-head">
            <span className="scorecard-tag">
              <span className="scorecard-live-dot" aria-hidden="true" />
              Badgerminton
            </span>
            <div className="scorecard-tabs" role="group" aria-label="Versus scorecard views">
              <button
                type="button"
                className="scorecard-tab"
                aria-pressed={tab === "matches"}
                onClick={() => setTab("matches")}
              >
                Matches
              </button>
              <button
                type="button"
                className="scorecard-tab"
                aria-pressed={tab === "ranking"}
                onClick={() => setTab("ranking")}
              >
                Ranking
              </button>
            </div>
          </div>

          {tab === "matches" ? (
            <div key={activeMatch.id} className="scorecard-pane">
              <div className="scorecard-match-row">
                <span className="scorecard-team">{activeMatch.winners}</span>
                <span className="scorecard-score scorecard-score-win">{activeMatch.winnerScore}</span>
              </div>
              <div className="scorecard-match-row">
                <span className="scorecard-team scorecard-team-dim">{activeMatch.runnersUp}</span>
                <span className="scorecard-score">{activeMatch.runnerUpScore}</span>
              </div>
              <div className="scorecard-foot">
                <span>
                  {activeMatch.label} · {matchIndex + 1}/{versusMatches.length}
                </span>
                <button
                  type="button"
                  className="scorecard-next"
                  aria-label="Next match"
                  onClick={nextMatch}
                >
                  Next match <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="scorecard-pane scorecard-ranking" aria-label="Top Elo rankings">
              {versusRankings.map((entry) => (
                <div className="scorecard-rank-row" key={entry.name}>
                  <span className="scorecard-rank-pos">
                    {entry.rank}{" "}
                    <span className={entry.deltaDirection === "up" ? "rank-up" : "rank-down"}>
                      {entry.delta}
                    </span>
                  </span>
                  <span className="scorecard-rank-name">{entry.name}</span>
                  <span className="scorecard-rank-wl">
                    {entry.won}W-{entry.lost}L
                  </span>
                  <span className="scorecard-rank-elo">{entry.elo}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="tile-footer versus-footer">
        <span className="tile-footer-note">Built fast in Cursor — used on court weekly</span>
        <button
          type="button"
          className="tile-notes-trigger"
          aria-label={`Explore ${project.title}`}
          onClick={() => onOpen(project)}
        >
          Notes <span aria-hidden="true">↗</span>
        </button>
      </div>
    </article>
  );
}
