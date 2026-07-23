import {interpolate, useCurrentFrame} from "remotion";
import {COLORS, FONTS} from "../theme";
import {BrandMark, ProgressLine, Reveal} from "./Primitives";

export function ClosingScene() {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 56], [0.96, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  return (
    <>
      <span style={{position: "absolute", top: 52, left: 64, color: COLORS.paper, fontFamily: FONTS.mono, fontSize: 10, letterSpacing: "0.12em"}}>IBC CHARTS PRO</span>
      <span style={{position: "absolute", top: 48, right: 64}}><BrandMark inverse /></span>
      <span style={{position: "absolute", inset: 0, display: "grid", placeItems: "center", transform: `scale(${scale})`}}>
        <span style={{display: "block", textAlign: "center"}}>
          <Reveal delay={12} distance={28}><span style={{display: "block", color: COLORS.paper, fontFamily: FONTS.mono, fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase"}}>Keep the signal</span></Reveal>
          <Reveal delay={24} distance={34}><h2 style={{margin: "28px 0 0", color: COLORS.paper, fontFamily: FONTS.sans, fontSize: 66, fontWeight: 600, letterSpacing: "-0.07em", lineHeight: 1.04}}>Your songs.<br />Your workflow.<br />Your files.</h2></Reveal>
          <Reveal delay={48}><span style={{display: "block", marginTop: 52, color: "oklch(0.82 0.025 250)", fontFamily: FONTS.sans, fontSize: 16}}>IBC Charts Pro</span></Reveal>
        </span>
      </span>
      <ProgressLine dark progress={interpolate(frame, [0, 90], [0.84, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})} />
    </>
  );
}
