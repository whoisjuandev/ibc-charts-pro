"use client";

import {useDeferredValue, useEffect, useState, useTransition} from "react";
import {Button} from "@astryxdesign/core/Button";
import {Icon} from "@astryxdesign/core/Icon";
import {Tab, TabList} from "@astryxdesign/core/TabList";
import {ChartEditor} from "./chart-editor/ChartEditor";
import {ChartPreview} from "./chart-preview/ChartPreview";
import {LibraryPanel} from "./library/LibraryPanel";
import type {SongDetails, SongSummary} from "./types";

type ChartStudioProps = {initialSongs: SongSummary[]};

export function ChartStudio({initialSongs}: ChartStudioProps) {
  const [songs, setSongs] = useState(initialSongs);
  const [selectedId, setSelectedId] = useState(initialSongs[0]?.id ?? null);
  const [selectedSong, setSelectedSong] = useState<SongDetails | null>(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"title" | "modified" | "created">("modified");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [isLoading, startTransition] = useTransition();
  const deferredSearch = useDeferredValue(search);

  const refreshSongs = async () => {
    const response = await fetch(`/api/songs?search=${encodeURIComponent(deferredSearch)}&sort=${sort}`, {cache: "no-store"});
    if (!response.ok) return;
    const payload = (await response.json()) as {songs: SongSummary[]};
    setSongs(payload.songs);
  };

  useEffect(() => {
    startTransition(() => {
      void refreshSongs();
    });
  }, [deferredSearch, sort]);

  useEffect(() => {
    if (!selectedId) {
      setSelectedSong(null);
      return;
    }
    startTransition(() => {
      void fetch(`/api/songs/${selectedId}`, {cache: "no-store"})
        .then((response) => (response.ok ? response.json() : null))
        .then((payload: {song: SongDetails} | null) => setSelectedSong(payload?.song ?? null));
    });
  }, [selectedId]);

  const handleNew = async () => {
    const response = await fetch("/api/songs", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        title: "Untitled chart",
        artist: "",
        album: "",
        originalKey: "",
        currentKey: "",
        transposeSemitones: 0,
        bpm: null,
        timeSignature: "",
        duration: null,
        coverImage: null,
        chordproContent: "{start_of_verse}\n\n{end_of_verse}",
        notes: "",
      }),
    });
    if (!response.ok) return;
    const payload = (await response.json()) as {song: SongDetails};
    setSelectedId(payload.song.id);
    setSelectedSong(payload.song);
    await refreshSongs();
  };

  const handleSaved = (song: SongDetails) => {
    setSelectedSong(song);
    setSelectedId(song.id);
    void refreshSongs();
  };

  const handleDeleted = (id: string) => {
    const remaining = songs.filter((song) => song.id !== id);
    setSongs(remaining);
    setSelectedId(remaining[0]?.id ?? null);
    setSelectedSong(null);
  };

  return (
    <main className="studio-shell">
      <header className="studio-header">
        <section className="brand-lockup" aria-label="Local Chart Studio">
          <p className="brand-mark">LC</p>
          <section>
            <p className="brand-name">Local Chart Studio</p>
            <p className="brand-caption">ChordPro workspace</p>
          </section>
        </section>
        <nav aria-label="Primary workspace">
          <TabList value="charts" onChange={() => undefined} size="sm">
            <Tab value="charts" label="Charts" />
          </TabList>
        </nav>
        <section className="header-actions">
          <p className="local-status"><Icon icon="check" size="sm" /> Stored locally</p>
          <Button label="New chart" variant="primary" size="sm" onClick={handleNew} />
        </section>
      </header>
      <section className="studio-body">
        <LibraryPanel
          songs={songs}
          selectedId={selectedId}
          search={search}
          sort={sort}
          isLoading={isLoading}
          onSearch={setSearch}
          onSort={setSort}
          onSelect={setSelectedId}
          onNew={handleNew}
          onDeleted={handleDeleted}
          onDuplicated={(song) => {
            setSelectedId(song.id);
            setSelectedSong(song);
            void refreshSongs();
          }}
        />
        <section className="editor-workspace" aria-label="Chart workspace">
          {selectedSong ? (
            <ChartEditor song={selectedSong} onSaved={handleSaved} onPreview={() => setPreviewOpen(true)} />
          ) : (
            <section className="workspace-empty">
              <p className="eyebrow">Charts</p>
              <h1>Start with a clean chart.</h1>
              <p>Create a local ChordPro document, then shape the preview for rehearsal or export.</p>
              <Button label="Create your first chart" variant="primary" onClick={handleNew} />
            </section>
          )}
        </section>
      </section>
      {previewOpen && selectedSong ? <ChartPreview song={selectedSong} onClose={() => setPreviewOpen(false)} /> : null}
    </main>
  );
}
