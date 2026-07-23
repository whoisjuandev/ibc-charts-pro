import {interpolate, useCurrentFrame} from "remotion";
import {COLORS, FONTS} from "../theme";
import {BrandMark, ProgressLine, Reveal, Wordmark} from "./Primitives";

export function OpeningScene() {
  const frame = useCurrentFrame();
  const line = interpolate(frame, [12, 90], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  return (
    <>
      <span style={{position: "absolute", top: 48, left: 64}}><Wordmark /></span>
      <span style={{position: "absolute", top: 50, right: 64, color: COLORS.muted, fontFamily: FONTS.mono, fontSize: 10, letterSpacing: "0.12em"}}>A LOCAL-FIRST WORKSPACE</span>
      <span style={{position: "absolute", top: 242, left: 164, width: 1, height: 520, backgroundColor: COLORS.line, transform: `scaleY(${line})`, transformOrigin: "top"}} />
      <Reveal delay={14} distance={34}><span style={{position: "absolute", top: 278, left: 205, color: COLORS.cobalt, fontFamily: FONTS.mono, fontSize: 11, fontWeight: 650, letterSpacing: "0.15em", textTransform: "uppercase"}}>For the next song</span></Reveal>
      <Reveal delay={22} distance={48}><h1 style={{position: "absolute", top: 320, left: 200, width: 1000, margin: 0, color: COLORS.ink, fontFamily: FONTS.sans, fontSize: 82, fontWeight: 650, letterSpacing: "-0.075em", lineHeight: 0.98}}>Make every<br />chord count.</h1></Reveal>
      <Reveal delay={40}><span style={{position: "absolute", top: 552, left: 205, color: COLORS.ink, fontFamily: FONTS.sans, fontSize: 18, fontWeight: 500}}>IBC Charts Pro</span><span style={{position: "absolute", top: 584, left: 205, color: COLORS.muted, fontFamily: FONTS.sans, fontSize: 15}}>A local-first workspace for worship charts.</span></Reveal>
      <span style={{position: "absolute", right: 190, bottom: 220, display: "grid", placeItems: "center", width: 170, height: 170, border: `1px solid ${COLORS.line}`, borderRadius: "50%", transform: `rotate(${frame * 0.08}deg)`}}><BrandMark /><span style={{position: "absolute", width: 1, height: 210, backgroundColor: COLORS.line, transform: "rotate(45deg)"}} /></span>
      <ProgressLine progress={interpolate(frame, [0, 90], [0, 0.16], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})} />
    </>
  );
}
