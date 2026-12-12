"use client";

import { createContext, useContext, type CSSProperties } from "react";
import type { Sheet } from "@/content/workshop";
import type { PhoneLay, PlacedItem } from "./table-plan";

export type TableCell = PlacedItem & {
  /** The sheet the object sits on; a photo is a print. */
  tone: Sheet | "print";
  /** How the object sits on the phone bench. */
  phone: PhoneLay;
};

/** The table as laid out right now, for objects that draw the table itself. */
export const TableContext = createContext<readonly TableCell[]>([]);

export function useTableCells(): readonly TableCell[] {
  return useContext(TableContext);
}

/**
 * The phone bench's lay as attributes and custom properties on an object's own
 * element. The CSS under 540px reads these; wider screens ignore them.
 */
export function phoneAttributes(lay: PhoneLay | undefined) {
  if (!lay) return {};
  return {
    "data-phone-side": lay.side,
    "data-phone-raised": lay.raised ? "" : undefined,
    style: {
      "--phone-width": `${Math.round(lay.width * 1000) / 10}%`,
      "--phone-tilt": `${lay.tilt}deg`,
      "--phone-overlap": `${lay.overlap}px`,
      "--phone-reserve": `${lay.reserveBelow}px`,
    } as CSSProperties,
  };
}

/** The phone lay of the object with this `data-assemble` key. */
export function usePhoneAttributes(key: string) {
  return phoneAttributes(useTableCells().find((cell) => cell.key === key)?.phone);
}
