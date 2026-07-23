import {interpolate, useCurrentFrame} from "remotion";
import {COLORS, FONTS, SHADOWS} from "../theme";
import {ChartRow} from "../types";
import {Reveal, SceneChrome, TinyDot} from "./Primitives";

const songs: ChartRow[] = [
  {title: "Open Hands", detail: "Modern hymn · updated today", key: "G"},
  {title: "Morning Light", detail: "Original · 4 sections", key: "D"},
  {title: "Still Waters", detail: "Acoustic set · 3 sections", key: "A"},
];

function SearchIcon() {
  return <span style={{display: "inline-block", width: 12, height: 12, border: `1px solid ${COLORS.muted}`, borderRadius: "50%", position: "relative"}}><span style={{position: "absolute", width: 5, height: 1, right: -4, bottom: -2, backgroundColor: COLORS.muted, transform: "rotate(45deg)"}} /></span>;
}

export function LibraryScene() {
  const frame = useCurrentFrame();
  const windowX = interpolate(frame, [0, 24], [80, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const selected = interpolate(frame, [40, 92], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});

  return (
    <>
      <SceneChrome label="01 / Library" />
      <Reveal delay={6}>
        <h2 style={{position: "absolute", top: 130, left: 180, margin: 0, maxWidth: 520, fontFamily: FONTS.sans, fontSize: 40, fontWeight: 650, letterSpacing: "-0.05em", lineHeight: 1.05}}>
          Every chart,<br />right where you left it.
        </h2>
      </Reveal>
      <span style={{position: "absolute", top: 244, left: 180, color: COLORS.muted, fontFamily: FONTS.sans, fontSize: 15}}>A calm library for the songs you actually play.</span>
      <span
        style={{
          position: "absolute",
          top: 104,
          right: 180,
          width: 1120,
          height: 744,
          transform: `translateX(${windowX}px)`,
          overflow: "hidden",
          border: `1px solid ${COLORS.line}`,
          borderRadius: 14,
          backgroundColor: COLORS.paper,
          boxShadow: SHADOWS.window,
        }}
      >
        <span style={{display: "grid", gridTemplateColumns: "240px 1fr", height: "100%"}}>
          <span style={{display: "flex", flexDirection: "column", padding: 26, borderRight: `1px solid ${COLORS.line}`, backgroundColor: COLORS.panel}}>
            <span style={{color: COLORS.ink, fontFamily: FONTS.sans, fontSize: 15, fontWeight: 700}}>Library</span>
            <span style={{marginTop: 38, color: COLORS.cobalt, fontFamily: FONTS.sans, fontSize: 12, fontWeight: 650}}>All charts <span style={{float: "right", color: COLORS.faint}}>12</span></span>
            <span style={{marginTop: 20, color: COLORS.muted, fontFamily: FONTS.sans, fontSize: 12}}>Recently opened</span>
            <span style={{marginTop: "auto", display: "flex", alignItems: "center", gap: 8, color: COLORS.muted, fontFamily: FONTS.sans, fontSize: 11}}><TinyDot color={COLORS.success} /> Stored on this device</span>
          </span>
          <span style={{display: "flex", flexDirection: "column", minWidth: 0}}>
            <span style={{display: "flex", alignItems: "center", justifyContent: "space-between", padding: "24px 30px", borderBottom: `1px solid ${COLORS.line}`}}>
              <span style={{color: COLORS.ink, fontFamily: FONTS.sans, fontSize: 24, fontWeight: 650, letterSpacing: "-0.04em"}}>Your charts</span>
              <span style={{display: "flex", alignItems: "center", gap: 10, width: 224, padding: "10px 13px", border: `1px solid ${COLORS.line}`, borderRadius: 7, color: COLORS.faint, fontFamily: FONTS.sans, fontSize: 11}}><SearchIcon /> Search title, artist, key</span>
            </span>
            <span style={{display: "grid", gridTemplateColumns: "1fr 92px", padding: "22px 30px 12px", color: COLORS.faint, fontFamily: FONTS.mono, fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase"}}><span>Title</span><span>Key</span></span>
            {songs.map((song, index) => (
              <span key={song.title} style={{display: "grid", gridTemplateColumns: "1fr 92px", alignItems: "center", margin: `0 ${selected > 0.5 && index === 0 ? 12 : 0}px`, padding: "17px 18px", borderTop: `1px solid ${COLORS.line}`, borderRadius: selected > 0.5 && index === 0 ? 8 : 0, backgroundColor: selected > 0.5 && index === 0 ? COLORS.cobaltSoft : "transparent", transform: `translateX(${selected > 0.5 && index === 0 ? 0 : 0}px)`}}>
                <span><strong style={{display: "block", color: COLORS.ink, fontFamily: FONTS.sans, fontSize: 14, fontWeight: 650}}>{song.title}</strong><small style={{display: "block", marginTop: 5, color: COLORS.muted, fontFamily: FONTS.sans, fontSize: 11}}>{song.detail}</small></span>
                <span style={{color: selected > 0.5 && index === 0 ? COLORS.cobalt : COLORS.muted, fontFamily: FONTS.mono, fontSize: 12}}>{song.key}</span>
              </span>
            ))}
          </span>
        </span>
      </span>
    </>
  );
}
