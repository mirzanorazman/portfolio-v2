import { Notebook } from "@/components/notebook";
import { SectionReveal } from "@/components/section-reveal";
import { WorkshopShell } from "@/components/xray/workshop-mode";
import { projectById, projects } from "@/content/workshop";

export default function Home() {
  return (
    <WorkshopShell
      projects={projectById}
      projectList={projects}
      notebookSlot={
        <SectionReveal>
          <Notebook />
        </SectionReveal>
      }
      aboutSlot={
        <SectionReveal>
          <section id="about" className="about-section" aria-labelledby="about-heading">
            <p className="eyebrow">About</p>
            <h2 id="about-heading">Mirza, building small things.</h2>
            <div className="about-copy">
              <p>I like building small, useful software for friends, trying out playful weekend ideas, and taking photos around KL.</p>
              <p>This site is where I keep the things I&apos;ve shipped alongside the ones still in progress—without waiting for a full case study before putting them on the table.</p>
            </div>
          </section>
        </SectionReveal>
      }
    />
  );
}
