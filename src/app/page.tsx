import { Notebook } from "@/components/notebook";
import { ProfileLinks } from "@/components/profile-links";
import { SectionReveal } from "@/components/section-reveal";
import { WorkshopShell } from "@/components/xray/workshop-mode";
import { allowDraftNotes, getHomeNotes } from "@/content/notes";
import { projects, table } from "@/content/workshop";

export default function Home() {
  const notes = getHomeNotes(allowDraftNotes());

  return (
    <WorkshopShell
      projects={projects}
      table={table}
      story={notes.find((note) => note.slug === "versus")}
      notebookSlot={
        <SectionReveal>
          <Notebook notes={notes} />
        </SectionReveal>
      }
      aboutSlot={
        <SectionReveal>
          <section id="about" className="about-section" aria-labelledby="about-heading">
            <div className="about-identity">
              <h2 id="about-heading">Mirza, making small things<span>.</span></h2>
              <p className="about-lead">Currently at Astro, building software systems across OTT, platform integrations and digital product.</p>
            </div>
            <div className="about-body">
              <div className="about-copy">
                <p>Outside work, I put together useful tools for friends, try out playful weekend ideas, and take photos around KL.</p>
                <p>This site keeps what&apos;s shipped alongside what&apos;s still in progress—without waiting for a full case study before laying it out on the table.</p>
              </div>
              <ProfileLinks />
            </div>
          </section>
        </SectionReveal>
      }
    />
  );
}
