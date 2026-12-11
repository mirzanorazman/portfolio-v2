import type { Note } from "../note-types";

export const versusNote: Note = {
  slug: "versus",
  title: "How Versus grew",
  summary: "From a paper clipboard to a badminton app for friends, and what playing with it revealed.",
  kind: "Build log",
  author: "Mirza",
  status: "draft",
  blocks: [
    {
      type: "paragraph",
      text: "It started with a paper clipboard. We recorded our games manually, then entered the data afterwards.",
    },
    {
      type: "heading",
      id: "rankings",
      text: "Watching the rankings change",
    },
    {
      type: "paragraph",
      text: "We introduced Elo and built a small script to show changes in ranking. After that came the question of pairing players fairly.",
    },
    {
      type: "figure",
      src: "/images/versus/01-leaderboard.png",
      alt: "Versus Elo ranking leaderboard.",
      caption: "The ranking view in Versus.",
      width: 473,
      height: 1024,
    },
    {
      type: "heading",
      id: "on-court",
      text: "Taking the prototype on court",
    },
    {
      type: "paragraph",
      text: "Cursor helped us build a prototype. A run through in real life exposed limitations in the design, including poor internet connection and slow score updates.",
    },
    {
      type: "paragraph",
      text: "The visuals were fun: seeing the rankings and rating changes was part of the enjoyment.",
    },
  ],
};
