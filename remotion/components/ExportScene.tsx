import {interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";
import {COLORS, FONTS, SHADOWS} from "../theme";
import {Reveal, SceneChrome, TinyDot} from "./Primitives";

export function ExportScene() {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const progress = spring({frame: frame - 18, fps, config: {damping: 200, stiffness: 75}});
  const paperY = interpolate(progress, [0, 1], [300, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const selectProgress = interpolate(frame, [62, 92], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});

  return (
    <>
      <SceneChrome label="04 / Export" />
      <Reveal delay={6}><h2 style={{position: "absolute", top: 188, left: 180, margin: 0, fontFamily: FONTS.sans, fontSize: 42, fontWeight: 650, letterSpacing: "-0.055em", lineHeight: 1.02}}>From screen<br />to music stand.</h2></Reveal>
      <span style={{position: "absolute", top: 308, left: 180, color: COLORS.muted, fontFamily: FONTS.sans, fontSize: 15}}>A clean, selectable-text PDF. Ready for rehearsal.</span>
      <span style={{position: "absolute", top: 132, left: 860, width: 690, height: 780, transform: `translateY(${paperY}px)`, padding: "60px 72px", backgroundColor: COLORS.paper, border: `1px solid ${COLORS.line}`, boxShadow: SHADOWS.paper, overflow: "hidden"}}>
        <span style={{display: "block", paddingBottom: 24, borderBottom: `1px solid ${COLORS.line}`, textAlign: "center"}}><span style={{display: "block", color: COLORS.cobalt, fontFamily: FONTS.mono, fontSize: 9, letterSpacing: "0.13em"}}>IBC CHARTS PRO · ORIGINAL</span><strong style={{display: "block", marginTop: 14, color: COLORS.ink, fontFamily: FONTS.sans, fontSize: 30, fontWeight: 650, letterSpacing: "-0.05em"}}>Open Hands</strong><span style={{display: "block", marginTop: 6, color: COLORS.muted, fontFamily: FONTS.sans, fontSize: 11}}>Key of A · 76 bpm</span></span>
        <span style={{display: "grid", gap: 30, marginTop: 40, color: COLORS.ink, fontFamily: FONTS.mono, fontSize: 13, lineHeight: 1.7}}><span><strong style={{display: "block", color: COLORS.cobalt, fontSize: 10, letterSpacing: "0.1em"}}>VERSE</strong><span style={{display: "block", marginTop: 8, color: COLORS.cobalt}}>A&nbsp;&nbsp;&nbsp;&nbsp; D&nbsp;&nbsp;&nbsp;&nbsp; F#m</span><span style={{display: "block"}}>Hold the morning open</span><span style={{display: "block", color: COLORS.cobalt}}>E&nbsp;&nbsp;&nbsp;&nbsp; A</span><span style={{display: "block"}}>Let the quiet in</span></span><span style={{height: 1, backgroundColor: COLORS.line}} /><span><strong style={{display: "block", color: COLORS.cobalt, fontSize: 10, letterSpacing: "0.1em"}}>CHORUS</strong><span style={{display: "block", marginTop: 8, color: COLORS.cobalt}}>D&nbsp;&nbsp;&nbsp;&nbsp; A&nbsp;&nbsp;&nbsp;&nbsp; E</span><span style={{display: "block"}}>Make room for the song</span></span></span>
        <span style={{position: "absolute", right: 36, bottom: 34, display: "flex", alignItems: "center", gap: 7, color: COLORS.success, fontFamily: FONTS.sans, fontSize: 10}}><TinyDot color={COLORS.success} /> selectable text</span>
        <span style={{position: "absolute", left: 72, bottom: 34, width: `${selectProgress * 160}px`, height: 2, backgroundColor: COLORS.cobalt, opacity: 0.6}} />
      </span>
    </>
  );
}
