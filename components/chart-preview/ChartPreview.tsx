"use client";

import {useEffect, useRef, useState} from "react";
import ReactMarkdown from "react-markdown";
import {Button} from "@astryxdesign/core/Button";
import {Icon} from "@astryxdesign/core/Icon";
import {IconButton} from "@astryxdesign/core/IconButton";
import {Selector} from "@astryxdesign/core/Selector";
import {parseChordPro} from "@/lib/chordpro/parser";
import {transposeDocument} from "@/lib/chordpro/transpose";
import type {AccidentalPreference, PdfOptions} from "@/lib/chordpro/types";
import type {SongDetails} from "../types";

type ChartPreviewProps = {song: SongDetails; onClose: () => void};

export function ChartPreview({song, onClose}: ChartPreviewProps) {
  const [preference, setPreference] = useState<AccidentalPreference>("sharp");
  const [zoom, setZoom] = useState(100);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [options, setOptions] = useState<PdfOptions>({paperSize: "a4", orientation: "portrait", columns: 1, fontSize: 11, margin: 48, notesStyle: "below", accidentalPreference: "sharp"});
  const chartDocument = transposeDocument(parseChordPro(song.chordproContent), song.transposeSemitones, preference);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  const exportPdf = async () => {
    setIsExporting(true);
    setExportMessage("");
    const response = await fetch(`/api/songs/${song.id}/export`, {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({...options, accidentalPreference: preference})});
    if (!response.ok) {
      setExportMessage("Export failed. Check the chart and try again.");
      setIsExporting(false);
      return;
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${song.title.replace(/[^a-z0-9]+/gi, "-") || "chart"}.pdf`;
    anchor.click();
    URL.revokeObjectURL(url);
    setIsExporting(false);
    setExportMessage("PDF ready");
  };

  return (
    <dialog
      ref={dialogRef}
      className={isMaximized ? "preview-dialog is-maximized" : "preview-dialog"}
      aria-labelledby="preview-heading"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <section className="preview-window">
        <header className="preview-toolbar">
          <section>
            <p className="eyebrow">Preview</p>
            <h1 id="preview-heading">{song.title}</h1>
          </section>
          <section className="preview-toolbar-controls">
            <Selector label="Chord display" isLabelHidden value={preference} onChange={(value) => setPreference(value as AccidentalPreference)} options={[{value: "sharp", label: "Sharps"}, {value: "flat", label: "Flats"}]} />
            <Button label="Zoom out" variant="ghost" size="sm" onClick={() => setZoom((value) => Math.max(75, value - 10))} />
            <p className="zoom-label">{zoom}%</p>
            <Button label="Zoom in" variant="ghost" size="sm" onClick={() => setZoom((value) => Math.min(140, value + 10))} />
            <IconButton label={isMaximized ? "Restore preview" : "Maximize preview"} tooltip={isMaximized ? "Restore preview" : "Maximize preview"} icon={<Icon icon="viewColumns" />} variant="ghost" size="sm" onClick={() => setIsMaximized((value) => !value)} />
            <IconButton label="Close preview" tooltip="Close preview" icon={<Icon icon="close" />} variant="ghost" size="sm" onClick={onClose} />
          </section>
        </header>
        <section className="preview-content">
          <aside className="preview-settings" aria-label="Export settings">
            <section>
              <p className="eyebrow">Export</p>
              <h2>PDF settings</h2>
            </section>
            <Selector label="Paper size" value={options.paperSize} onChange={(value) => setOptions((current) => ({...current, paperSize: value as PdfOptions["paperSize"]}))} options={[{value: "a4", label: "A4"}, {value: "letter", label: "Letter"}]} />
            <Selector label="Orientation" value={options.orientation} onChange={(value) => setOptions((current) => ({...current, orientation: value as PdfOptions["orientation"]}))} options={[{value: "portrait", label: "Portrait"}, {value: "landscape", label: "Landscape"}]} />
            <Selector label="Columns" value={String(options.columns)} onChange={(value) => setOptions((current) => ({...current, columns: Number(value) as 1 | 2}))} options={[{value: "1", label: "One column"}, {value: "2", label: "Two columns"}]} />
            <Selector label="Font size" value={String(options.fontSize)} onChange={(value) => setOptions((current) => ({...current, fontSize: Number(value)}))} options={[{value: "9", label: "9 pt"}, {value: "11", label: "11 pt"}, {value: "13", label: "13 pt"}, {value: "15", label: "15 pt"}]} />
            <Selector label="Margins" value={String(options.margin)} onChange={(value) => setOptions((current) => ({...current, margin: Number(value)}))} options={[{value: "32", label: "Compact margins"}, {value: "48", label: "Standard margins"}, {value: "64", label: "Wide margins"}]} />
            <Selector label="Notes" value={options.notesStyle} onChange={(value) => setOptions((current) => ({...current, notesStyle: value as PdfOptions["notesStyle"]}))} options={[{value: "below", label: "Below chart"}, {value: "side", label: "Beside chart"}, {value: "hidden", label: "Hide notes"}]} />
            <Button label="Export PDF" variant="primary" isLoading={isExporting} onClick={() => void exportPdf()} />
            <p className="export-message" aria-live="polite">{exportMessage}</p>
            <section className="song-map">
              <h2>Song map</h2>
              <ol>{chartDocument.sections.map((section) => <li key={section.id}>{section.label}</li>)}</ol>
            </section>
          </aside>
          <article className="paper-preview" style={{"--preview-scale": zoom / 100} as React.CSSProperties}>
            <header className="paper-header">
              <p className="paper-kicker">Chord chart</p>
              <h2>{song.title}</h2>
              {song.artist ? <p>{song.artist}{song.album ? ` · ${song.album}` : ""}</p> : null}
              <p className="paper-facts">{[song.currentKey && `Key ${song.currentKey}`, song.bpm && `${song.bpm} BPM`, song.timeSignature].filter(Boolean).join("  ·  ")}</p>
            </header>
            <section className="chart-body" style={{"--preview-columns": options.columns} as React.CSSProperties}>
              {chartDocument.errors.length > 0 ? <section className="preview-errors" role="alert"><strong>Parser warnings</strong><ul>{chartDocument.errors.map((error) => <li key={`${error.line}-${error.message}`}>Line {error.line}: {error.message}</li>)}</ul></section> : null}
              {chartDocument.sections.map((section) => (
                <section className="preview-section" key={section.id}>
                  <h3>{section.label}</h3>
                  <ul className="chart-lines">
                    {section.lines.map((line, lineIndex) => {
                      if (line.kind === "pagebreak") return <li className="chart-pagebreak" key={`${section.id}-page-${lineIndex}`} aria-label="Page break" />;
                      if (line.kind === "comment") return <li className="chart-comment" key={`${section.id}-comment-${lineIndex}`}>{line.text}</li>;
                      return <li className="chart-line" key={`${section.id}-line-${lineIndex}`}><ul className="chart-line-segments">{line.segments.map((segment, segmentIndex) => <li key={`${section.id}-${lineIndex}-${segmentIndex}`}><strong>{segment.chord ?? " "}</strong><em>{segment.lyrics || " "}</em></li>)}</ul></li>;
                    })}
                  </ul>
                </section>
              ))}
              {options.notesStyle !== "hidden" && song.notes.trim() ? <section className="paper-notes"><h3>Notes</h3><ReactMarkdown>{song.notes}</ReactMarkdown></section> : null}
            </section>
          </article>
        </section>
      </section>
    </dialog>
  );
}
