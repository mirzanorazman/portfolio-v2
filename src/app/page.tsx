import { Worktable } from "@/components/worktable/worktable";
import { projectById } from "@/content/workshop";

export default function Home() {
  return (
    <div className="workshop-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="masthead">
        <a className="wordmark" href="#" aria-label="The workshop home">The workshop<span>.</span></a>
        <nav aria-label="Main"><a href="#table">Table</a><a href="#notebook">Notebook</a><a href="#about">About</a></nav>
        <span className="masthead-note"><span aria-hidden="true" />A personal space, in progress</span>
      </header>

      <main id="main-content" tabIndex={-1}>
        <section className="introduction" aria-labelledby="intro-heading">
          <div><p className="eyebrow intro-kicker">Made with curiosity. Kept with care.</p><h1 id="intro-heading">A few things,<br className="mobile-break" /> <em>in the making.</em></h1></div>
          <p className="intro-description">A little space for things I make,<br className="desktop-break" /> notice, and figure out.</p>
        </section>

        <section id="table" className="table-section" aria-labelledby="table-heading">
          <div className="section-heading"><h2 id="table-heading">On the table.</h2><span className="heading-rule" /><span className="eyebrow">Projects, observations & loose ends</span><span className="section-index" aria-hidden="true">[ 01 — 06 ]</span></div>
          <Worktable projects={projectById} />
        </section>

        <section id="notebook" className="notebook-section" aria-labelledby="notebook-heading"><div className="section-heading"><h2 id="notebook-heading">The notebook.</h2><span className="heading-rule" /><span className="eyebrow">Thinking out loud, occasionally</span></div></section>

        <section id="about" className="about-section" aria-labelledby="about-heading">
          <p className="eyebrow">A little about this place</p>
          <h2 id="about-heading">An open workshop,<br /><em>not a finished collection.</em></h2>
          <div className="about-copy"><p>I like putting things together, following a small idea, and learning by making something real.</p><p>This is a place for that process: useful projects, playful experiments, things I notice, and a few unfinished thoughts. There is room here to keep figuring it out.</p></div>
        </section>
      </main>

      <footer className="site-footer"><span className="footer-wordmark">The workshop<span>.</span></span><p>Made slowly. Rearranged often.</p><a href="#main-content">Back to the top <span aria-hidden="true">↑</span></a></footer>
    </div>
  );
}
