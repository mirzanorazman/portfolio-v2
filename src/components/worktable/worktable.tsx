"use client";

import { useCallback, useState } from "react";
import { tableFragment, type Project, type ProjectId } from "@/content/workshop";
import { VersusTile } from "./versus-tile";
import { PhotoFragment } from "./photo-fragment";
import { SalareadTile } from "./salaread-tile";
import { MetroToy } from "./metro-toy";
import { WebsiteTile } from "./website-tile";
import { ProjectDialog } from "./project-dialog";

type WorktableProps = { projects: Record<ProjectId, Project> };

export function Worktable({ projects }: WorktableProps) {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const closeDetails = useCallback(() => setSelectedProject(null), []);

  return (
    <div className="worktable-grid">
      <VersusTile project={projects.versus} onOpen={setSelectedProject} />
      <PhotoFragment />
      <SalareadTile project={projects.salaread} onOpen={setSelectedProject} />
      <MetroToy project={projects.metro} onOpen={setSelectedProject} />

      <aside className="loose-fragment" data-assemble="fragment">
        <span className="fragment-mark" aria-hidden="true">↳</span>
        <p>{tableFragment.quote}</p>
        <span className="fragment-note">
          {tableFragment.noteTitle}
          <span className="fragment-sep" aria-hidden="true"> · </span>
          <br />
          {tableFragment.noteSubtitle}
        </span>
      </aside>

      <WebsiteTile project={projects.website} onOpen={setSelectedProject} />
      <ProjectDialog project={selectedProject} onClose={closeDetails} />
    </div>
  );
}
