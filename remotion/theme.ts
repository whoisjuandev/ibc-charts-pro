export const COLORS = {
  canvas: "oklch(0.975 0.012 92)",
  paper: "oklch(0.996 0.004 92)",
  panel: "oklch(0.985 0.008 92)",
  ink: "oklch(0.2 0.02 250)",
  muted: "oklch(0.49 0.025 250)",
  faint: "oklch(0.67 0.02 250)",
  line: "oklch(0.89 0.018 245)",
  cobalt: "oklch(0.46 0.17 255)",
  cobaltSoft: "oklch(0.94 0.035 255)",
  cobaltDark: "oklch(0.31 0.1 255)",
  success: "oklch(0.52 0.12 155)",
  shadow: "oklch(0.22 0.025 245 / 0.13)",
};

export const FONTS = {
  sans: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  mono: '"SFMono-Regular", "SF Mono", Menlo, Consolas, monospace',
};

export const SHADOWS = {
  window: `0 1.5rem 4rem ${COLORS.shadow}`,
  paper: `0 1rem 2.5rem oklch(0.22 0.025 245 / 0.1)`,
};
