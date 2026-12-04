"use client";

import { closestCenter, DndContext, type DragEndEvent, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useId, useMemo, useState, useTransition } from "react";
import { buttonClass, iconButtonClass } from "@/components/admin/buttonClass";
import { applyGridChanges, type GridList } from "@/lib/admin/actions/grid-actions";
import { IconEdit, IconEye, IconEyeOff, IconTrash } from "./ui/icons";

export interface StagedItem {
  id: string;
  title: string;
  published: boolean;
  editHref: string;
  content: ReactNode;
}

interface StagedGridProps {
  list: GridList;
  items: StagedItem[];
  // Classi della griglia: le stesse della sezione corrispondente del sito.
  className: string;
  layout?: "grid" | "list";
  // Elemento fisso dopo le card, non trascinabile (es. "+ Aggiungi").
  trailing?: ReactNode;
}

const INSTRUCTIONS =
  "Per spostare un elemento: premi spazio o invio sulla maniglia, usa le frecce, poi premi di nuovo spazio o invio per lasciarlo, oppure esc per annullare.";

function Cell({ id, index, children }: { id: string; index: number; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`relative list-none ${isDragging ? "z-20 shadow-[0_30px_80px_-20px_rgba(255,91,31,0.5)]" : ""}`}
    >
      {children}
      {/* Solo la maniglia avvia il trascinamento: link e bottoni della card restano cliccabili. */}
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Trascina per spostare (posizione ${index + 1})`}
        title="Trascina per cambiare l’ordine"
        className="border-background/15 bg-foreground/75 text-background/80 hover:text-background absolute top-3 left-3 z-10 flex h-9 cursor-grab touch-none items-center gap-1.5 rounded-full border px-2.5 backdrop-blur active:cursor-grabbing"
      >
        <svg aria-hidden viewBox="0 0 10 16" className="h-3.5 w-2 fill-current">
          {[2, 8, 14].flatMap((y) => [<circle key={`a${y}`} cx="2" cy={y} r="1.5" />, <circle key={`b${y}`} cx="8" cy={y} r="1.5" />])}
        </svg>
        <span className="font-s-mono text-[11px] tabular-nums">{String(index + 1).padStart(2, "0")}</span>
      </button>
    </li>
  );
}

/**
 * Griglia con modifiche in sospeso: riordino a trascinamento, mostra/nascondi e cestino cambiano solo la vista.
 * Una barra in basso conta le modifiche e le applica tutte insieme con "Salva e pubblica" (o le annulla).
 * Aprire un elemento in modifica con modifiche in sospeso chiede prima di salvarle o annullarle.
 */
export default function StagedGrid({ list, items, className, layout = "grid", trailing }: StagedGridProps) {
  const router = useRouter();
  const serverOrder = useMemo(() => items.map((item) => item.id), [items]);
  const serverKey = serverOrder.join(",") + "|" + items.map((item) => Number(item.published)).join("");

  const [state, setState] = useState({ key: serverKey, order: serverOrder, visibility: {} as Record<string, boolean>, trash: [] as string[] });
  // Nuovi dati dal server (dopo un salvataggio o un'altra modifica): si riparte da quelli.
  const current = state.key === serverKey ? state : { key: serverKey, order: serverOrder, visibility: {}, trash: [] };

  const [error, setError] = useState("");
  const [blocked, setBlocked] = useState(false);
  const [saving, startSaving] = useTransition();
  const dndId = useId();

  const byId = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);
  const orderChanged = current.order.join(",") !== serverOrder.join(",");
  const changes = (orderChanged ? 1 : 0) + Object.keys(current.visibility).length + current.trash.length;
  const dirty = changes > 0;

  // Avviso prima di chiudere o ricaricare la scheda con modifiche in sospeso.
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const update = (next: Partial<typeof current>) => {
    setError("");
    setBlocked(false);
    setState({ ...current, ...next });
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    update({ order: arrayMove(current.order, current.order.indexOf(String(active.id)), current.order.indexOf(String(over.id))) });
  };

  const isPublished = (id: string) => current.visibility[id] ?? byId.get(id)?.published ?? false;

  const toggle = (id: string) => {
    const original = byId.get(id)?.published ?? false;
    const next = !isPublished(id);
    const visibility = { ...current.visibility };
    if (next === original) delete visibility[id];
    else visibility[id] = next;
    update({ visibility });
  };

  const toggleTrash = (id: string) => update({ trash: current.trash.includes(id) ? current.trash.filter((x) => x !== id) : [...current.trash, id] });

  const reset = () => update({ order: serverOrder, visibility: {}, trash: [] });

  const save = () =>
    startSaving(async () => {
      const result = await applyGridChanges(list, {
        ...(orderChanged && { order: current.order }),
        visibility: current.visibility,
        trash: current.trash,
      });
      if (result.error) setError(result.error);
      else router.refresh();
    });

  const summary = [
    orderChanged && "ordine",
    Object.keys(current.visibility).length && `${Object.keys(current.visibility).length} visibilità`,
    current.trash.length && `${current.trash.length} da eliminare`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div>
      <DndContext id={dndId} sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd} accessibility={{ screenReaderInstructions: { draggable: INSTRUCTIONS } }}>
        <SortableContext items={current.order} strategy={layout === "grid" ? rectSortingStrategy : verticalListSortingStrategy}>
          <ul className={className} aria-busy={saving}>
            {current.order.map((id, index) => {
              const item = byId.get(id);
              if (!item) return null;
              const published = isPublished(id);
              const trashed = current.trash.includes(id);
              const changed = id in current.visibility || trashed;
              return (
                <Cell key={id} id={id} index={index}>
                  <div className={`h-full transition-opacity ${trashed ? "opacity-30" : !published ? "opacity-55" : ""} ${changed ? "rounded-[22px] ring-2 ring-accent ring-offset-2 ring-offset-[#0a0908]" : ""}`}>
                    {dirty ? (
                      <button type="button" onClick={() => setBlocked(true)} className="block h-full w-full cursor-pointer text-left" aria-label={`Modifica ${item.title}`}>
                        {item.content}
                      </button>
                    ) : (
                      <Link href={item.editHref} scroll={false} className="block h-full" aria-label={`Modifica ${item.title}`}>
                        {item.content}
                      </Link>
                    )}
                  </div>
                  {(!published || trashed) && (
                    <span className="font-s-mono bg-accent text-foreground pointer-events-none absolute top-14 left-3 z-10 rounded-full px-2.5 py-1 text-[10px] tracking-[0.14em] uppercase">
                      {trashed ? "Da eliminare" : "Nascosto"}
                    </span>
                  )}
                  <div className="absolute top-3 right-3 z-10 flex gap-1.5">
                    <button type="button" onClick={() => toggle(id)} aria-label={published ? "Nascondi dal sito" : "Mostra sul sito"} title={published ? "Nascondi dal sito" : "Mostra sul sito"} className={iconButtonClass()}>
                      {published ? <IconEye /> : <IconEyeOff />}
                    </button>
                    {dirty ? (
                      <button type="button" onClick={() => setBlocked(true)} aria-label={`Modifica ${item.title}`} title="Modifica" className={iconButtonClass("accent")}>
                        <IconEdit />
                      </button>
                    ) : (
                      <Link href={item.editHref} scroll={false} aria-label={`Modifica ${item.title}`} title="Modifica" className={iconButtonClass("accent")}>
                        <IconEdit />
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleTrash(id)}
                      aria-label={trashed ? "Annulla eliminazione" : "Sposta nel cestino"}
                      title={trashed ? "Annulla eliminazione" : "Sposta nel cestino"}
                      className={iconButtonClass(trashed ? "accent" : "danger")}
                    >
                      <IconTrash />
                    </button>
                  </div>
                </Cell>
              );
            })}
            {trailing && <li className="list-none">{trailing}</li>}
          </ul>
        </SortableContext>
      </DndContext>

      {/* Barra fluttuante: compare solo con modifiche in sospeso. */}
      {(dirty || error) && (
        <div className="fixed inset-x-0 bottom-5 z-40 flex justify-center px-4" role="region" aria-label="Modifiche non salvate">
          <div className="border-accent/50 bg-s-surface/95 flex max-w-full flex-wrap items-center gap-x-4 gap-y-2 rounded-full border py-2 pr-2 pl-5 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.8)] backdrop-blur-xl">
            <span className="flex items-center gap-2">
              <i className="s-pill-dot" aria-hidden />
              <span className="text-background text-[14px] font-medium">
                {changes} {changes === 1 ? "modifica" : "modifiche"} non salvate
              </span>
              {summary && <span className="font-s-mono text-s-muted hidden text-[11px] tracking-[0.1em] uppercase sm:inline">{summary}</span>}
            </span>
            {(error || blocked) && (
              <span role="alert" className="text-accent w-full px-1 text-[13px] sm:w-auto">
                {error || "Salva o annulla prima di aprire un elemento."}
              </span>
            )}
            <span className="flex gap-2">
              <button type="button" onClick={reset} disabled={saving} className={buttonClass("ghost", "sm")}>
                Annulla
              </button>
              <button type="button" onClick={save} disabled={saving || !dirty} className={buttonClass("primary", "sm")}>
                {saving ? "Salvataggio…" : "Salva e pubblica"}
              </button>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
