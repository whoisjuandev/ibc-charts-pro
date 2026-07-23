"use client";

import {useEffect, useState, useTransition, useDeferredValue} from "react";
import {Button} from "@astryxdesign/core/Button";
import {Icon} from "@astryxdesign/core/Icon";
import {IconButton} from "@astryxdesign/core/IconButton";
import {Selector} from "@astryxdesign/core/Selector";
import {TextArea} from "@astryxdesign/core/TextArea";
import {TextInput} from "@astryxdesign/core/TextInput";
import {parseChordPro, sectionTypeLabel} from "@/lib/chordpro/parser";
import {transposeKey} from "@/lib/chordpro/transpose";
import type {AccidentalPreference, SectionType} from "@/lib/chordpro/types";
import type {SongDetails} from "../types";

type ChartEditorProps = {song: SongDetails; onSaved: (song: SongDetails) => void; onPreview: () => void};

const sectionOptions = [
  {value: "intro", label: "Intro"},
  {value: "verse", label: "Verse"},
  {value: "pre-chorus", label: "Pre-Chorus"},
  {value: "chorus", label: "Chorus"},
  {value: "bridge", label: "Bridge"},
  {value: "outro", label: "Outro"},
  {value: "tag", label: "Tag"},
  {value: "custom", label: "Custom"},
];

function sourceForType(type: SectionType): string {
  return type === "custom" ? "" : `{start_of_${type.replace("-", "_")}}`;
}

function composeSource(source: string, sections: ReturnType<typeof parseChordPro>["sections"]): string {
  const document = parseChordPro(source);
  const metadata = [
    document.metadata.title && `{title: ${document.metadata.title}}`,
    document.metadata.artist && `{artist: ${document.metadata.artist}}`,
    document.metadata.album && `{album: ${document.metadata.album}}`,
    document.metadata.key && `{key: ${document.metadata.key}}`,
    document.metadata.tempo && `{tempo: ${document.metadata.tempo}}`,
    document.metadata.time && `{time: ${document.metadata.time}}`,
  ].filter(Boolean);
  const sectionSource = sections.map((section) => {
    if (section.type === "custom") return `{section: ${section.label}}\n${section.source}`;
    const directive = sourceForType(section.type);
    return `${directive}\n${section.source}\n{end_of_${section.type.replace("-", "_")}}`;
  });
  return [...metadata, ...sectionSource].join("\n");
}

function reorderSections(source: string, sections: ReturnType<typeof parseChordPro>["sections"], from: number, to: number): string {
  const next = [...sections];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return composeSource(source, next);
}

export function ChartEditor({song, onSaved, onPreview}: ChartEditorProps) {
  const [title, setTitle] = useState(song.title);
  const [artist, setArtist] = useState(song.artist);
  const [album, setAlbum] = useState(song.album);
  const [originalKey, setOriginalKey] = useState(song.originalKey);
  const [currentKey, setCurrentKey] = useState(song.currentKey);
  const [transposeSemitones, setTransposeSemitones] = useState(song.transposeSemitones);
  const [bpm, setBpm] = useState(song.bpm?.toString() ?? "");
  const [timeSignature, setTimeSignature] = useState(song.timeSignature);
  const [source, setSource] = useState(song.chordproContent);
  const [notes, setNotes] = useState(song.notes);
  const [preference, setPreference] = useState<AccidentalPreference>("sharp");
  const [activeSection, setActiveSection] = useState(0);
  const [status, setStatus] = useState("");
  const [isSaving, startSaving] = useTransition();
  const deferredSource = useDeferredValue(source);
  const parsed = parseChordPro(deferredSource);

  useEffect(() => {
    setTitle(song.title);
    setArtist(song.artist);
    setAlbum(song.album);
    setOriginalKey(song.originalKey);
    setCurrentKey(song.currentKey);
    setTransposeSemitones(song.transposeSemitones);
    setBpm(song.bpm?.toString() ?? "");
    setTimeSignature(song.timeSignature);
    setSource(song.chordproContent);
    setNotes(song.notes);
    setActiveSection(0);
    setStatus("");
  }, [song.id]);

  const save = async (shouldPreview = false) => {
    if (!title.trim()) {
      setStatus("A title is required.");
      return;
    }
    setStatus("");
    const response = await fetch(`/api/songs/${song.id}`, {
      method: "PUT",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        title,
        artist,
        album,
        originalKey,
        currentKey,
        transposeSemitones,
        bpm: bpm ? Number(bpm) : null,
        timeSignature,
        duration: song.duration,
        coverImage: song.coverImage,
        chordproContent: source,
        notes,
      }),
    });
    if (!response.ok) {
      setStatus("Could not save this chart.");
      return;
    }
    const payload = (await response.json()) as {song: SongDetails};
    onSaved(payload.song);
    setStatus("Saved locally");
    if (shouldPreview) onPreview();
  };

  const updateTranspose = (delta: number) => {
    const next = Math.max(-24, Math.min(24, transposeSemitones + delta));
    setTransposeSemitones(next);
    setCurrentKey(transposeKey(originalKey, next, preference));
  };

  const updateSectionType = (type: SectionType) => {
    const sections = parsed.sections.map((section, index) => index === activeSection ? {...section, type, label: type === "custom" ? "Custom" : sectionTypeLabel(type)} : section);
    setSource(composeSource(source, sections));
  };

  const addSection = () => {
    const sections = [...parsed.sections, {id: `section-${parsed.sections.length + 1}`, label: "Verse", type: "verse" as const, lines: [], source: ""}];
    setSource(composeSource(source, sections));
    setActiveSection(sections.length - 1);
  };

  const duplicateSection = () => {
    const section = parsed.sections[activeSection];
    if (!section) return;
    const sections = [...parsed.sections.slice(0, activeSection + 1), {...section, id: `${section.id}-copy`}, ...parsed.sections.slice(activeSection + 1)];
    setSource(composeSource(source, sections));
    setActiveSection(activeSection + 1);
  };

  const removeSection = () => {
    if (parsed.sections.length <= 1) return;
    setSource(composeSource(source, parsed.sections.filter((_, index) => index !== activeSection)));
    setActiveSection(Math.max(0, activeSection - 1));
  };

  const moveSection = (direction: -1 | 1) => {
    const target = activeSection + direction;
    if (target < 0 || target >= parsed.sections.length) return;
    setSource(reorderSections(source, parsed.sections, activeSection, target));
    setActiveSection(target);
  };

  return (
    <section className="editor-panel">
      <header className="editor-header">
        <section>
          <p className="eyebrow">Chart editor</p>
          <h1>{title || "Untitled chart"}</h1>
        </section>
        <section className="editor-actions">
          <p className="save-status" aria-live="polite">{status}</p>
          <Button label="Save" variant="secondary" isLoading={isSaving} onClick={() => startSaving(() => void save())} />
          <Button label="Save & preview" variant="primary" isLoading={isSaving} onClick={() => startSaving(() => void save(true))} />
        </section>
      </header>
      <form className="editor-scroll" onSubmit={(event) => event.preventDefault()}>
        <section className="metadata-grid" aria-labelledby="metadata-heading">
          <h2 id="metadata-heading">Chart details</h2>
          <TextInput label="Title" value={title} onChange={setTitle} isRequired />
          <TextInput label="Artist" value={artist} onChange={setArtist} />
          <TextInput label="Album" value={album} onChange={setAlbum} isOptional />
          <TextInput label="Original key" value={originalKey} onChange={setOriginalKey} description="The source key stays unchanged." />
          <TextInput label="Current key" value={currentKey} onChange={setCurrentKey} />
          <TextInput label="BPM" value={bpm} onChange={setBpm} type="text" />
          <TextInput label="Time signature" value={timeSignature} onChange={setTimeSignature} placeholder="4/4" />
          <section className="transpose-control" aria-label="Transpose chart">
            <p className="field-label">Transpose</p>
            <section className="stepper-row">
              <Button label="Down" variant="ghost" size="sm" onClick={() => updateTranspose(-1)} icon={<Icon icon="arrowDown" size="sm" />} />
              <strong>{transposeSemitones > 0 ? `+${transposeSemitones}` : transposeSemitones}</strong>
              <Button label="Up" variant="ghost" size="sm" onClick={() => updateTranspose(1)} icon={<Icon icon="arrowUp" size="sm" />} />
            </section>
          </section>
          <Selector label="Chord display" value={preference} onChange={(value) => setPreference(value as AccidentalPreference)} options={[{value: "sharp", label: "Sharps (C#)"}, {value: "flat", label: "Flats (Db)"}]} />
        </section>
        <section className="section-editor" aria-labelledby="section-heading">
          <header className="section-editor-header">
            <section>
              <h2 id="section-heading">Song map</h2>
              <p>Reorder sections without losing the source text.</p>
            </section>
            <Button label="Add section" variant="secondary" size="sm" onClick={addSection} />
          </header>
          <nav className="section-chips" aria-label="Song sections">
            {parsed.sections.map((section, index) => (
              <button type="button" key={`${section.id}-${index}`} className={index === activeSection ? "section-chip is-active" : "section-chip"} onClick={() => setActiveSection(index)}>
                {index + 1}. {section.label}
              </button>
            ))}
          </nav>
          <section className="section-tools">
            <Selector label="Selected section type" isLabelHidden value={parsed.sections[activeSection]?.type ?? "custom"} onChange={(value) => updateSectionType(value as SectionType)} options={sectionOptions} />
            <IconButton label="Move section up" tooltip="Move section up" icon={<Icon icon="arrowUp" />} variant="ghost" size="sm" onClick={() => moveSection(-1)} isDisabled={activeSection === 0} />
            <IconButton label="Move section down" tooltip="Move section down" icon={<Icon icon="arrowDown" />} variant="ghost" size="sm" onClick={() => moveSection(1)} isDisabled={activeSection === parsed.sections.length - 1} />
            <IconButton label="Duplicate section" tooltip="Duplicate section" icon={<Icon icon="copy" />} variant="ghost" size="sm" onClick={duplicateSection} />
            <IconButton label="Delete section" tooltip="Delete section" icon={<Icon icon="close" />} variant="ghost" size="sm" onClick={removeSection} isDisabled={parsed.sections.length <= 1} />
          </section>
        </section>
        <section className="source-editor" aria-labelledby="source-heading">
          <header className="source-header">
            <section>
              <h2 id="source-heading">ChordPro source</h2>
              <p>Use chord tokens such as <code>[C]</code> above each lyric phrase.</p>
            </section>
            <p className="source-count">{source.length.toLocaleString()} characters</p>
          </header>
          <TextArea label="ChordPro source" isLabelHidden value={source} onChange={setSource} rows={18} hasSpellCheck={false} />
          {parsed.errors.length > 0 ? (
            <section className="parser-errors" role="alert" aria-labelledby="parser-errors-heading">
              <h3 id="parser-errors-heading">Parser warnings</h3>
              <ul>{parsed.errors.map((error) => <li key={`${error.line}-${error.message}`}>Line {error.line}: {error.message}</li>)}</ul>
            </section>
          ) : null}
        </section>
        <section className="notes-editor" aria-labelledby="notes-heading">
          <header className="notes-header">
            <section>
              <h2 id="notes-heading">Markdown notes</h2>
              <p>Keep rehearsal cues and arrangement notes separate from the chart source.</p>
            </section>
            <p className="source-count">{notes.length.toLocaleString()} characters</p>
          </header>
          <TextArea label="Markdown notes" isLabelHidden value={notes} onChange={setNotes} rows={7} hasSpellCheck />
        </section>
      </form>
    </section>
  );
}
