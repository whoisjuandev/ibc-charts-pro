import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";
import {COLORS, FONTS} from "../theme";

export function BrandMark({inverse = false}: {inverse?: boolean}) {
  return (
    <span
      style={{
        display: "inline-grid",
        placeItems: "center",
        width: 30,
        height: 30,
        borderRadius: 8,
        backgroundColor: inverse ? COLORS.paper : COLORS.ink,
        color: inverse ? COLORS.ink : COLORS.paper,
        fontFamily: FONTS.sans,
        fontSize: 9,
        fontWeight: 800,
        letterSpacing: "0.08em",
      }}
    >
      IBC
    </span>
  );
}

export function Wordmark({inverse = false}: {inverse?: boolean}) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        color: inverse ? COLORS.paper : COLORS.ink,
        fontFamily: FONTS.sans,
        fontSize: 13,
        fontWeight: 700,
        letterSpacing: "-0.02em",
      }}
    >
      <BrandMark inverse={inverse} />
      IBC Charts Pro
    </span>
  );
}

export function SceneChrome({label, dark = false}: {label: string; dark?: boolean}) {
  return (
    <>
      <span
        style={{
          position: "absolute",
          top: 42,
          left: 64,
          color: dark ? COLORS.paper : COLORS.ink,
          opacity: 0.9,
        }}
      >
        <Wordmark inverse={dark} />
      </span>
      <span
        style={{
          position: "absolute",
          top: 48,
          right: 64,
          color: dark ? "oklch(0.78 0.02 250)" : COLORS.muted,
          fontFamily: FONTS.mono,
          fontSize: 10,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
    </>
  );
}

export function SceneFrame({children, dark = false, durationInFrames}: {children: React.ReactNode; dark?: boolean; durationInFrames: number}) {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 14, durationInFrames - 16, durationInFrames], [0, 1, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});

  return (
    <AbsoluteFill
      style={{
        backgroundColor: dark ? COLORS.cobaltDark : COLORS.canvas,
        color: dark ? COLORS.paper : COLORS.ink,
        opacity,
      }}
    >
      {children}
    </AbsoluteFill>
  );
}

export function Reveal({children, delay = 0, distance = 22}: {children: React.ReactNode; delay?: number; distance?: number}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const progress = spring({frame: frame - delay, fps, config: {damping: 200, stiffness: 90, mass: 0.7}});
  const y = interpolate(progress, [0, 1], [distance, 0], {extrapolateLeft: "clamp"});
  const opacity = interpolate(progress, [0, 1], [0, 1], {extrapolateLeft: "clamp"});

  return <span style={{display: "block", opacity, transform: `translateY(${y}px)`}}>{children}</span>;
}

export function ProgressLine({progress, dark = false}: {progress: number; dark?: boolean}) {
  return (
    <span
      style={{
        position: "absolute",
        right: 64,
        bottom: 46,
        left: 64,
        display: "block",
        height: 1,
        backgroundColor: dark ? "oklch(0.7 0.03 250 / 0.25)" : COLORS.line,
      }}
    >
      <span style={{display: "block", width: `${progress * 100}%`, height: "100%", backgroundColor: dark ? COLORS.paper : COLORS.cobalt}} />
    </span>
  );
}

export function TinyDot({color = COLORS.cobalt}: {color?: string}) {
  return <span style={{display: "inline-block", width: 6, height: 6, borderRadius: "50%", backgroundColor: color}} />;
}
