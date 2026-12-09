"use client";

import { createContext, useContext } from "react";
import type { Sheet } from "@/content/workshop";
import type { PlacedItem } from "./table-plan";

export type TableCell = PlacedItem & {
  /** The sheet the object sits on; a photo is a print. */
  tone: Sheet | "print";
};

/** The table as laid out right now, for objects that draw the table itself. */
export const TableContext = createContext<readonly TableCell[]>([]);

export function useTableCells(): readonly TableCell[] {
  return useContext(TableContext);
}
