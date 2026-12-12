"use client";

import { useCallback, useMemo, useState, type ComponentType } from "react";
import type { NoteSummary } from "@/content/note-types";
import {
  fragments as defaultFragments,
  photos as defaultPhotos,
  type PhotoStudy,
  type Project,
  type TableFragment,
  type TableItem,
} from "@/content/workshop";
import { VersusTile } from "./versus-tile";
import { PhotoFragment } from "./photo-fragment";
import { SalareadTile } from "./salaread-tile";
import { MetroToy } from "./metro-toy";
import { WebsiteTile } from "./website-tile";
import { DefaultTile, ShelfTile } from "./default-tile";
import { ProjectDialog } from "./project-dialog";
import type { TileProps } from "./project-object";
import { TableContext, phoneAttributes, type TableCell } from "./table-context";
import { phoneLay, placeTable, shelfProjects, tableNumber } from "./table-plan";

/**
 * Projects with a hand-made artifact of their own. Any other project gets the
 * default object, so a new project needs no code to sit on the table.
 */
const ARTIFACTS: Record<string, ComponentType<TileProps>> = {
  versus: VersusTile,
  salaread: SalareadTile,
  metro: MetroToy,
  website: WebsiteTile,
};

export type WorktableProps = {
  projects: readonly Project[];
  table: readonly TableItem[];
  story?: NoteSummary;
  photos?: readonly PhotoStudy[];
  fragments?: readonly TableFragment[];
  onOpenProject?: (project: Project, initialMediaIndex?: number) => void;
};

export function Worktable({
  projects,
  table,
  story,
  photos = defaultPhotos,
  fragments = defaultFragments,
  onOpenProject,
}: WorktableProps) {
  const [selected, setSelected] = useState<{ project: Project; initialMediaIndex?: number } | null>(null);
  const closeDetails = useCallback(() => setSelected(null), []);
  const handleOpen = useCallback(
    (project: Project, initialMediaIndex?: number) => {
      if (onOpenProject) {
        onOpenProject(project, initialMediaIndex);
      } else {
        setSelected({ project, initialMediaIndex });
      }
    },
    [onOpenProject],
  );

  const { cells, shelf, byId, photoMap, fragmentMap } = useMemo(() => {
    const byId = new Map(projects.map((project) => [project.id, project]));
    const photoMap = new Map(photos.map((photo) => [photo.id, photo]));
    const fragmentMap = new Map(fragments.map((fragment) => [fragment.id, fragment]));
    const placedItems = placeTable(table, {
      projects: new Set(byId.keys()),
      photos: new Set(photoMap.keys()),
      fragments: new Set(fragmentMap.keys()),
    });
    const lay = phoneLay(placedItems);
    const cells: TableCell[] = placedItems.map((placed, index) => ({
      ...placed,
      phone: lay[index],
      tone: placed.item.kind === "project" ? (byId.get(placed.item.id)?.sheet ?? "paper") : "print",
    }));
    return { cells, shelf: shelfProjects(projects, table), byId, photoMap, fragmentMap };
  }, [projects, table, photos, fragments]);

  return (
    <TableContext.Provider value={cells}>
      <div className="worktable-grid">
        {cells.map((cell) => {
          const { item } = cell;
          if (item.kind === "photo") {
            const photo = photoMap.get(item.id)!;
            return (
              <PhotoFragment
                key={cell.key}
                photo={photo}
                assembleKey={cell.key}
                number={cell.number}
                span={cell.span}
              />
            );
          }
          if (item.kind === "note") {
            const fragment = fragmentMap.get(item.id)!;
            return (
              <aside
                key={cell.key}
                className="loose-fragment"
                data-assemble={cell.key}
                data-assemble-kind="note"
                data-span={cell.span}
                {...phoneAttributes(cell.phone)}
              >
                <span className="fragment-mark" aria-hidden="true">↳</span>
                <p>{fragment.quote}</p>
                <span className="fragment-note">{fragment.noteSubtitle}</span>
              </aside>
            );
          }
          const project = byId.get(item.id)!;
          const Tile = ARTIFACTS[project.id] ?? DefaultTile;
          return (
            <Tile
              key={cell.key}
              project={project}
              number={cell.number}
              span={cell.span}
              onOpen={handleOpen}
              story={project.storySlug === story?.slug ? story : undefined}
            />
          );
        })}
      </div>

      {shelf.length > 0 && (
        <section className="bench-shelf" aria-labelledby="bench-shelf-heading">
          <h3 id="bench-shelf-heading" className="bench-shelf-heading">Also on the bench.</h3>
          <div className="bench-shelf-grid">
            {shelf.map((project, index) => (
              <ShelfTile
                key={project.id}
                project={project}
                number={tableNumber(cells.length + index)}
                span={4}
                onOpen={handleOpen}
              />
            ))}
          </div>
        </section>
      )}

      {!onOpenProject && (
        <ProjectDialog
          project={selected?.project ?? null}
          initialMediaIndex={selected?.initialMediaIndex}
          onClose={closeDetails}
        />
      )}
    </TableContext.Provider>
  );
}
