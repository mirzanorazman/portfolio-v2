"use client";

import { ArticleLink } from "@/components/notes/article-link";
import { useWorkshopSession } from "@/components/workshop-session";
import { versusMatches, versusRankings } from "@/content/workshop";
import { BadmintonArt } from "./project-art";
import { ProjectObject, type TileProps } from "./project-object";

type ScorecardTab = "matches" | "ranking";

export function VersusTile(props: TileProps) {
  const { project } = props;
  const { home, patchHome } = useWorkshopSession();
  const { versusTab: tab, versusMatchIndex: matchIndex } = home;
  const activeMatch = versusMatches[matchIndex % versusMatches.length];

  function setTab(versusTab: ScorecardTab) {
    patchHome({ versusTab });
  }

  function nextMatch() {
    patchHome({ versusMatchIndex: (matchIndex + 1) % versusMatches.length });
  }

  return (
    <ProjectObject
      {...props}
      className="versus-object"
      backdrop={<BadmintonArt />}
      metadata={<p className="project-status">{project.status}</p>}
      actions={
        <div className="versus-actions">
          {props.story && (
            <ArticleLink
              slug={props.story.slug}
              source="versus"
              id="versus-story-link"
              className="artifact-link"
            >
              Read how Versus grew
            </ArticleLink>
          )}
          <button type="button" className="artifact-link" onClick={() => props.onOpen(project)}>
            View Versus screens
          </button>
        </div>
      }
    >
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
    </ProjectObject>
  );
}
