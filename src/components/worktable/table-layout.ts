/** The current table's drawn plan, placed once from the content list. */
import { fragments, photos, projects, table } from "@/content/workshop";
import { placeTable, planItems, planSlots } from "./table-plan";

const placement = placeTable(table, {
  projects: new Set(projects.map((project) => project.id)),
  photos: new Set(photos.map((photo) => photo.id)),
  fragments: new Set(fragments.map((fragment) => fragment.id)),
});
export const tablePlan = planSlots(placement);
/** `data-assemble` keys of the objects the plan draws, in table order. */
export const tablePlanKeys = planItems(placement).map((entry) => entry.key);
