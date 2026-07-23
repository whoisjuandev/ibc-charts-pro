import {interpolate, useCurrentFrame} from "remotion";
import {COLORS, FONTS, SHADOWS} from "../theme";
import {Reveal, SceneChrome} from "./Primitives";

const sourceLines = [
  "{title: Open Hands}",
  "{key: G}",
  "",
  "{start_of_verse}",
  "[G]Hold the [C]morning [Em]open",
  "[D]Let the quiet [G]in",
  "{end_of_verse}",
];

export function EditorScene() {
  const frame = useCurrentFrame();
  const reveal = interpolate(frame, [0, 24], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const cursor = Math.min(sourceLines.length - 1, Math.floor(interpolate(frame, [30, 150], [0, sourceLines.length - 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})));

  return (
    <>
      <SceneChrome label="02 / Editor" />
      <Reveal delay={6}>
        <h2 style={{position: "absolute", top: 126, left: 150, margin: 0, fontFamily: FONTS.sans, fontSize: 40, fontWeight: 650, letterSpacing: "-0.05em", lineHeight: 1.05}}>Write in the language<br />your songs already speak.</h2>
      </Reveal>
      <span style={{position: "absolute", top: 240, left: 150, color: COLORS.muted, fontFamily: FONTS.sans, fontSize: 15}}>Source stays simple. The chart stays clear.</span>
      <span style={{position: "absolute", top: 98, right: 110, width: 1180, height: 790, transform: `translateY(${(1 - reveal) * 50}px)`, opacity: reveal, border: `1px solid ${COLORS.line}`, borderRadius: 14, backgroundColor: COLORS.paper, boxShadow: SHADOWS.window, overflow: "hidden"}}>
        <span style={{display: "flex", alignItems: "center", justifyContent: "space-between", height: 58, padding: "0 24px", borderBottom: `1px solid ${COLORS.line}`}}>
          <span style={{color: COLORS.ink, fontFamily: FONTS.sans, fontSize: 13, fontWeight: 700}}>Open Hands <span style={{marginLeft: 8, color: COLORS.faint, fontWeight: 500}}>· saved locally</span></span>
          <span style={{display: "flex", gap: 8}}><span style={{padding: "7px 11px", border: `1px solid ${COLORS.line}`, borderRadius: 6, color: COLORS.muted, fontFamily: FONTS.sans, fontSize: 10}}>Preview</span><span style={{padding: "7px 11px", borderRadius: 6, backgroundColor: COLORS.cobalt, color: COLORS.paper, fontFamily: FONTS.sans, fontSize: 10, fontWeight: 650}}>Export PDF</span></span>
        </span>
        <span style={{display: "grid", gridTemplateColumns: "53% 47%", height: "calc(100% - 58px)"}}>
          <span style={{padding: 28, borderRight: `1px solid ${COLORS.line}`, backgroundColor: COLORS.panel}}>
            <span style={{display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20}}><span style={{color: COLORS.ink, fontFamily: FONTS.sans, fontSize: 12, fontWeight: 700}}>ChordPro source</span><span style={{color: COLORS.faint, fontFamily: FONTS.mono, fontSize: 9}}>7 lines</span></span>
            <span style={{display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 24}}>{["Verse", "Chorus", "Bridge"].map((chip, index) => <span key={chip} style={{padding: "7px 10px", border: `1px solid ${index === 0 ? COLORS.cobalt : COLORS.line}`, borderRadius: 20, backgroundColor: index === 0 ? COLORS.cobaltSoft : COLORS.paper, color: index === 0 ? COLORS.cobalt : COLORS.muted, fontFamily: FONTS.sans, fontSize: 10}}>{chip}</span>)}</span>
            <span style={{display: "grid", gap: 5, padding: "17px 18px", border: `1px solid ${COLORS.line}`, borderRadius: 8, backgroundColor: COLORS.paper, fontFamily: FONTS.mono, fontSize: 13, lineHeight: 1.65}}>
              {sourceLines.map((line, index) => <span key={`${line}-${index}`} style={{display: "grid", gridTemplateColumns: "25px 1fr", color: index === cursor ? COLORS.cobalt : line.startsWith("{") ? COLORS.cobaltDark : COLORS.ink, opacity: line === "" ? 0.3 : 1}}><span style={{color: COLORS.faint, fontSize: 9}}>{String(index + 1).padStart(2, "0")}</span><span>{line || "·"}{index === cursor ? <span style={{display: "inline-block", width: 1, height: 14, marginLeft: 2, verticalAlign: "-2px", backgroundColor: COLORS.cobalt}} /> : null}</span></span>)}
            </span>
          </span>
          <span style={{padding: 34, backgroundColor: COLORS.canvas}}>
            <span style={{display: "block", marginBottom: 48, textAlign: "center"}}><span style={{display: "block", color: COLORS.cobalt, fontFamily: FONTS.mono, fontSize: 9, letterSpacing: "0.12em", textTransform: "uppercase"}}>G · 76 bpm</span><strong style={{display: "block", marginTop: 10, color: COLORS.ink, fontFamily: FONTS.sans, fontSize: 24, fontWeight: 650, letterSpacing: "-0.04em"}}>Open Hands</strong><span style={{display: "block", marginTop: 5, color: COLORS.muted, fontFamily: FONTS.sans, fontSize: 11}}>original arrangement</span></span>
            <span style={{display: "grid", gap: 28, padding: "0 18px", fontFamily: FONTS.mono, fontSize: 15, lineHeight: 1.75}}>
              <span><strong style={{display: "block", color: COLORS.cobalt, fontSize: 13, fontWeight: 650}}>VERSE</strong><span style={{display: "block", marginTop: 6, color: COLORS.cobalt}}>G&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; C&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Em</span><span style={{display: "block", color: COLORS.ink}}>Hold the morning open</span><span style={{display: "block", marginTop: 3, color: COLORS.cobalt}}>D&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; G</span><span style={{display: "block", color: COLORS.ink}}>Let the quiet in</span></span>
              <span style={{height: 1, backgroundColor: COLORS.line}} />
              <span><strong style={{display: "block", color: COLORS.cobalt, fontSize: 13, fontWeight: 650}}>CHORUS</strong><span style={{display: "block", marginTop: 6, color: COLORS.cobalt}}>C&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; G&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; D</span><span style={{display: "block", color: COLORS.ink}}>Make room for the song</span></span>
            </span>
          </span>
        </span>
      </span>
    </>
  );
}
