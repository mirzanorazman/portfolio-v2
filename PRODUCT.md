# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Mirza first.** The site exists for its owner: a place to make, notice, reflect and document more often. It succeeds if Mirza genuinely enjoys returning to it and adding to it. Traffic, publishing frequency and career opportunities are not the measure.

**Then curious peers and friends.** These are people who know Mirza or arrive through a shared link: friends (some of whom use what Mirza builds, such as the Versus league), other makers and engineers. They come to look around, play with things, read a note or two, and get a sense of the person. Hiring managers and recruiters are welcome side effects, not the audience design optimises for.

## Product Purpose

A personal workshop on the web: a home for things Mirza makes (inside and outside software), a record of what is learned while making them, and a place to keep things worth remembering. It lowers the bar for sharing, so a small experiment, a photo or an unfinished build earns a place without being turned into a case study.

Success looks like:

- Mirza adds to it because doing so is enjoyable, not obligatory.
- Unfinished and shelved work sits comfortably next to shipped work.
- A visitor leaves knowing what Mirza makes and how Mirza thinks, without being handed a résumé.

## Positioning

It is *Mirza's actual workbench*, not a website about a workshop and not a developer portfolio. Its contents are Mirza's own projects, built for real people or for play, documented honestly, unfinished parts included. Two lenses look at the same body of work: a calm editorial view of the arranged table, and an opt-in **X-Ray** lens that shows how each thing was put together. Character comes through what is on the table, not through self-applied labels.

## Operating Context

- **Spaces:** the **Table** (a curated arrangement of projects, experiments, photographs and toys, explored by looking around), the **Notebook** (build logs, field notes and essays, read slowly), and **About** (who Mirza is, Mirza's professional background, how to get in touch). They are parts of one space, not three sites.
- **Two lenses:** Editorial is the default and always opens first, regardless of system theme. X-Ray is discovered, not forced: tucked into the header on hover and teased at the footer once a visitor finishes scrolling. Both lenses draw on the same content and keep the same Notebook and About.
- **Content pillars:** Making, Reflecting, Collecting. Curiosity runs through all three.
- **Content formats:** fragments, field notes, build logs, experiments, projects, essays. These are flexible, not a hierarchy; a fragment is not an incomplete essay.
- **Project states:** Seed, Experiment, In progress, Shipped, Shelved. They describe a project; they are not a required progression.
- **Editorial filter:** something belongs here if Mirza enjoyed making it, learned something from it, noticed something worth capturing, wants to remember it, or simply wants to share it. Expertise, novelty, polish and completion are not required.
- **Publishing:** content is edited by hand in `src/content/workshop.ts`. There is no CMS, backend, auth or database, and no site has been deployed yet.

## Capabilities and Constraints

- **Stack (existing):** Next.js 16.5 App Router (Webpack mode), React 19, TypeScript, Tailwind CSS v4, GSAP 3.15, Three.js 0.187 for X-Ray only. Node 24 (`.nvmrc` 24.14.0). Fonts are self-hosted through Fontsource; builds never fetch fonts.
- **Interactive today:** project objects open a shared native modal with context and making notes. There is a hover/focus/tap photo caption, a "Send a train" rail toy, notebook disclosures, and a session-aware SVG entrance that is skippable and replayable. X-Ray has a Three.js particle specimen stage and a teardown transition.
- **Must hold:** page content is server-rendered and readable without JavaScript. X-Ray's 3D engine adds zero weight to the default editorial page load. Adding a new project must never require hand-authoring a bespoke 3D sculpture, because a procedural default form always exists. Motion never delays access to content. Reduced motion presents the finished state.
- **Sustainability:** maintaining the site must never become a barrier to publishing or experimenting. A new piece of content must not turn into a redesign exercise.
- **Verification:** `npm run lint`, `npm run typecheck`, `npm run build` and the Playwright suites in `tests/` (`workshop`, `motion`, `xray`, `teardown`, `specimens`).
- **Open decisions** (from the brief, deliberately unresolved): the workshop's individual character, how the table evolves and archives, how tightly Table and Notebook connect, the signature interaction, and what a sustainable creative practice looks like.

## Brand Commitments

- **Name:** the public nameplate is **"Mirza."** (wordmark, footer, page title "Mirza — Workbench & notes"). Not "The workshop.", not "Mirz.".
- **Voice:** direct, first-person, plain-spoken notes in Mirza's own words. No generated studio copy, self-appointed labels or productivity framing. Personal without being performative, playful without being childish, considered without being precious, professional without being corporate, incomplete without feeling neglected.
- **Source of direction:** `docs/creative-direction.md` (v1.1, 2026-12-08) is the north star for intent, metaphor and anti-goals. It is not a specification. Its named references (Norrvik, Roi Lagunzad, MATA) inform pacing and motion quality; they are never to be reproduced.
- **Individual projects keep their own identities.** The site gives them a coherent environment without forcing one aesthetic onto them.

## Evidence on Hand

- **Versus** (*Building for people*): a badminton league and Elo tracker built for friends, now in use. Real app screens in `public/images/versus/` and real league match/ranking data in `src/content/workshop.ts`.
- **Salaread, formerly FinPulse** (*Building with intention*): a salary-cycle personal finance app, still in progress. Real Past/Present/Future screens in `public/images/salaread/`. Document it as an evolving project, never as a finished case study.
- **KL Metro Typing** (*Building for play*): a weekend typing toy based on the Klang Valley rail system. Live at `https://kl-metro-typing.vercel.app`, with real screenshots in `public/images/kl-metro-typing/`.
- **This website:** "Always a work in progress."
- **Notebook:** three entries exist as short draft-preview excerpts, not full articles.
- **Absent, must not be fabricated:**
  - Real photography: `public/images/photo-study.svg` is an original illustration flagged as a placeholder.
  - LEGO and other non-software content.
  - Full notebook essays.
  - Professional history beyond the one line Mirza supplied (currently at Astro, building software systems across OTT, platform integrations and digital product).
  - Testimonials, stats or milestones.
- **About links** to LinkedIn (linkedin.com/in/mirza-norazman) and GitHub (github.com/mirzanorazman), both supplied by Mirza. No email or CV yet; never invent other contact destinations.

## Product Principles

1. **Document rather than perform.** Content comes from real experiences. Nothing is added to look productive, expert or creative.
2. **Unfinished is welcome.** States, drafts and shelved work are shown honestly. The interface must never make imperfect work feel out of place.
3. **The content can be messy; the interface can't.** Editorial discipline gives structure so diverse objects coexist without competing equally.
4. **Play earns its place.** A toy is not an inferior product. Interactions should reward curiosity and stay tied to the content or metaphor.
5. **Would I still want this if nobody else were looking?** Every change should make Mirza more inclined to create or document, without adding complexity that outlasts its joy.

## Accessibility & Inclusion

Full keyboard access with focus restoration on dialogs. No nested interactive controls. Reduced-motion preferences are always respected and usability survives without animation or JavaScript. Layouts must fit from 320px to 1440px. Touch devices get no sticky hover states.
