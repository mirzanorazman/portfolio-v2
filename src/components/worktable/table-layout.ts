/** The current table's drawn plan, placed once from the content list. */
import { fragments, photos, projects, table } from "@/content/workshop";
import { phoneLay, phonePlanSlots, placeTable, planItems, planSlots } from "./table-plan";

/** Every object on the table, notes included, in table order. */
export const tablePlacement = placeTable(table, {
  projects: new Set(projects.map((project) => project.id)),
  photos: new Set(photos.map((photo) => photo.id)),
  fragments: new Set(fragments.map((fragment) => fragment.id)),
});
export const tablePlan = planSlots(tablePlacement);
/** `data-assemble` keys of the objects the plan draws, in table order. */
export const tablePlanKeys = planItems(tablePlacement).map((entry) => entry.key);
/** How each object sits on the phone bench, in table order, notes included. */
export const tablePhoneLay = phoneLay(tablePlacement);
/** The phone plan's boxes, in a 100-wide area with 20-high rows. */
export const tablePhonePlan = phonePlanSlots(tablePlacement, { width: 100, rowHeight: 20, gap: 4 });
