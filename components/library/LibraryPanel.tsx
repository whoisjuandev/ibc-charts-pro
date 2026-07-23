"use client";

import {useState} from "react";
import {AlertDialog} from "@astryxdesign/core/AlertDialog";
import {Badge} from "@astryxdesign/core/Badge";
import {Button} from "@astryxdesign/core/Button";
import {Selector} from "@astryxdesign/core/Selector";
import {TextInput} from "@astryxdesign/core/TextInput";
import type {SongDetails, SongSummary} from "../types";

type SortOption = "title" | "modified" | "created";
type LibraryPanelProps = {
  songs: SongSummary[];
  selectedId: string | null;
  search: string;
  sort: SortOption;
  isLoading: boolean;
  onSearch: (value: string) => void;
  onSort: (value: SortOption) => void;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDeleted: (id: string) => void;
  onDuplicated: (song: SongDetails) => void;
};

function dateLabel(timestamp: number): string {
  return new Intl.DateTimeFormat("en", {month: "short", day: "numeric"}).format(new Date(timestamp));
}

export function LibraryPanel({songs, selectedId, search, sort, isLoading, onSearch, onSort, onSelect, onNew, onDeleted, onDuplicated}: LibraryPanelProps) {
  const [deleteTarget, setDeleteTarget] = useState<SongSummary | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const duplicate = async (id: string) => {
    const response = await fetch(`/api/songs/${id}/duplicate`, {method: "POST"});
    if (!response.ok) return;
    const payload = (await response.json()) as {song: SongDetails};
    onDuplicated(payload.song);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    const response = await fetch(`/api/songs/${deleteTarget.id}`, {method: "DELETE"});
    setIsDeleting(false);
    if (response.ok) {
      onDeleted(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  return (
    <aside className="library-panel" aria-label="Chart library">
      <header className="library-header">
        <section>
          <p className="eyebrow">Library</p>
          <h1>Your charts</h1>
        </section>
        <Badge label={`${songs.length}`} variant="neutral" />
      </header>
      <form className="library-controls" onSubmit={(event) => event.preventDefault()}>
        <TextInput label="Search charts" isLabelHidden value={search} onChange={onSearch} placeholder="Search title, artist, album" hasClear isLoading={isLoading} />
        <Selector
          label="Sort charts"
          isLabelHidden
          value={sort}
          onChange={(value) => onSort(value as SortOption)}
          options={[
            {value: "modified", label: "Recently modified"},
            {value: "title", label: "Title"},
            {value: "created", label: "Date created"},
          ]}
        />
      </form>
      <section className="library-list" aria-live="polite">
        {songs.length === 0 ? (
          <section className="empty-library">
            <p className="eyebrow">No matches</p>
            <p>Try a different search or create a new chart.</p>
            <Button label="New chart" variant="secondary" size="sm" onClick={onNew} />
          </section>
        ) : (
          <ul>
            {songs.map((song) => (
              <li key={song.id} className={song.id === selectedId ? "library-row is-selected" : "library-row"}>
                <button type="button" className="library-row-select" onClick={() => onSelect(song.id)} aria-current={song.id === selectedId ? "true" : undefined}>
                  <strong>{song.title}</strong>
                  <small>{song.artist || "No artist"}</small>
                  <small>{song.sectionCount} sections · {dateLabel(song.updatedAt)}</small>
                </button>
                <section className="library-row-actions" aria-label={`${song.title} actions`}>
                  <Button label="Duplicate" variant="ghost" size="sm" onClick={() => void duplicate(song.id)} />
                  <Button label="Delete" variant="ghost" size="sm" onClick={() => setDeleteTarget(song)} />
                </section>
              </li>
            ))}
          </ul>
        )}
      </section>
      <AlertDialog
        isOpen={Boolean(deleteTarget)}
        onOpenChange={(isOpen) => {
          if (!isOpen && !isDeleting) setDeleteTarget(null);
        }}
        title="Delete chart?"
        description={`This permanently removes ${deleteTarget?.title ?? "this chart"} from the local library.`}
        actionLabel="Delete chart"
        onAction={confirmDelete}
        isActionLoading={isDeleting}
      />
    </aside>
  );
}
