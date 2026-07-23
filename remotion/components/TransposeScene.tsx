import {interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";
import {COLORS, FONTS, SHADOWS} from "../theme";
import {Reveal, SceneChrome} from "./Primitives";

export function TransposeScene() {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const progress = spring({frame: frame - 18, fps, config: {damping: 200, stiffness: 65}});
  const key = progress > 0.55 ? "A" : "G";
  const x = interpolate(progress, [0, 1], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});

  return (
    <>
      <SceneChrome label="03 / Transpose" />
      <Reveal delay={5}><h2 style={{position: "absolute", top: 142, left: 178, margin: 0, fontFamily: FONTS.sans, fontSize: 42, fontWeight: 650, letterSpacing: "-0.055em", lineHeight: 1.02}}>Find the key<br />that fits the room.</h2></Reveal>
      <span style={{position: "absolute", top: 260, left: 178, color: COLORS.muted, fontFamily: FONTS.sans, fontSize: 15}}>Transpose the view, keep the source untouched.</span>
      <span style={{position: "absolute", top: 134, right: 178, width: 880, height: 612, padding: 52, border: `1px solid ${COLORS.line}`, borderRadius: 14, backgroundColor: COLORS.paper, boxShadow: SHADOWS.window}}>
        <span style={{display: "flex", alignItems: "center", justifyContent: "space-between"}}><span style={{color: COLORS.muted, fontFamily: FONTS.sans, fontSize: 12}}>Preview key</span><span style={{display: "flex", alignItems: "center", gap: 8, color: COLORS.faint, fontFamily: FONTS.mono, fontSize: 10}}>source: G <span style={{width: 1, height: 14, backgroundColor: COLORS.line}} /> view: <strong style={{color: COLORS.cobalt}}>{key}</strong></span></span>
        <span style={{display: "flex", alignItems: "center", justifyContent: "center", gap: 70, marginTop: 72}}><span style={{color: COLORS.faint, fontFamily: FONTS.mono, fontSize: 58, fontWeight: 500, opacity: 1 - x * 0.65}}>G</span><span style={{position: "relative", width: 220, height: 2, backgroundColor: COLORS.line}}><span style={{position: "absolute", top: -6, left: `${x * 100}%`, width: 14, height: 14, borderRadius: "50%", backgroundColor: COLORS.cobalt, transform: "translateX(-50%)", boxShadow: `0 0 0 8px ${COLORS.cobaltSoft}`}} /></span><span style={{color: COLORS.cobalt, fontFamily: FONTS.mono, fontSize: 58, fontWeight: 650, opacity: 0.35 + x * 0.65}}>A</span></span>
        <span style={{display: "flex", justifyContent: "center", gap: 8, marginTop: 58}}><span style={{padding: "8px 15px", border: `1px solid ${COLORS.cobalt}`, borderRadius: 6, color: COLORS.cobalt, fontFamily: FONTS.mono, fontSize: 11}}>♯ Sharp</span><span style={{padding: "8px 15px", border: `1px solid ${COLORS.line}`, borderRadius: 6, color: COLORS.muted, fontFamily: FONTS.mono, fontSize: 11}}>♭ Flat</span></span>
        <span style={{display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 18, marginTop: 58, paddingTop: 24, borderTop: `1px solid ${COLORS.line}`}}>{[["VERSE", "A   D   F#m"], ["CHORUS", "D   A   E"], ["BRIDGE", "F#m   D   A"]].map(([name, chords]) => <span key={name}><span style={{display: "block", color: COLORS.faint, fontFamily: FONTS.mono, fontSize: 9, letterSpacing: "0.1em"}}>{name}</span><span style={{display: "block", marginTop: 10, color: COLORS.cobaltDark, fontFamily: FONTS.mono, fontSize: 13}}>{x > 0.5 ? chords : chords.replaceAll("A", "G").replaceAll("D", "C").replaceAll("E", "D").replaceAll("F#m", "Em")}</span></span>)}</span>
      </span>
    </>
  );
}
