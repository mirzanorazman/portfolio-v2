"use client";

import { useCallback, useState } from "react";
import type { Project, ProjectId } from "@/content/workshop";
import { BadmintonArt, FinanceArt, WebsiteArt } from "./project-art";
import { PhotoFragment } from "./photo-fragment";
import { ProjectDialog } from "./project-dialog";
import { MetroToy } from "./metro-toy";

type WorktableProps = { projects: Record<ProjectId, Project> };

export function Worktable({ projects }: WorktableProps) {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const closeDetails = useCallback(() => setSelectedProject(null), []);

  function projectTrigger(project: Project) {
    return <button className="project-trigger" type="button" aria-label={`Explore ${project.title}`} onClick={() => setSelectedProject(project)}><span>Explore <span aria-hidden="true">↗</span></span></button>;
  }

  return (
    <div className="worktable-grid">
      <article className="project-object versus-object" data-assemble="versus">
        <div className="object-topline"><span>01 / A project with friends</span><span className="status-dot">{projects.versus.status}</span></div>
        <div className="versus-copy"><h3>{projects.versus.title}</h3><p>{projects.versus.label}.</p></div>
        <BadmintonArt />
        <div className="object-bottomline"><span>Good games. A little friendly rivalry.</span></div>
        {projectTrigger(projects.versus)}
      </article>

      <PhotoFragment />

      <article className="project-object salaread-object" data-assemble="salaread">
        <div className="object-topline"><span>03 / An ongoing project</span><span className="small-star" aria-hidden="true">✳</span></div>
        <h3>{projects.salaread.title}<span aria-hidden="true">.</span></h3>
        <p>{projects.salaread.label}.</p>
        <FinanceArt />
        <div className="object-bottomline"><span>{projects.salaread.status}</span></div>
        {projectTrigger(projects.salaread)}
      </article>

      <article className="project-object metro-object" data-assemble="metro">
        <div className="object-topline"><span>04 / A weekend experiment</span><span aria-hidden="true">↗</span></div>
        <h3>KL Metro<br /><em>Typing</em><span className="typing-caret" aria-hidden="true" /></h3>
        <p>{projects.metro.label}.</p>
        <MetroToy />
        <div className="object-bottomline"><span>Inspired by the Klang Valley rail network</span></div>
        {projectTrigger(projects.metro)}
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
        {projectTrigger(projects.website)}
      </article>
      <ProjectDialog project={selectedProject} onClose={closeDetails} />
    </div>
  );
}
