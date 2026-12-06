import { Notebook } from "@/components/notebook";
import { WorkshopShell } from "@/components/xray/workshop-mode";
import { projectById, projects } from "@/content/workshop";

export default function Home() {
  return (
    <WorkshopShell
      projects={projectById}
      projectList={projects}
      notebookSlot={<Notebook />}
      aboutSlot={
        <section id="about" className="about-section" aria-labelledby="about-heading">
          <p className="eyebrow">A little about this place</p>
          <h2 id="about-heading">An open workshop,<br /><em>not a finished collection.</em></h2>
          <div className="about-copy"><p>I like putting things together, following a small idea, and learning by making something real.</p><p>This is a place for that process: useful projects, playful experiments, things I notice, and a few unfinished thoughts. There is room here to keep figuring it out.</p></div>
        </section>
      }
    />
  );
}
