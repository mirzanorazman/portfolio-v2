import type { Project, ProjectId } from "@/content/workshop";
import { BadmintonArt, FinanceArt, WebsiteArt } from "./project-art";
import { PhotoFragment } from "./photo-fragment";

type WorktableProps = { projects: Record<ProjectId, Project> };

export function Worktable({ projects }: WorktableProps) {
  return (
    <div className="worktable-grid">
      <article className="project-object versus-object" data-assemble="versus">
        <div className="object-topline"><span>01 / A project with friends</span><span className="status-dot">{projects.versus.status}</span></div>
        <div className="versus-copy"><h3>{projects.versus.title}</h3><p>{projects.versus.label}.</p></div>
        <BadmintonArt />
        <div className="object-bottomline"><span>Good games. A little friendly rivalry.</span><span>COURT ILLUSTRATION</span></div>
      </article>

      <PhotoFragment />

      <article className="project-object salaread-object" data-assemble="salaread">
        <div className="object-topline"><span>03 / An ongoing project</span><span className="small-star" aria-hidden="true">✳</span></div>
        <h3>{projects.salaread.title}<span aria-hidden="true">.</span></h3>
        <p>{projects.salaread.label}.</p>
        <FinanceArt />
        <div className="object-bottomline"><span>{projects.salaread.status}</span><span>INTERFACE STUDY</span></div>
      </article>

      <article className="project-object metro-object" data-assemble="metro">
        <div className="object-topline"><span>04 / A weekend experiment</span><span aria-hidden="true">↗</span></div>
        <h3>KL Metro<br /><em>Typing</em><span className="typing-caret" aria-hidden="true" /></h3>
        <p>{projects.metro.label}.</p>
        <div className="metro-map" aria-hidden="true"><span className="rail rail-one" /><span className="rail rail-two" /><span className="rail rail-three" /><i className="station station-one" /><i className="station station-two" /><i className="station station-three" /><span className="station-name">next stop: a small idea</span></div>
        <div className="object-bottomline"><span>Inspired by the Klang Valley rail network</span><span>ROUTE STUDY</span></div>
      </article>

      <aside className="loose-fragment" data-assemble="fragment">
        <span className="fragment-mark" aria-hidden="true">↳</span>
        <p>Small things are worth documenting.</p>
        <span className="fragment-note">A reminder to myself,<br />and the reason for this space.</span>
      </aside>

      <article className="project-object website-object" data-assemble="website">
        <div className="object-topline"><span>05 / You are here</span><span aria-hidden="true">✧</span></div>
        <WebsiteArt />
        <h3>{projects.website.title}<span aria-hidden="true">.</span></h3>
        <p>{projects.website.label}.</p>
        <div className="object-bottomline"><span>Still rearranging things</span></div>
      </article>
    </div>
  );
}
