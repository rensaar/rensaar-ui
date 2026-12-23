// GENERATED from design/web-ds/tokens.json by `pnpm tokens`. Do not edit.

/** The design system, and the version these values come from. */
export const designSystem = {
  "name": "Rensaar Web Design System",
  "version": "3.55"
} as const;

/** Semantic colours per theme, for charts, canvas and email. In CSS use the theme utilities. */
export const color = {
  "light": {
    "color-bg": "#ffffff",
    "color-bg-subtle": "#f4f7fb",
    "color-bg-muted": "#ebeef2",
    "color-surface": "#ffffff",
    "color-surface-raised": "#ffffff",
    "color-surface-overlay": "#ffffff",
    "color-surface-thumb": "#ffffff",
    "color-bg-inverse": "#191f26",
    "color-surface-inverse": "#191f26",
    "color-text-on-inverse": "#f4f7fb",
    "color-text-on-inverse-muted": "#c3c7cc",
    "color-brand-text-on-inverse": "#a6cbf1",
    "color-inverse-hover": "rgba(255, 255, 255, 0.1)",
    "color-inverse-divider": "rgba(255, 255, 255, 0.16)",
    "color-text": "#2c323a",
    "color-text-strong": "#191f26",
    "color-text-muted": "#63686f",
    "color-text-placeholder": "#888d93",
    "color-text-disabled": "#a5aaaf",
    "color-text-on-brand": "#ffffff",
    "color-text-inverse": "#ffffff",
    "color-text-inverse-muted": "#c3c7cc",
    "color-border": "#dbdee3",
    "color-border-strong": "#c3c7cc",
    "color-border-field": "#c3c7cc",
    "color-border-control": "#84898f",
    "color-state-hover": "rgba(25, 31, 38, 0.05)",
    "color-state-pressed": "rgba(25, 31, 38, 0.09)",
    "color-brand-text-inverse": "#a6cbf1",
    "color-inverse-ring": "rgba(255, 255, 255, 0.24)",
    "color-inverse-band-hover": "rgba(255, 255, 255, 0.08)",
    "color-inverse-band-divider": "rgba(255, 255, 255, 0.08)",
    "color-switch-track": "#85898e",
    "color-switch-thumb": "#ffffff",
    "color-scrollbar-thumb": "#84898f",
    "color-scrollbar-thumb-hover": "#6b7177",
    "color-focus-ring-on-inverse": "#7baee2",
    "color-focus-ring-on-band": "#7baee2",
    "color-sheen-hover": "rgba(255, 255, 255, 0.12)",
    "color-brand-mark": "#496b8c",
    "color-brand-mark-inverse": "#749dc4",
    "color-canvas": "#eef1f5",
    "color-canvas-grid": "rgba(25, 31, 38, 0.14)",
    "color-selection": "#4b8ccd",
    "color-selection-tag": "#1f6db9",
    "color-selection-tag-text": "#ffffff",
    "color-selection-fill": "rgba(75, 140, 205, 0.12)",
    "color-surface-raised-1": "#ffffff",
    "color-brand": "#1f6db9",
    "color-brand-hover": "#1a64ab",
    "color-brand-active": "#185c9e",
    "color-brand-text": "#1767b3",
    "color-brand-subtle": "#f1f8ff",
    "color-brand-subtle-hover": "#e1f0ff",
    "color-brand-border": "#c8e1fc",
    "color-focus-ring": "#4b8ccd",
    "color-success": "#218450",
    "color-success-subtle": "#ecfbf1",
    "color-success-border": "#c8e7d1",
    "color-success-text": "#185332",
    "color-warning": "#a05e00",
    "color-warning-subtle": "#fff5ec",
    "color-warning-border": "#f5d8be",
    "color-warning-text": "#663b01",
    "color-danger": "#bb403e",
    "color-danger-subtle": "#fff4f3",
    "color-danger-border": "#ffd1cd",
    "color-danger-text": "#752a28",
    "color-warning-solid": "#efa831",
    "color-text-on-warning": "#3b2604",
    "color-danger-solid": "#bb403e",
    "color-danger-solid-hover": "#a8393a",
    "color-scrim": "rgba(14, 18, 23, 0.32)",
    "color-skeleton": "#ebeef2",
    "color-surface-glass": "rgba(255, 255, 255, 0.72)",
    "color-surface-glass-strong": "rgba(255, 255, 255, 0.86)",
    "color-border-glass": "rgba(25, 31, 38, 0.08)",
    "color-glass-highlight": "rgba(255, 255, 255, 0.6)",
    "color-sheen": "rgba(255, 255, 255, 0.12)",
    "color-glow-brand": "rgba(31, 109, 185, 0.16)",
    "color-glow-teal": "rgba(29, 153, 153, 0.1)",
    "color-glow-sun": "rgba(244, 183, 64, 0.12)",
    "color-chart-area": "rgba(31, 109, 185, 0.22)",
    "color-pattern": "rgba(25, 31, 38, 0.1)",
    "color-avatar-1": "#e1f0ff",
    "color-avatar-1-text": "#1d4972",
    "color-avatar-2": "#dff4e5",
    "color-avatar-2-text": "#185332",
    "color-avatar-3": "#fdead8",
    "color-avatar-3-text": "#663b01",
    "color-avatar-4": "#f0eaff",
    "color-avatar-4-text": "#4e3a6f",
    "color-avatar-5": "#d8f5f4",
    "color-avatar-5-text": "#135050",
    "color-illo-line": "#565b62",
    "color-illo-fill": "#e1f0ff",
    "color-illo-fill-2": "#ebeef2",
    "color-illo-accent": "#4f90d1",
    "color-illo-sun": "#f4b740",
    "color-chart-1": "#1f6db9",
    "color-chart-2": "#0f9293",
    "color-chart-3": "#c8800d",
    "color-chart-4": "#7457a3",
    "color-chart-5": "#78818c",
    "color-border-elevated": "#dbdee3",
    "color-border-elevated-strong": "#c3c7cc",
    "color-glow-brand-on-inverse": "rgba(79, 144, 209, 0.24)",
    "color-glow-teal-on-inverse": "rgba(29, 153, 153, 0.12)",
    "color-glow-sun-on-inverse": "rgba(244, 183, 64, 0.08)",
    "color-pattern-line-on-inverse": "rgba(255, 255, 255, 0.06)",
    "color-map-ground": "#eef1f5",
    "color-map-casing": "#191f26",
    "color-map-label": "#ffffff",
    "color-map-plot": "#a6d4b5",
    "color-map-plot-fill": "rgba(166, 212, 181, 0.18)",
    "color-map-buildable": "rgba(166, 212, 181, 0.45)",
    "color-map-obstacle": "#dbdee3",
    "color-map-obstacle-hatch": "rgba(219, 222, 227, 0.55)",
    "color-map-unmarked": "#ffffff",
    "color-map-left-out": "#a5aaaf",
    "color-map-selection": "#c8e1fc",
    "color-map-selection-fill": "rgba(200, 225, 252, 0.24)",
    "color-map-defect": "#f8b2ac",
    "color-map-removed": "#f8b2ac",
    "color-map-previous": "#c3c7cc",
    "color-map-link": "#ffffff",
    "color-map-marker": "#2c323a",
    "color-map-marker-danger": "#bb403e",
    "color-map-marker-warning": "#efa831",
    "color-map-marker-success": "#218450",
    "color-map-marker-glyph-on-warning": "#3b2604",
    "color-map-overview-plain": "#6b7177",
    "color-focus-ring-on-glow": "#1f6db9",
    "color-pattern-dot": "rgba(25, 31, 38, 0.15)",
    "color-pattern-dot-on-inverse": "rgba(255, 255, 255, 0.1)"
  },
  "dark": {
    "color-bg": "#0e1217",
    "color-bg-subtle": "#12161b",
    "color-bg-muted": "#252a31",
    "color-surface": "#161a1f",
    "color-surface-raised": "#20252c",
    "color-surface-overlay": "#252a31",
    "color-surface-thumb": "#2e333a",
    "color-bg-inverse": "#172330",
    "color-surface-inverse": "#e8edf3",
    "color-text-on-inverse": "#191f26",
    "color-text-on-inverse-muted": "#565b62",
    "color-brand-text-on-inverse": "#185c9e",
    "color-inverse-hover": "rgba(25, 31, 38, 0.08)",
    "color-inverse-divider": "rgba(25, 31, 38, 0.14)",
    "color-text": "#f4f7fb",
    "color-text-strong": "#ffffff",
    "color-text-muted": "#a5aaaf",
    "color-text-placeholder": "#888d93",
    "color-text-disabled": "#6b7177",
    "color-text-on-brand": "#ffffff",
    "color-text-inverse": "#ffffff",
    "color-text-inverse-muted": "#c3c7cc",
    "color-border": "rgba(255, 255, 255, 0.08)",
    "color-border-strong": "rgba(255, 255, 255, 0.14)",
    "color-border-field": "rgba(255, 255, 255, 0.17)",
    "color-border-control": "#6e747a",
    "color-state-hover": "rgba(255, 255, 255, 0.06)",
    "color-state-pressed": "rgba(255, 255, 255, 0.1)",
    "color-brand-text-inverse": "#a6cbf1",
    "color-inverse-ring": "rgba(255, 255, 255, 0.24)",
    "color-inverse-band-hover": "rgba(255, 255, 255, 0.08)",
    "color-inverse-band-divider": "rgba(255, 255, 255, 0.08)",
    "color-switch-track": "#6d737c",
    "color-switch-thumb": "#dbdee3",
    "color-scrollbar-thumb": "#6e747a",
    "color-scrollbar-thumb-hover": "#878d95",
    "color-focus-ring-on-inverse": "#1f6db9",
    "color-focus-ring-on-band": "#7baee2",
    "color-sheen-hover": "rgba(255, 255, 255, 0)",
    "color-brand-mark": "#749dc4",
    "color-brand-mark-inverse": "#749dc4",
    "color-canvas": "#0b0e12",
    "color-canvas-grid": "rgba(255, 255, 255, 0.08)",
    "color-selection": "#7baee2",
    "color-selection-tag": "#7baee2",
    "color-selection-tag-text": "#0e1217",
    "color-selection-fill": "rgba(123, 174, 226, 0.14)",
    "color-surface-raised-1": "#1b2026",
    "color-brand": "#1f6db9",
    "color-brand-hover": "#2a79c4",
    "color-brand-active": "#185c9e",
    "color-brand-text": "#a6cbf1",
    "color-brand-subtle": "rgba(79, 144, 209, 0.16)",
    "color-brand-subtle-hover": "rgba(79, 144, 209, 0.24)",
    "color-brand-border": "rgba(123, 174, 226, 0.4)",
    "color-focus-ring": "#7baee2",
    "color-success": "#7aba90",
    "color-success-subtle": "rgba(74, 160, 109, 0.16)",
    "color-success-border": "rgba(122, 186, 144, 0.4)",
    "color-success-text": "#c8e7d1",
    "color-warning": "#d49d66",
    "color-warning-subtle": "rgba(191, 123, 46, 0.16)",
    "color-warning-border": "rgba(212, 157, 102, 0.4)",
    "color-warning-text": "#f5d8be",
    "color-danger": "#ea8b84",
    "color-danger-subtle": "rgba(216, 98, 92, 0.16)",
    "color-danger-border": "rgba(234, 139, 132, 0.4)",
    "color-danger-text": "#ffd1cd",
    "color-warning-solid": "#efa831",
    "color-text-on-warning": "#3b2604",
    "color-danger-solid": "#bb403e",
    "color-danger-solid-hover": "#973533",
    "color-scrim": "rgba(0, 0, 0, 0.6)",
    "color-skeleton": "#252a31",
    "color-surface-glass": "rgba(14, 18, 23, 0.62)",
    "color-surface-glass-strong": "rgba(37, 42, 49, 0.86)",
    "color-border-glass": "rgba(255, 255, 255, 0.08)",
    "color-glass-highlight": "rgba(255, 255, 255, 0.06)",
    "color-sheen": "rgba(255, 255, 255, 0.1)",
    "color-glow-brand": "rgba(79, 144, 209, 0.24)",
    "color-glow-teal": "rgba(29, 153, 153, 0.12)",
    "color-glow-sun": "rgba(244, 183, 64, 0.08)",
    "color-chart-area": "rgba(123, 174, 226, 0.28)",
    "color-pattern": "rgba(255, 255, 255, 0.07)",
    "color-avatar-1": "rgba(123, 174, 226, 0.22)",
    "color-avatar-1-text": "#c8e1fc",
    "color-avatar-2": "rgba(122, 186, 144, 0.22)",
    "color-avatar-2-text": "#c8e7d1",
    "color-avatar-3": "rgba(212, 157, 102, 0.22)",
    "color-avatar-3-text": "#f5d8be",
    "color-avatar-4": "rgba(160, 130, 220, 0.22)",
    "color-avatar-4-text": "#e3d7fb",
    "color-avatar-5": "rgba(29, 153, 153, 0.22)",
    "color-avatar-5-text": "#b8e9e8",
    "color-illo-line": "#a5aaaf",
    "color-illo-fill": "rgba(79, 144, 209, 0.22)",
    "color-illo-fill-2": "#252a31",
    "color-illo-accent": "#7baee2",
    "color-illo-sun": "#f4b740",
    "color-chart-1": "#7baee2",
    "color-chart-2": "#49b8b8",
    "color-chart-3": "#eca851",
    "color-chart-4": "#a98ed9",
    "color-chart-5": "#888d93",
    "color-border-elevated": "rgba(0, 0, 0, 0)",
    "color-border-elevated-strong": "rgba(0, 0, 0, 0)",
    "color-glow-brand-on-inverse": "rgba(79, 144, 209, 0.24)",
    "color-glow-teal-on-inverse": "rgba(29, 153, 153, 0.12)",
    "color-glow-sun-on-inverse": "rgba(244, 183, 64, 0.08)",
    "color-pattern-line-on-inverse": "rgba(255, 255, 255, 0.06)",
    "color-map-ground": "#0b0e12",
    "color-map-casing": "#191f26",
    "color-map-label": "#ffffff",
    "color-map-plot": "#a6d4b5",
    "color-map-plot-fill": "rgba(166, 212, 181, 0.18)",
    "color-map-buildable": "rgba(166, 212, 181, 0.45)",
    "color-map-obstacle": "#dbdee3",
    "color-map-obstacle-hatch": "rgba(219, 222, 227, 0.55)",
    "color-map-unmarked": "#ffffff",
    "color-map-left-out": "#a5aaaf",
    "color-map-selection": "#c8e1fc",
    "color-map-selection-fill": "rgba(200, 225, 252, 0.24)",
    "color-map-defect": "#f8b2ac",
    "color-map-removed": "#f8b2ac",
    "color-map-previous": "#c3c7cc",
    "color-map-link": "#ffffff",
    "color-map-marker": "#2c323a",
    "color-map-marker-danger": "#bb403e",
    "color-map-marker-warning": "#efa831",
    "color-map-marker-success": "#218450",
    "color-map-marker-glyph-on-warning": "#3b2604",
    "color-map-overview-plain": "#a5aaaf",
    "color-focus-ring-on-glow": "#7baee2",
    "color-pattern-dot": "rgba(255, 255, 255, 0.1)",
    "color-pattern-dot-on-inverse": "rgba(255, 255, 255, 0.1)"
  }
} as const;

/** Shadows per theme. */
export const shadow = {
  "light": {
    "shadow-xs": "0 1px 2px rgba(24, 39, 64, 0.08)",
    "shadow-sm": "0 1px 2px rgba(24, 39, 64, 0.06), 0 2px 4px -1px rgba(24, 39, 64, 0.1)",
    "shadow-md": "0 6px 14px -4px rgba(30, 52, 88, 0.14), 0 2px 4px -2px rgba(24, 39, 64, 0.08)",
    "shadow-lg": "0 12px 24px -6px rgba(30, 52, 88, 0.16), 0 4px 8px -4px rgba(0, 0, 0, 0.08)",
    "shadow-xl": "0 24px 48px -12px rgba(30, 52, 88, 0.22), 0 8px 16px -8px rgba(0, 0, 0, 0.1)",
    "shadow-2xl": "0 50px 100px -20px rgba(30, 52, 88, 0.25), 0 30px 60px -30px rgba(0, 0, 0, 0.3)",
    "shadow-button-primary": "inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 0 0 1px #185c9e, 0 1px 2px rgba(24, 39, 64, 0.16), 0 2px 6px -2px rgba(31, 109, 185, 0.35)",
    "shadow-button-primary-hover": "inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 0 0 1px #185c9e, 0 1px 2px rgba(24, 39, 64, 0.16), 0 4px 10px -2px rgba(31, 109, 185, 0.45)",
    "shadow-button-pressed": "inset 0 1px 2px rgba(0, 0, 0, 0.2), 0 0 0 1px #144c83",
    "shadow-button-danger": "inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 0 0 1px #973533, 0 1px 2px rgba(24, 39, 64, 0.16), 0 2px 6px -2px rgba(187, 64, 62, 0.3)",
    "shadow-button-secondary": "0 0 0 1px rgba(25, 31, 38, 0.14), 0 1px 1px rgba(25, 31, 38, 0.06), 0 2px 4px -1px rgba(25, 31, 38, 0.06)",
    "shadow-button-secondary-hover": "0 0 0 1px rgba(25, 31, 38, 0.22), 0 1px 1px rgba(25, 31, 38, 0.06), 0 2px 6px -1px rgba(25, 31, 38, 0.08)",
    "shadow-button-secondary-pressed": "inset 0 1px 2px rgba(25, 31, 38, 0.1), 0 0 0 1px rgba(25, 31, 38, 0.18)",
    "shadow-thumb": "0 0 0 1px rgba(25, 31, 38, 0.1), 0 1px 2px rgba(24, 39, 64, 0.12), 0 2px 4px -1px rgba(24, 39, 64, 0.08)",
    "shadow-field": "inset 0 1px 2px rgba(24, 39, 64, 0.06)",
    "shadow-field-rest": "0 1px 2px rgba(24, 39, 64, 0.07)",
    "shadow-focus": "0 0 0 1px #4b8ccd, 0 0 0 4px rgba(75, 140, 205, 0.25)",
    "shadow-focus-danger": "0 0 0 1px #bb403e, 0 0 0 4px rgba(187, 64, 62, 0.2)",
    "shadow-ring-subtle": "inset 0 0 0 1px rgba(25, 31, 38, 0.06)",
    "shadow-glass": "inset 0 -1px 0 rgba(25, 31, 38, 0.08)",
    "shadow-glass-float": "inset 0 1px 0 rgba(255, 255, 255, 0.6), 0 0 0 1px rgba(25, 31, 38, 0.06), 0 8px 24px -8px rgba(30, 52, 88, 0.18)"
  },
  "dark": {
    "shadow-xs": "0 -1px 0 rgba(255, 255, 255, 0.04), 0 0 0 1px rgba(255, 255, 255, 0.08), 0 1px 1px rgba(0, 0, 0, 0.3)",
    "shadow-sm": "0 -1px 0 rgba(255, 255, 255, 0.04), 0 0 0 1px rgba(255, 255, 255, 0.06), 0 1px 3px rgba(0, 0, 0, 0.5)",
    "shadow-md": "0 -1px 0 rgba(255, 255, 255, 0.06), 0 0 0 1px rgba(255, 255, 255, 0.08), 0 6px 14px -4px rgba(0, 0, 0, 0.6)",
    "shadow-lg": "0 -1px 0 rgba(255, 255, 255, 0.07), 0 0 0 1px rgba(255, 255, 255, 0.1), 0 16px 32px -8px rgba(0, 0, 0, 0.65)",
    "shadow-xl": "0 -1px 0 rgba(255, 255, 255, 0.08), 0 0 0 1px rgba(255, 255, 255, 0.12), 0 32px 64px -12px rgba(0, 0, 0, 0.75)",
    "shadow-2xl": "0 0 0 1px rgba(255, 255, 255, 0.08), 0 50px 100px -20px rgba(0, 0, 0, 0.8)",
    "shadow-button-primary": "inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 0 0 1px rgba(123, 174, 226, 0.35), 0 1px 2px rgba(0, 0, 0, 0.5), 0 4px 12px -2px rgba(31, 109, 185, 0.4)",
    "shadow-button-primary-hover": "inset 0 1px 0 rgba(255, 255, 255, 0.24), 0 0 0 1px rgba(123, 174, 226, 0.45), 0 1px 2px rgba(0, 0, 0, 0.5), 0 6px 16px -2px rgba(31, 109, 185, 0.5)",
    "shadow-button-pressed": "inset 0 1px 3px rgba(0, 0, 0, 0.22), 0 0 0 1px rgba(123, 174, 226, 0.3)",
    "shadow-button-danger": "inset 0 1px 0 rgba(255, 255, 255, 0.2), 0 0 0 1px rgba(234, 139, 132, 0.35), 0 1px 2px rgba(0, 0, 0, 0.5), 0 4px 12px -2px rgba(187, 64, 62, 0.35)",
    "shadow-button-secondary": "inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 0 0 1px rgba(255, 255, 255, 0.1), 0 1px 2px rgba(0, 0, 0, 0.5)",
    "shadow-button-secondary-hover": "inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 0 0 1px rgba(255, 255, 255, 0.16), 0 1px 2px rgba(0, 0, 0, 0.5)",
    "shadow-button-secondary-pressed": "inset 0 1px 3px rgba(0, 0, 0, 0.2), 0 0 0 1px rgba(255, 255, 255, 0.1)",
    "shadow-thumb": "inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 0 0 1px rgba(255, 255, 255, 0.06), 0 1px 3px rgba(0, 0, 0, 0.5)",
    "shadow-field": "inset 0 1px 2px rgba(0, 0, 0, 0.3)",
    "shadow-field-rest": "0 1px 2px rgba(0, 0, 0, 0.4)",
    "shadow-focus": "0 0 0 1px #7baee2, 0 0 0 4px rgba(123, 174, 226, 0.25)",
    "shadow-focus-danger": "0 0 0 1px #ea8b84, 0 0 0 4px rgba(234, 139, 132, 0.22)",
    "shadow-ring-subtle": "inset 0 0 0 1px rgba(255, 255, 255, 0.08)",
    "shadow-glass": "inset 0 -1px 0 rgba(255, 255, 255, 0.06)",
    "shadow-glass-float": "inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 0 0 1px rgba(255, 255, 255, 0.08), 0 8px 24px -8px rgba(0, 0, 0, 0.6)"
  }
} as const;

/** The type ladder: sizes, line heights, tracking and weights. */
export const typography = {
  "font-size-2xs": "11px",
  "font-size-xs": "12px",
  "font-size-sm": "13px",
  "font-size-md": "14px",
  "font-size-lg": "16px",
  "font-size-xl": "18px",
  "font-size-2xl": "20px",
  "font-size-3xl": "24px",
  "line-height-2xs": "16px",
  "line-height-xs": "16px",
  "line-height-sm": "18px",
  "line-height-md": "20px",
  "line-height-lg": "24px",
  "line-height-xl": "28px",
  "line-height-2xl": "30px",
  "line-height-3xl": "32px",
  "font-size-display-sm": "32px",
  "font-size-display-md": "40px",
  "font-size-display-lg": "48px",
  "font-size-display-xl": "60px",
  "font-size-display-2xl": "72px",
  "font-size-display-3xl": "88px",
  "line-height-display-sm": "38px",
  "line-height-display-md": "46px",
  "line-height-display-lg": "54px",
  "line-height-display-xl": "66px",
  "line-height-display-2xl": "78px",
  "line-height-display-3xl": "92px",
  "tracking-display-sm": "-0.014em",
  "tracking-display-md": "-0.016em",
  "tracking-display-lg": "-0.018em",
  "tracking-display-xl": "-0.02em",
  "tracking-display-2xl": "-0.022em",
  "tracking-display-3xl": "-0.024em",
  "tracking-heading": "-0.016em",
  "tracking-tight": "-0.008em",
  "tracking-normal": "0",
  "font-weight-regular": "400",
  "font-weight-medium": "500",
  "font-weight-semibold": "600",
  "font-weight-display": "620"
} as const;

/** The 4px spacing grid. */
export const space = {
  "space-0-5": "2px",
  "space-1": "4px",
  "space-1-5": "6px",
  "space-2": "8px",
  "space-2-5": "10px",
  "space-3": "12px",
  "space-4": "16px",
  "space-5": "20px",
  "space-6": "24px",
  "space-8": "32px",
  "space-10": "40px",
  "space-12": "48px",
  "space-16": "64px",
  "space-20": "80px",
  "space-24": "96px",
  "space-32": "128px"
} as const;

/** Corner radii. */
export const radius = {
  "radius-xs": "4px",
  "radius-sm": "6px",
  "radius-md": "8px",
  "radius-lg": "12px",
  "radius-xl": "16px",
  "radius-2xl": "24px",
  "radius-3xl": "32px",
  "radius-full": "9999px"
} as const;

/** Control, icon, avatar and touch-target sizes. */
export const size = {
  "control-xs": "24px",
  "control-sm": "28px",
  "control-md": "36px",
  "control-lg": "44px",
  "control-xl": "52px",
  "control-2xl": "60px",
  "control-3xl": "68px",
  "icon-2xs": "13px",
  "icon-xs": "12px",
  "icon-sm": "14px",
  "icon-md": "16px",
  "icon-lg": "20px",
  "icon-xl": "24px",
  "icon-2xl": "32px",
  "icon-3xl": "40px",
  "avatar-xs": "20px",
  "avatar-sm": "24px",
  "avatar-md": "32px",
  "avatar-lg": "40px",
  "avatar-xl": "56px",
  "avatar-2xl": "80px",
  "avatar-3xl": "96px",
  "target-min": "36px",
  "target-touch": "44px",
  "target-compact": "24px",
  "chart-line-weight": "2px",
  "chart-outline-weight": "1.25px",
  "sparkline-height": "40px",
  "tag-height": "24px",
  "slider-track": "4px",
  "slider-thumb": "20px",
  "otp-cell-width": "44px",
  "otp-cell-height": "52px",
  "map-marker-glyph-stroke": "1.3px",
  "map-symbol-spacing": "200px",
  "map-label-padding": "4px",
  "map-overview-dot-radius": "1px",
  "map-line-width": "2px",
  "map-line-width-thin": "1.5px",
  "map-line-width-hair": "1px",
  "map-line-width-selected": "3px",
  "map-casing-width": "1.5px",
  "map-point-radius": "4px",
  "map-marker-size": "22px",
  "map-hatch-spacing": "6px"
} as const;

/** Grid, page margins, containers and the app frame. */
export const layout = {
  "grid-columns-mobile": "4",
  "grid-columns-tablet": "8",
  "grid-columns-desktop": "12",
  "grid-gutter-mobile": "16px",
  "grid-gutter-tablet": "20px",
  "grid-gutter-desktop": "24px",
  "page-margin-mobile": "16px",
  "page-margin-tablet": "24px",
  "page-margin-desktop": "32px",
  "container-app": "1200px",
  "container-marketing": "1200px",
  "container-prose": "680px",
  "measure-lead": "56ch",
  "measure-body": "68ch",
  "sidebar-width": "240px",
  "sheet-nav-width": "280px",
  "topbar-height": "56px",
  "canvas-panel-width": "280px",
  "canvas-inspector-width": "320px",
  "canvas-statusbar-height": "28px",
  "splitter-size": "8px",
  "scale-bar-segment": "24px",
  "canvas-line-weight": "2px",
  "command-palette-width": "640px",
  "notifications-width": "400px",
  "table-col-min-width": "80px",
  "account-menu-width": "280px",
  "workspace-menu-width": "288px",
  "save-bar-width": "720px",
  "hero-headline-measure": "920px",
  "section-head-measure": "720px",
  "auth-form-width": "400px",
  "chart-hint-min-width": "176px",
  "checklist-width": "440px",
  "sheet-peek-height": "120px"
} as const;

/** Component measurements and effects: each belongs to the component it names. */
export const component = {
  "button-padding-xs": "8px",
  "button-padding-sm": "10px",
  "button-padding-md": "14px",
  "button-padding-lg": "18px",
  "button-padding-xl": "22px",
  "button-padding-2xl": "28px",
  "button-gap": "8px",
  "button-press-offset": "1px",
  "field-gap": "6px",
  "input-padding": "12px",
  "textarea-min-height": "88px",
  "choice-size": "16px",
  "switch-width": "36px",
  "switch-height": "20px",
  "switch-thumb": "16px",
  "segmented-padding": "2px",
  "tab-indicator": "2px",
  "menu-item-height": "32px",
  "option-height": "34px",
  "table-row-height": "44px",
  "table-row-height-compact": "32px",
  "badge-height": "22px",
  "count-height": "18px",
  "table-cell-check": "40px",
  "table-cell-actions": "48px",
  "table-min-width": "560px",
  "legend-swatch": "8px",
  "chart-min-height": "220px",
  "status-dot": "8px",
  "timeline-dot": "24px",
  "step-size": "22px",
  "empty-icon-tile": "44px",
  "feature-icon-tile": "40px",
  "dialog-icon": "36px",
  "file-icon-tile": "32px",
  "pill-height": "28px",
  "menu-min-width": "200px",
  "tooltip-max-width": "240px",
  "popover-width": "320px",
  "calendar-width": "280px",
  "dialog-width-sm": "400px",
  "dialog-width-md": "520px",
  "dialog-width-lg": "720px",
  "drawer-width": "420px",
  "toast-width": "360px",
  "listbox-max-height": "280px",
  "details-label-width": "160px",
  "empty-art-width": "160px",
  "settings-aside-width": "280px",
  "scrollbar-size": "10px",
  "scrollbar-thumb-inset": "2px",
  "glass-blur": "16px",
  "glass-blur-strong": "24px",
  "glass-saturate": "180%",
  "blur-scrim": "2px",
  "chart-bar-group-gap": "24%",
  "chart-bar-gap": "2px",
  "chart-plot-top": "8px",
  "chart-axis-label-height": "20px",
  "chart-dash-forecast": "3 2",
  "chart-dash-line": "4 3",
  "illo-dash": "4 4",
  "illo-stroke-bold": "3px",
  "illo-stroke-heavy": "4px",
  "check-tick-weight": "3.5",
  "hero-perspective": "2000px",
  "hero-tilt": "8deg",
  "glow-height": "520px",
  "pattern-dots-spacing": "20px",
  "pattern-grid-spacing": "40px",
  "pattern-dot-size": "1px",
  "ring-separation": "2px",
  "ring-halo": "3px",
  "ring-step-edge": "1px",
  "ring-step-halo": "4px",
  "progress-ring-stroke": "3px",
  "avatar-initials-scale": "0.4",
  "avatar-initials-tracking-xs": "-0.04em",
  "code-font-scale": "0.92em",
  "code-padding-y": "1px",
  "listbox-max-height-long": "420px",
  "filter-builder-width": "640px",
  "radius-inner-offset": "1px",
  "grid-details": "minmax(0, 2fr) minmax(0, 3fr)",
  "grid-footer": "2fr repeat(3, minmax(0, 1fr))",
  "grid-filter-row": "60px minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1.2fr) 28px",
  "opacity-disabled": "0.5",
  "opacity-logo-strip": "0.7",
  "opacity-illo-dash": "0.6",
  "opacity-chart-area": "0.12",
  "motion-enter-offset": "8px",
  "motion-reveal-offset": "12px",
  "motion-enter-scale": "0.98",
  "motion-pop-scale": "0.96",
  "motion-check-scale": "0.6",
  "card-hover-lift": "1px",
  "illo-stroke": "1.5px",
  "icon-stroke": "1.75",
  "map-dash-unmarked": "3 2",
  "map-dash-left-out": "0 2.5",
  "map-dash-previous": "4 1.5 1 1.5",
  "map-dash-defect": "2 1.5",
  "map-dash-buildable": "1 1.5",
  "map-dash-link": "2 2",
  "map-imagery-saturation": "-0.25",
  "map-detail-zoom": "15",
  "map-dash-preview": "4 3",
  "map-preview-opacity": "0.6",
  "hero-drift-x": "12%",
  "hero-drift-y": "10%",
  "hero-drift-scale": "1.08"
} as const;

/** Motion durations. */
export const duration = {
  "duration-instant": "50ms",
  "duration-fast": "100ms",
  "duration-base": "160ms",
  "duration-slow": "240ms",
  "duration-slower": "360ms",
  "duration-exit": "120ms",
  "duration-stagger": "30ms",
  "duration-accept": "1000ms",
  "duration-spinner": "800ms",
  "duration-spinner-reduced": "2400ms",
  "duration-skeleton": "1400ms",
  "duration-hero-settle": "5000ms"
} as const;

/** Motion curves. */
export const easing = {
  "ease-standard": "cubic-bezier(0.2, 0, 0, 1)",
  "ease-enter": "cubic-bezier(0, 0, 0.2, 1)",
  "ease-exit": "cubic-bezier(0.4, 0, 1, 1)",
  "ease-spring": "cubic-bezier(0.2, 1.2, 0.3, 1)",
  "ease-drift": "cubic-bezier(0.37, 0, 0.63, 1)"
} as const;

/** Stacking order. */
export const zIndex = {
  "z-sticky": "100",
  "z-dropdown": "1000",
  "z-overlay": "1300",
  "z-modal": "1400",
  "z-toast": "1500",
  "z-tooltip": "1600"
} as const;

/** Viewport and container breakpoints. */
export const breakpoint = {
  "bp-tablet": "600px",
  "bp-desktop": "1024px",
  "bp-wide": "1280px"
} as const;

/** Font stacks. */
export const fontFamily = {
  "font-sans": "\"Inter Variable\", \"Inter\", \"Hind\", system-ui, -apple-system, \"Segoe UI\", sans-serif",
  "font-display": "\"Inter Variable\", \"Inter Display\", \"Inter\", \"Hind\", system-ui, sans-serif",
  "font-mono": "\"JetBrains Mono\", ui-monospace, \"SF Mono\", Menlo, Consolas, monospace"
} as const;

/** Text styles. */
export const textStyle = {
  "display-3xl": {
    "fontFamily": "display",
    "fontSize": "88px",
    "lineHeight": "92px",
    "fontWeight": 620,
    "letterSpacing": "-0.024em",
    "group": "Display (marketing)",
    "usage": "Single-line desktop hero headlines (from bp-wide).",
    "sample": "Solar, laid out"
  },
  "display-2xl": {
    "fontFamily": "display",
    "fontSize": "72px",
    "lineHeight": "78px",
    "fontWeight": 620,
    "letterSpacing": "-0.022em",
    "group": "Display (marketing)",
    "usage": "Hero headline on desktop. Inter at its Display optical size; tracking stays light because the optical size already tightens it.",
    "sample": "Lay out a 100 MW plant before lunch"
  },
  "display-xl": {
    "fontFamily": "display",
    "fontSize": "60px",
    "lineHeight": "66px",
    "fontWeight": 620,
    "letterSpacing": "-0.02em",
    "group": "Display (marketing)",
    "usage": "Hero headline on tablet; big section openers on desktop.",
    "sample": "Design solar plants in minutes"
  },
  "display-lg": {
    "fontFamily": "display",
    "fontSize": "48px",
    "lineHeight": "54px",
    "fontWeight": 620,
    "letterSpacing": "-0.018em",
    "group": "Display (marketing)",
    "usage": "Hero headline on mobile.",
    "sample": "From boundary to BOQ"
  },
  "display-md": {
    "fontFamily": "display",
    "fontSize": "40px",
    "lineHeight": "46px",
    "fontWeight": 600,
    "letterSpacing": "-0.016em",
    "group": "Display (marketing)",
    "usage": "Marketing section titles (tablet and desktop).",
    "sample": "Everything your EPC team needs"
  },
  "display-sm": {
    "fontFamily": "display",
    "fontSize": "32px",
    "lineHeight": "38px",
    "fontWeight": 600,
    "letterSpacing": "-0.014em",
    "group": "Display (marketing)",
    "usage": "Marketing section titles on mobile; pricing figures.",
    "sample": "Simple, per-seat pricing"
  },
  "eyebrow": {
    "fontFamily": "display",
    "fontSize": "14px",
    "lineHeight": "20px",
    "fontWeight": 600,
    "letterSpacing": "0.01em",
    "group": "Display (marketing)",
    "usage": "A short brand-coloured label above a marketing section title.",
    "sample": "Ground-mount PV"
  },
  "lead": {
    "fontFamily": "display",
    "fontSize": "20px",
    "lineHeight": "30px",
    "fontWeight": 400,
    "letterSpacing": "-0.006em",
    "group": "Display (marketing)",
    "usage": "The paragraph under a hero or section title; max 56ch.",
    "sample": "Upload a site boundary and get tables, strings, cables and a bill of quantities in about a minute."
  },
  "heading-1": {
    "fontFamily": "sans",
    "fontSize": "28px",
    "lineHeight": "36px",
    "fontWeight": 600,
    "letterSpacing": "-0.02em",
    "group": "Headings (app)",
    "usage": "Page title on desktop.",
    "sample": "Projects"
  },
  "heading-1-tablet": {
    "fontFamily": "sans",
    "fontSize": "26px",
    "lineHeight": "34px",
    "fontWeight": 600,
    "letterSpacing": "-0.019em",
    "group": "Headings (app)",
    "usage": "Page title on tablet.",
    "sample": "Projects"
  },
  "heading-1-mobile": {
    "fontFamily": "sans",
    "fontSize": "24px",
    "lineHeight": "32px",
    "fontWeight": 600,
    "letterSpacing": "-0.018em",
    "group": "Headings (app)",
    "usage": "Page title on mobile.",
    "sample": "Projects"
  },
  "heading-2": {
    "fontFamily": "sans",
    "fontSize": "22px",
    "lineHeight": "30px",
    "fontWeight": 600,
    "letterSpacing": "-0.016em",
    "group": "Headings (app)",
    "usage": "Section titles within a page.",
    "sample": "Billing details"
  },
  "heading-2-mobile": {
    "fontFamily": "sans",
    "fontSize": "20px",
    "lineHeight": "28px",
    "fontWeight": 600,
    "letterSpacing": "-0.014em",
    "group": "Headings (app)",
    "usage": "Section titles on mobile.",
    "sample": "Billing details"
  },
  "heading-3": {
    "fontFamily": "sans",
    "fontSize": "18px",
    "lineHeight": "26px",
    "fontWeight": 600,
    "letterSpacing": "-0.012em",
    "group": "Headings (app)",
    "usage": "Card, drawer and dialog titles; marketing feature titles.",
    "sample": "Recent layouts"
  },
  "heading-4": {
    "fontFamily": "sans",
    "fontSize": "16px",
    "lineHeight": "24px",
    "fontWeight": 600,
    "letterSpacing": "-0.008em",
    "group": "Headings (app)",
    "usage": "Small card titles, form and settings sections.",
    "sample": "Notifications"
  },
  "text-xl": {
    "fontFamily": "sans",
    "fontSize": "18px",
    "lineHeight": "28px",
    "fontWeight": 400,
    "letterSpacing": "0",
    "group": "Text",
    "usage": "Large body on marketing pages.",
    "sample": "Every layout is checked against the boundary."
  },
  "text-lg": {
    "fontFamily": "sans",
    "fontSize": "16px",
    "lineHeight": "24px",
    "fontWeight": 400,
    "letterSpacing": "0",
    "group": "Text",
    "usage": "Onboarding copy, long-form help, marketing body.",
    "sample": "Every layout is checked against the boundary."
  },
  "text-md": {
    "fontFamily": "sans",
    "fontSize": "14px",
    "lineHeight": "20px",
    "fontWeight": 400,
    "letterSpacing": "0",
    "group": "Text",
    "usage": "Default UI text (body): table cells, form values, paragraphs in the app.",
    "sample": "12 MWp ground-mount, 3 inverters"
  },
  "text-md-strong": {
    "fontFamily": "sans",
    "fontSize": "14px",
    "lineHeight": "20px",
    "fontWeight": 500,
    "letterSpacing": "0",
    "group": "Text",
    "usage": "Emphasis in UI text; button labels; selected nav items.",
    "sample": "Export layout"
  },
  "text-sm": {
    "fontFamily": "sans",
    "fontSize": "13px",
    "lineHeight": "18px",
    "fontWeight": 400,
    "letterSpacing": "0",
    "group": "Text",
    "usage": "Help text, secondary meta lines, toasts.",
    "sample": "Last edited 3 minutes ago"
  },
  "text-xs": {
    "fontFamily": "sans",
    "fontSize": "12px",
    "lineHeight": "16px",
    "fontWeight": 400,
    "letterSpacing": "0",
    "group": "Text",
    "usage": "Timestamps, footnotes, chart axis labels.",
    "sample": "Updated 15 Dec, 11:24"
  },
  "text-2xs": {
    "fontFamily": "sans",
    "fontSize": "11px",
    "lineHeight": "16px",
    "fontWeight": 500,
    "letterSpacing": "0",
    "group": "Text",
    "usage": "Keyboard hints, tiny counters. Never for sentences.",
    "sample": "⌘K"
  },
  "field-label": {
    "fontFamily": "sans",
    "fontSize": "13px",
    "lineHeight": "18px",
    "fontWeight": 500,
    "letterSpacing": "0",
    "group": "Text",
    "usage": "Form labels.",
    "sample": "Project name"
  },
  "section-label": {
    "fontFamily": "sans",
    "fontSize": "12px",
    "lineHeight": "16px",
    "fontWeight": 500,
    "letterSpacing": "0",
    "group": "Text",
    "usage": "Sidebar and menu section labels, sentence case, muted (replaces the uppercase overline).",
    "sample": "Products"
  },
  "input-text": {
    "fontFamily": "sans",
    "fontSize": "14px",
    "lineHeight": "20px",
    "fontWeight": 400,
    "letterSpacing": "0",
    "group": "Text",
    "usage": "Text inside inputs on pointer devices.",
    "sample": "Pavagada Phase 2"
  },
  "input-text-touch": {
    "fontFamily": "sans",
    "fontSize": "16px",
    "lineHeight": "24px",
    "fontWeight": 400,
    "letterSpacing": "0",
    "group": "Text",
    "usage": "Text inside inputs on touch devices (stops iOS zoom).",
    "sample": "Pavagada Phase 2"
  },
  "table-head": {
    "fontFamily": "sans",
    "fontSize": "12px",
    "lineHeight": "16px",
    "fontWeight": 500,
    "letterSpacing": "0",
    "group": "Text",
    "usage": "Table column headers.",
    "sample": "Capacity"
  },
  "figure-xl": {
    "fontFamily": "sans",
    "fontSize": "28px",
    "lineHeight": "36px",
    "fontWeight": 600,
    "letterSpacing": "-0.02em",
    "group": "Figures",
    "usage": "Stat card number from tablet up. Tabular numerals.",
    "sample": "₹ 4,82,500"
  },
  "figure-lg": {
    "fontFamily": "sans",
    "fontSize": "24px",
    "lineHeight": "32px",
    "fontWeight": 600,
    "letterSpacing": "-0.016em",
    "group": "Figures",
    "usage": "Stat card number on mobile.",
    "sample": "318"
  },
  "figure": {
    "fontFamily": "sans",
    "fontSize": "14px",
    "lineHeight": "20px",
    "fontWeight": 500,
    "letterSpacing": "0",
    "group": "Figures",
    "usage": "Numbers in tables and lists, right-aligned, tabular.",
    "sample": "1,24,380.00"
  },
  "code": {
    "fontFamily": "mono",
    "fontSize": "13px",
    "lineHeight": "20px",
    "fontWeight": 400,
    "letterSpacing": "0",
    "group": "Code",
    "usage": "Inline code, IDs, keys, file names, API values.",
    "sample": "lay_8f2kq91"
  }
} as const;

/** Every token's tier, family and usage note, for documentation. */
export const tokenInfo = {
  "brand-50": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: brand step 50. Product code uses the semantic color-* tokens."
  },
  "brand-100": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: brand step 100. Product code uses the semantic color-* tokens."
  },
  "brand-200": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: brand step 200. Product code uses the semantic color-* tokens."
  },
  "brand-300": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: brand step 300. Product code uses the semantic color-* tokens."
  },
  "brand-400": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: brand step 400. Product code uses the semantic color-* tokens."
  },
  "brand-500": {
    "tier": "primitive",
    "family": "color",
    "usage": "Brand blue ramp: Rensaar steel (hue 250) lifted in chroma for the screen."
  },
  "brand-600": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: brand step 600. Product code uses the semantic color-* tokens."
  },
  "brand-700": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: brand step 700. Product code uses the semantic color-* tokens."
  },
  "brand-800": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: brand step 800. Product code uses the semantic color-* tokens."
  },
  "brand-900": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: brand step 900. Product code uses the semantic color-* tokens."
  },
  "brand-950": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: brand step 950. Product code uses the semantic color-* tokens."
  },
  "neutral-50": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: neutral step 50. Product code uses the semantic color-* tokens."
  },
  "neutral-100": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: neutral step 100. Product code uses the semantic color-* tokens."
  },
  "neutral-200": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: neutral step 200. Product code uses the semantic color-* tokens."
  },
  "neutral-300": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: neutral step 300. Product code uses the semantic color-* tokens."
  },
  "neutral-400": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: neutral step 400. Product code uses the semantic color-* tokens."
  },
  "neutral-500": {
    "tier": "primitive",
    "family": "color",
    "usage": "Cool slate neutrals with a touch of the brand hue."
  },
  "neutral-600": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: neutral step 600. Product code uses the semantic color-* tokens."
  },
  "neutral-700": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: neutral step 700. Product code uses the semantic color-* tokens."
  },
  "neutral-800": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: neutral step 800. Product code uses the semantic color-* tokens."
  },
  "neutral-900": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: neutral step 900. Product code uses the semantic color-* tokens."
  },
  "neutral-950": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: neutral step 950. Product code uses the semantic color-* tokens."
  },
  "success-50": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: success step 50. Product code uses the semantic color-* tokens."
  },
  "success-100": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: success step 100. Product code uses the semantic color-* tokens."
  },
  "success-200": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: success step 200. Product code uses the semantic color-* tokens."
  },
  "success-300": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: success step 300. Product code uses the semantic color-* tokens."
  },
  "success-400": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: success step 400. Product code uses the semantic color-* tokens."
  },
  "success-500": {
    "tier": "primitive",
    "family": "color",
    "usage": "Green ramp."
  },
  "success-600": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: success step 600. Product code uses the semantic color-* tokens."
  },
  "success-700": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: success step 700. Product code uses the semantic color-* tokens."
  },
  "success-800": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: success step 800. Product code uses the semantic color-* tokens."
  },
  "success-900": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: success step 900. Product code uses the semantic color-* tokens."
  },
  "success-950": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: success step 950. Product code uses the semantic color-* tokens."
  },
  "warning-50": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: warning step 50. Product code uses the semantic color-* tokens."
  },
  "warning-100": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: warning step 100. Product code uses the semantic color-* tokens."
  },
  "warning-200": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: warning step 200. Product code uses the semantic color-* tokens."
  },
  "warning-300": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: warning step 300. Product code uses the semantic color-* tokens."
  },
  "warning-400": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: warning step 400. Product code uses the semantic color-* tokens."
  },
  "warning-500": {
    "tier": "primitive",
    "family": "color",
    "usage": "Amber ramp."
  },
  "warning-600": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: warning step 600. Product code uses the semantic color-* tokens."
  },
  "warning-700": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: warning step 700. Product code uses the semantic color-* tokens."
  },
  "warning-800": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: warning step 800. Product code uses the semantic color-* tokens."
  },
  "warning-900": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: warning step 900. Product code uses the semantic color-* tokens."
  },
  "warning-950": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: warning step 950. Product code uses the semantic color-* tokens."
  },
  "danger-50": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: danger step 50. Product code uses the semantic color-* tokens."
  },
  "danger-100": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: danger step 100. Product code uses the semantic color-* tokens."
  },
  "danger-200": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: danger step 200. Product code uses the semantic color-* tokens."
  },
  "danger-300": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: danger step 300. Product code uses the semantic color-* tokens."
  },
  "danger-400": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: danger step 400. Product code uses the semantic color-* tokens."
  },
  "danger-500": {
    "tier": "primitive",
    "family": "color",
    "usage": "Red ramp."
  },
  "danger-600": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: danger step 600. Product code uses the semantic color-* tokens."
  },
  "danger-700": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: danger step 700. Product code uses the semantic color-* tokens."
  },
  "danger-800": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: danger step 800. Product code uses the semantic color-* tokens."
  },
  "danger-900": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: danger step 900. Product code uses the semantic color-* tokens."
  },
  "danger-950": {
    "tier": "primitive",
    "family": "color",
    "usage": "Primitive: danger step 950. Product code uses the semantic color-* tokens."
  },
  "font-size-2xs": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Font size 2xs."
  },
  "font-size-xs": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Font size xs."
  },
  "font-size-sm": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Font size sm."
  },
  "font-size-md": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Font size md."
  },
  "font-size-lg": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Font size lg."
  },
  "font-size-xl": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Font size xl."
  },
  "font-size-2xl": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Font size 2xl."
  },
  "font-size-3xl": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Font size 3xl."
  },
  "line-height-2xs": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Line height paired with font-size-2xs."
  },
  "line-height-xs": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Line height paired with font-size-xs."
  },
  "line-height-sm": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Line height paired with font-size-sm."
  },
  "line-height-md": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Line height paired with font-size-md."
  },
  "line-height-lg": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Line height paired with font-size-lg."
  },
  "line-height-xl": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Line height paired with font-size-xl."
  },
  "line-height-2xl": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Line height paired with font-size-2xl."
  },
  "line-height-3xl": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Line height paired with font-size-3xl."
  },
  "font-size-display-sm": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Font size of the display-sm style."
  },
  "font-size-display-md": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Font size of the display-md style."
  },
  "font-size-display-lg": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Font size of the display-lg style."
  },
  "font-size-display-xl": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Font size of the display-xl style."
  },
  "font-size-display-2xl": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Font size of the display-2xl style."
  },
  "font-size-display-3xl": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Font size of the display-3xl style."
  },
  "line-height-display-sm": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Line height of display-sm."
  },
  "line-height-display-md": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Line height of display-md."
  },
  "line-height-display-lg": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Line height of display-lg."
  },
  "line-height-display-xl": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Line height of display-xl."
  },
  "line-height-display-2xl": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Line height of display-2xl."
  },
  "line-height-display-3xl": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Line height of display-3xl."
  },
  "tracking-display-sm": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Letter spacing of display-sm."
  },
  "tracking-display-md": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Letter spacing of display-md."
  },
  "tracking-display-lg": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Letter spacing of display-lg."
  },
  "tracking-display-xl": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Letter spacing of display-xl."
  },
  "tracking-display-2xl": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Letter spacing of display-2xl."
  },
  "tracking-display-3xl": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Letter spacing of display-3xl."
  },
  "tracking-heading": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Headings 18–28px."
  },
  "tracking-tight": {
    "tier": "primitive",
    "family": "typography",
    "usage": "16px titles."
  },
  "tracking-normal": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Text."
  },
  "font-weight-regular": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Text."
  },
  "font-weight-medium": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Labels, buttons, emphasis."
  },
  "font-weight-semibold": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Headings, figures."
  },
  "font-weight-display": {
    "tier": "primitive",
    "family": "typography",
    "usage": "Display headlines."
  },
  "space-0-5": {
    "tier": "primitive",
    "family": "spacing",
    "usage": "Hairline nudges."
  },
  "space-1": {
    "tier": "primitive",
    "family": "spacing",
    "usage": "Icon to label inside small controls."
  },
  "space-1-5": {
    "tier": "primitive",
    "family": "spacing",
    "usage": "Label to field; small gaps."
  },
  "space-2": {
    "tier": "primitive",
    "family": "spacing",
    "usage": "Between related controls; button icon gap."
  },
  "space-2-5": {
    "tier": "primitive",
    "family": "spacing",
    "usage": "Small button padding."
  },
  "space-3": {
    "tier": "primitive",
    "family": "spacing",
    "usage": "Input padding; table cell vertical padding."
  },
  "space-4": {
    "tier": "primitive",
    "family": "spacing",
    "usage": "Card padding (compact); gap between fields; mobile page margin."
  },
  "space-5": {
    "tier": "primitive",
    "family": "spacing",
    "usage": "Card padding (default)."
  },
  "space-6": {
    "tier": "primitive",
    "family": "spacing",
    "usage": "Gap between cards; dialog padding; desktop gutter."
  },
  "space-8": {
    "tier": "primitive",
    "family": "spacing",
    "usage": "Between page sections."
  },
  "space-10": {
    "tier": "primitive",
    "family": "spacing",
    "usage": "Section head to content on marketing pages."
  },
  "space-12": {
    "tier": "primitive",
    "family": "spacing",
    "usage": "Empty states; settings sections."
  },
  "space-16": {
    "tier": "primitive",
    "family": "spacing",
    "usage": "Marketing section padding on mobile."
  },
  "space-20": {
    "tier": "primitive",
    "family": "spacing",
    "usage": "Marketing section padding on tablet."
  },
  "space-24": {
    "tier": "primitive",
    "family": "spacing",
    "usage": "Marketing section padding on desktop."
  },
  "space-32": {
    "tier": "primitive",
    "family": "spacing",
    "usage": "Marketing hero top padding on desktop."
  },
  "radius-xs": {
    "tier": "primitive",
    "family": "radius",
    "usage": "Badges, checkboxes, kbd, code, menu items."
  },
  "radius-sm": {
    "tier": "primitive",
    "family": "radius",
    "usage": "Buttons, inputs, segmented controls."
  },
  "radius-md": {
    "tier": "primitive",
    "family": "radius",
    "usage": "Cards, popovers, menus, toasts, tables."
  },
  "radius-lg": {
    "tier": "primitive",
    "family": "radius",
    "usage": "Dialogs, drawers, large panels, screenshot frames."
  },
  "radius-xl": {
    "tier": "primitive",
    "family": "radius",
    "usage": "Marketing feature and pricing cards."
  },
  "radius-2xl": {
    "tier": "primitive",
    "family": "radius",
    "usage": "The CTA band, marketing media."
  },
  "radius-3xl": {
    "tier": "primitive",
    "family": "radius",
    "usage": "Hero product media."
  },
  "radius-full": {
    "tier": "primitive",
    "family": "radius",
    "usage": "Avatars, switches, pills, status dots."
  },
  "duration-instant": {
    "tier": "primitive",
    "family": "duration",
    "usage": "Press feedback."
  },
  "duration-fast": {
    "tier": "primitive",
    "family": "duration",
    "usage": "Hover colour and shadow changes."
  },
  "duration-base": {
    "tier": "primitive",
    "family": "duration",
    "usage": "Menus, popovers, tooltips appearing; switch thumb."
  },
  "duration-slow": {
    "tier": "primitive",
    "family": "duration",
    "usage": "Dialogs, drawers, toasts entering."
  },
  "duration-slower": {
    "tier": "primitive",
    "family": "duration",
    "usage": "Mobile sheets; marketing reveals."
  },
  "duration-exit": {
    "tier": "primitive",
    "family": "duration",
    "usage": "Anything leaving: faster than it came."
  },
  "duration-stagger": {
    "tier": "primitive",
    "family": "duration",
    "usage": "Delay between items revealed in sequence."
  },
  "duration-accept": {
    "tier": "primitive",
    "family": "duration",
    "usage": "A pause in typing after which a box that is used as it is typed accepts its value."
  },
  "duration-spinner": {
    "tier": "primitive",
    "family": "duration",
    "usage": "One spinner turn."
  },
  "duration-spinner-reduced": {
    "tier": "primitive",
    "family": "duration",
    "usage": "One spinner turn under prefers-reduced-motion: slower, never stopped, so progress still shows."
  },
  "duration-skeleton": {
    "tier": "primitive",
    "family": "duration",
    "usage": "One skeleton shimmer pass."
  },
  "duration-hero-settle": {
    "tier": "primitive",
    "family": "duration",
    "usage": "How long the hero glows take to glide into place after the page loads: the default, and also the most a page may set (WCAG 2.2.2 allows motion that ends within 5 s without a pause control). The library exposes it as one setting, from 0 (no motion) to 5 s; teal and sun take fixed shares of it."
  },
  "ease-standard": {
    "tier": "primitive",
    "family": "easing",
    "usage": "Anything that changes in place."
  },
  "ease-enter": {
    "tier": "primitive",
    "family": "easing",
    "usage": "Things entering: decelerate."
  },
  "ease-exit": {
    "tier": "primitive",
    "family": "easing",
    "usage": "Things leaving: accelerate."
  },
  "ease-spring": {
    "tier": "primitive",
    "family": "easing",
    "usage": "A gentle overshoot for switch thumbs, checkmarks and toasts; never for large surfaces."
  },
  "ease-drift": {
    "tier": "primitive",
    "family": "easing",
    "usage": "The hero backdrop settling into place: a sine in-out, so it starts and stops softly."
  },
  "z-sticky": {
    "tier": "primitive",
    "family": "zIndex",
    "usage": "Sticky table headers and the top bar."
  },
  "z-dropdown": {
    "tier": "primitive",
    "family": "zIndex",
    "usage": "Menus, selects, popovers."
  },
  "z-overlay": {
    "tier": "primitive",
    "family": "zIndex",
    "usage": "Backdrops."
  },
  "z-modal": {
    "tier": "primitive",
    "family": "zIndex",
    "usage": "Dialogs, drawers, sheets."
  },
  "z-toast": {
    "tier": "primitive",
    "family": "zIndex",
    "usage": "Toasts."
  },
  "z-tooltip": {
    "tier": "primitive",
    "family": "zIndex",
    "usage": "Tooltips."
  },
  "bp-tablet": {
    "tier": "primitive",
    "family": "breakpoint",
    "usage": "Tablet from here: 8 columns, two-up grids, dialogs centred."
  },
  "bp-desktop": {
    "tier": "primitive",
    "family": "breakpoint",
    "usage": "Desktop from here: 12 columns, sidebar pinned, tables as tables."
  },
  "bp-wide": {
    "tier": "primitive",
    "family": "breakpoint",
    "usage": "Wide desktop: four stat cards across, marketing at full size."
  },
  "font-sans": {
    "tier": "primitive",
    "family": "fontFamily",
    "usage": ""
  },
  "font-display": {
    "tier": "primitive",
    "family": "fontFamily",
    "usage": ""
  },
  "font-mono": {
    "tier": "primitive",
    "family": "fontFamily",
    "usage": ""
  },
  "color-bg": {
    "tier": "semantic",
    "family": "color",
    "usage": "Page background of the app content area."
  },
  "color-bg-subtle": {
    "tier": "semantic",
    "family": "color",
    "usage": "Sidebar, table headers, page headers, card footers, sunken wells."
  },
  "color-bg-muted": {
    "tier": "semantic",
    "family": "color",
    "usage": "Hover fill for rows and nav items; segmented and switch tracks; input-group addons."
  },
  "color-surface": {
    "tier": "semantic",
    "family": "color",
    "usage": "Cards, panels, inputs."
  },
  "color-surface-raised": {
    "tier": "semantic",
    "family": "color",
    "usage": "Popovers, selects, secondary buttons in dark (always with a shadow)."
  },
  "color-surface-overlay": {
    "tier": "semantic",
    "family": "color",
    "usage": "Menus, dialogs, drawers, toasts: the highest surfaces."
  },
  "color-surface-thumb": {
    "tier": "semantic",
    "family": "color",
    "usage": "The selected thumb of a segmented control; lighter than its track in both themes."
  },
  "color-bg-inverse": {
    "tier": "semantic",
    "family": "color",
    "usage": "Inverse sections: marketing stats and CTA bands. In dark a deep steel, lighter than the page, so the band still reads as a band."
  },
  "color-surface-inverse": {
    "tier": "semantic",
    "family": "color",
    "usage": "The inverse toast, tooltips and the bulk-action bar: a true inversion in both themes (dark ink in light, pale steel in dark)."
  },
  "color-text-on-inverse": {
    "tier": "semantic",
    "family": "color",
    "usage": "Text on color-surface-inverse."
  },
  "color-text-on-inverse-muted": {
    "tier": "semantic",
    "family": "color",
    "usage": "Secondary text on color-surface-inverse."
  },
  "color-brand-text-on-inverse": {
    "tier": "semantic",
    "family": "color",
    "usage": "Links and actions on color-surface-inverse."
  },
  "color-inverse-hover": {
    "tier": "semantic",
    "family": "color",
    "usage": "Hover layer on color-surface-inverse."
  },
  "color-inverse-divider": {
    "tier": "semantic",
    "family": "color",
    "usage": "Dividers on color-surface-inverse."
  },
  "color-text": {
    "tier": "semantic",
    "family": "color",
    "usage": "Body text and labels, on every ground above."
  },
  "color-text-strong": {
    "tier": "semantic",
    "family": "color",
    "usage": "Headings, figures, the page title."
  },
  "color-text-muted": {
    "tier": "semantic",
    "family": "color",
    "usage": "Secondary text: descriptions, meta, table headers, help text."
  },
  "color-text-placeholder": {
    "tier": "semantic",
    "family": "color",
    "usage": "Placeholders only (exempt from 4.5:1); lighter than help text so values and hints differ."
  },
  "color-text-disabled": {
    "tier": "semantic",
    "family": "color",
    "usage": "Disabled labels only (exempt from contrast rules); never for text people must read."
  },
  "color-text-on-brand": {
    "tier": "semantic",
    "family": "color",
    "usage": "Text and icons on brand and danger fills."
  },
  "color-text-inverse": {
    "tier": "semantic",
    "family": "color",
    "usage": "Text on color-bg-inverse (marketing bands, the auth panel). Not on color-surface-inverse, which turns light in dark: use color-text-on-inverse there."
  },
  "color-text-inverse-muted": {
    "tier": "semantic",
    "family": "color",
    "usage": "Secondary text on color-bg-inverse. On color-surface-inverse use color-text-on-inverse-muted."
  },
  "color-border": {
    "tier": "semantic",
    "family": "color",
    "usage": "Hairlines: card edges, dividers, table rules."
  },
  "color-border-strong": {
    "tier": "semantic",
    "family": "color",
    "usage": "Emphasised dividers, hovered card edges, dashed drop zones."
  },
  "color-border-field": {
    "tier": "semantic",
    "family": "color",
    "usage": "Edge of text fields, selects, textareas and their add-ons at rest: a soft edge (about 1.7:1), lifted by shadow-field-rest. Hover and focus bring the edge to 3:1 or more."
  },
  "color-border-control": {
    "tier": "semantic",
    "family": "color",
    "usage": "Edges of things you tick (checkboxes, radios) and the hover edge of text fields: 3:1 on every ground, bg-muted and surface-overlay included."
  },
  "color-state-hover": {
    "tier": "semantic",
    "family": "color",
    "usage": "Hover layer for ghost buttons, menu items, nav items, rows."
  },
  "color-state-pressed": {
    "tier": "semantic",
    "family": "color",
    "usage": "Pressed layer for the same."
  },
  "color-brand-text-inverse": {
    "tier": "semantic",
    "family": "color",
    "usage": "Brand text on color-bg-inverse (marketing bands)."
  },
  "color-inverse-ring": {
    "tier": "semantic",
    "family": "color",
    "usage": "Outline of a secondary button on an inverse band."
  },
  "color-inverse-band-hover": {
    "tier": "semantic",
    "family": "color",
    "usage": "Hover on an inverse band."
  },
  "color-inverse-band-divider": {
    "tier": "semantic",
    "family": "color",
    "usage": "Column dividers in an inverse band."
  },
  "color-switch-track": {
    "tier": "semantic",
    "family": "color",
    "usage": "The off track of a switch: 3:1 on every ground, so the off switch is identifiable without its label."
  },
  "color-switch-thumb": {
    "tier": "semantic",
    "family": "color",
    "usage": "The switch thumb when off."
  },
  "color-scrollbar-thumb": {
    "tier": "semantic",
    "family": "color",
    "usage": "Scrollbar thumb in scrolling regions (tables, code, panels); 3:1 against the surface it scrolls."
  },
  "color-scrollbar-thumb-hover": {
    "tier": "semantic",
    "family": "color",
    "usage": "Scrollbar thumb on hover or drag."
  },
  "color-focus-ring-on-inverse": {
    "tier": "semantic",
    "family": "color",
    "usage": "Focus ring on color-surface-inverse: tooltips, the inverse toast, the bulk-action bar (3:1 or better in both themes)."
  },
  "color-focus-ring-on-band": {
    "tier": "semantic",
    "family": "color",
    "usage": "Focus ring on color-bg-inverse: marketing stats and CTA bands (3:1 or better in both themes)."
  },
  "color-sheen-hover": {
    "tier": "semantic",
    "family": "color",
    "usage": "Top stop of the primary button gradient on hover. None in dark, where the lighter hover fill plus sheen would take the label under 4.5:1."
  },
  "color-brand-mark": {
    "tier": "semantic",
    "family": "color",
    "usage": "The sun mark: print steel on light grounds, light steel on dark grounds (the colours of the two mark files)."
  },
  "color-brand-mark-inverse": {
    "tier": "semantic",
    "family": "color",
    "usage": "The sun mark on color-bg-inverse, in both themes (the inverse lockup)."
  },
  "color-canvas": {
    "tier": "semantic",
    "family": "color",
    "usage": "The drawing canvas behind a layout: one step below the page, so the site (drawn in color-surface) reads as the object."
  },
  "color-canvas-grid": {
    "tier": "semantic",
    "family": "color",
    "usage": "Dot grid on the canvas: texture, not information."
  },
  "color-selection": {
    "tier": "semantic",
    "family": "color",
    "usage": "Selected objects on the canvas: outline, handles and the marquee (3:1 on the canvas and on surfaces)."
  },
  "color-selection-tag": {
    "tier": "semantic",
    "family": "color",
    "usage": "Fill of the name tag on a canvas selection (B-07)."
  },
  "color-selection-tag-text": {
    "tier": "semantic",
    "family": "color",
    "usage": "Text on color-selection-tag: 4.5:1 or better in both themes."
  },
  "color-selection-fill": {
    "tier": "semantic",
    "family": "color",
    "usage": "Tint inside a selection outline or marquee."
  },
  "color-surface-raised-1": {
    "tier": "semantic",
    "family": "color",
    "usage": "Elevation level 3 surface in dark (hovered cards, popovers)."
  },
  "color-brand": {
    "tier": "semantic",
    "family": "color",
    "usage": "Primary button fill, selected state, the one action that matters on a screen."
  },
  "color-brand-hover": {
    "tier": "semantic",
    "family": "color",
    "usage": "Primary button hover: one small step, not a jump."
  },
  "color-brand-active": {
    "tier": "semantic",
    "family": "color",
    "usage": "Primary button pressed."
  },
  "color-brand-text": {
    "tier": "semantic",
    "family": "color",
    "usage": "Links and brand-coloured text and icons on the background."
  },
  "color-brand-subtle": {
    "tier": "semantic",
    "family": "color",
    "usage": "Tinted fill: selected rows, info alerts, soft buttons, brand badges."
  },
  "color-brand-subtle-hover": {
    "tier": "semantic",
    "family": "color",
    "usage": "Hover on a tinted fill."
  },
  "color-brand-border": {
    "tier": "semantic",
    "family": "color",
    "usage": "Edge of a tinted brand fill (badges, soft buttons, info alerts)."
  },
  "color-focus-ring": {
    "tier": "semantic",
    "family": "color",
    "usage": "The focus ring: 2px outline, or a 1px edge plus a 3px halo on fields (3:1 or better)."
  },
  "color-success": {
    "tier": "semantic",
    "family": "color",
    "usage": "Positive outcomes: paid, active, completed. Icons, text and status dots."
  },
  "color-success-subtle": {
    "tier": "semantic",
    "family": "color",
    "usage": "Fill behind success alerts and badges."
  },
  "color-success-border": {
    "tier": "semantic",
    "family": "color",
    "usage": "Edge of success alerts and badges."
  },
  "color-success-text": {
    "tier": "semantic",
    "family": "color",
    "usage": "Text on the success-subtle fill."
  },
  "color-warning": {
    "tier": "semantic",
    "family": "color",
    "usage": "Needs attention soon: pending, expiring, near a limit. Icons, text and status dots."
  },
  "color-warning-subtle": {
    "tier": "semantic",
    "family": "color",
    "usage": "Fill behind warning alerts and badges."
  },
  "color-warning-border": {
    "tier": "semantic",
    "family": "color",
    "usage": "Edge of warning alerts and badges."
  },
  "color-warning-text": {
    "tier": "semantic",
    "family": "color",
    "usage": "Text on the warning-subtle fill."
  },
  "color-danger": {
    "tier": "semantic",
    "family": "color",
    "usage": "Errors and destructive actions: failed, overdue, delete. Icons, text and status dots."
  },
  "color-danger-subtle": {
    "tier": "semantic",
    "family": "color",
    "usage": "Fill behind danger alerts and badges."
  },
  "color-danger-border": {
    "tier": "semantic",
    "family": "color",
    "usage": "Edge of danger alerts and badges."
  },
  "color-danger-text": {
    "tier": "semantic",
    "family": "color",
    "usage": "Text on the danger-subtle fill."
  },
  "color-warning-solid": {
    "tier": "semantic",
    "family": "color",
    "usage": "Warning fills that must read as amber: progress bars near a limit, status dots. Text on it uses color-text-on-warning."
  },
  "color-text-on-warning": {
    "tier": "semantic",
    "family": "color",
    "usage": "Text on color-warning-solid."
  },
  "color-danger-solid": {
    "tier": "semantic",
    "family": "color",
    "usage": "Destructive button fill (white text)."
  },
  "color-danger-solid-hover": {
    "tier": "semantic",
    "family": "color",
    "usage": "Destructive button hover."
  },
  "color-scrim": {
    "tier": "semantic",
    "family": "color",
    "usage": "Backdrop behind dialogs and drawers (with blur-scrim)."
  },
  "color-skeleton": {
    "tier": "semantic",
    "family": "color",
    "usage": "Loading placeholder blocks."
  },
  "color-surface-glass": {
    "tier": "semantic",
    "family": "color",
    "usage": "Translucent surface for sticky headers, the marketing nav and floating toolbars; always with backdrop blur."
  },
  "color-surface-glass-strong": {
    "tier": "semantic",
    "family": "color",
    "usage": "Translucent menus and popovers over busy content."
  },
  "color-border-glass": {
    "tier": "semantic",
    "family": "color",
    "usage": "Hairline under or around a glass surface."
  },
  "color-glass-highlight": {
    "tier": "semantic",
    "family": "color",
    "usage": "The 1px lit top edge of floating glass (the marketing nav pill)."
  },
  "color-sheen": {
    "tier": "semantic",
    "family": "color",
    "usage": "Top stop of the gradient on filled buttons (fades to transparent)."
  },
  "color-glow-brand": {
    "tier": "semantic",
    "family": "color",
    "usage": "Glow on page backgrounds (the Hero): the main stop, brand blue. On color-bg-inverse use color-glow-brand-on-inverse."
  },
  "color-glow-teal": {
    "tier": "semantic",
    "family": "color",
    "usage": "Glow on page backgrounds (the Hero): the cool secondary stop. On color-bg-inverse use color-glow-teal-on-inverse."
  },
  "color-glow-sun": {
    "tier": "semantic",
    "family": "color",
    "usage": "Glow on page backgrounds (the Hero): the warm dawn stop. On color-bg-inverse use color-glow-sun-on-inverse."
  },
  "color-chart-area": {
    "tier": "semantic",
    "family": "color",
    "usage": "Top stop of area and sparkline fills (fades to transparent)."
  },
  "color-pattern": {
    "tier": "semantic",
    "family": "color",
    "usage": "Lines of a pattern on a page background (rw-pattern-grid). Translucent, so lines read the same over the plain page and over the hero glows. Dots use color-pattern-dot."
  },
  "color-avatar-1": {
    "tier": "semantic",
    "family": "color",
    "usage": "Avatar tint 1: pick by a hash of the person's id."
  },
  "color-avatar-1-text": {
    "tier": "semantic",
    "family": "color",
    "usage": "Initials on avatar tint 1."
  },
  "color-avatar-2": {
    "tier": "semantic",
    "family": "color",
    "usage": "Avatar tint 2: pick by a hash of the person's id."
  },
  "color-avatar-2-text": {
    "tier": "semantic",
    "family": "color",
    "usage": "Initials on avatar tint 2."
  },
  "color-avatar-3": {
    "tier": "semantic",
    "family": "color",
    "usage": "Avatar tint 3: pick by a hash of the person's id."
  },
  "color-avatar-3-text": {
    "tier": "semantic",
    "family": "color",
    "usage": "Initials on avatar tint 3."
  },
  "color-avatar-4": {
    "tier": "semantic",
    "family": "color",
    "usage": "Avatar tint 4: pick by a hash of the person's id."
  },
  "color-avatar-4-text": {
    "tier": "semantic",
    "family": "color",
    "usage": "Initials on avatar tint 4."
  },
  "color-avatar-5": {
    "tier": "semantic",
    "family": "color",
    "usage": "Avatar tint 5: pick by a hash of the person's id."
  },
  "color-avatar-5-text": {
    "tier": "semantic",
    "family": "color",
    "usage": "Initials on avatar tint 5."
  },
  "color-illo-line": {
    "tier": "semantic",
    "family": "color",
    "usage": "Outlines in spot illustrations (1.5px)."
  },
  "color-illo-fill": {
    "tier": "semantic",
    "family": "color",
    "usage": "Main fill in spot illustrations."
  },
  "color-illo-fill-2": {
    "tier": "semantic",
    "family": "color",
    "usage": "Secondary (neutral) fill in spot illustrations."
  },
  "color-illo-accent": {
    "tier": "semantic",
    "family": "color",
    "usage": "Highlight shapes in spot illustrations: panels, the active part."
  },
  "color-illo-sun": {
    "tier": "semantic",
    "family": "color",
    "usage": "Rensaar sun amber: the sun in illustrations and the warm glow stop; never in UI chrome."
  },
  "color-chart-1": {
    "tier": "semantic",
    "family": "color",
    "usage": "First series: always the brand blue."
  },
  "color-chart-2": {
    "tier": "semantic",
    "family": "color",
    "usage": "Second series: teal."
  },
  "color-chart-3": {
    "tier": "semantic",
    "family": "color",
    "usage": "Third series: amber (3:1 on white)."
  },
  "color-chart-4": {
    "tier": "semantic",
    "family": "color",
    "usage": "Fourth series: violet."
  },
  "color-chart-5": {
    "tier": "semantic",
    "family": "color",
    "usage": "Forecasts, targets, \"other\": slate. Draw forecasts outlined or hatched, not solid."
  },
  "color-border-elevated": {
    "tier": "semantic",
    "family": "color",
    "usage": "Border of a surface that also has an elevation shadow (cards, tables, menus, popovers, dialogs, toasts). In light it is color-border; in dark it is transparent because the shadow-* ring is the edge there, so the edge is never doubled."
  },
  "color-border-elevated-strong": {
    "tier": "semantic",
    "family": "color",
    "usage": "The hover border of an interactive elevated surface (interactive card, feature card). Transparent in dark for the same reason as color-border-elevated."
  },
  "color-glow-brand-on-inverse": {
    "tier": "semantic",
    "family": "color",
    "usage": "Main glow stop on color-bg-inverse (CtaBand, inverse sections, the auth panel). The same in both themes, because the band is dark in both."
  },
  "color-glow-teal-on-inverse": {
    "tier": "semantic",
    "family": "color",
    "usage": "Cool secondary glow stop on color-bg-inverse."
  },
  "color-glow-sun-on-inverse": {
    "tier": "semantic",
    "family": "color",
    "usage": "Warm glow stop on color-bg-inverse."
  },
  "color-pattern-line-on-inverse": {
    "tier": "semantic",
    "family": "color",
    "usage": "Grid lines of a pattern on an inverse band (CtaBand). The same strength in both themes, because the band is dark in both."
  },
  "color-map-ground": {
    "tier": "semantic",
    "family": "color",
    "usage": "The map’s plain ground: shown while imagery loads, when it fails, and when there is none. It follows the theme and matches color-canvas."
  },
  "color-map-casing": {
    "tier": "semantic",
    "family": "color",
    "usage": "The dark edge under every map line, point, marker and label (MapLibre line casing, circle stroke, text halo). Same in both themes. It carries the contrast on pale ground (soil 3.69, sand 8.54, plain light 14.65), where the light map colours cannot."
  },
  "color-map-label": {
    "tier": "semantic",
    "family": "color",
    "usage": "Map labels, drawn with a color-map-casing halo (16.6:1 against it). Also the ring and glyph of map markers."
  },
  "color-map-plot": {
    "tier": "semantic",
    "family": "color",
    "usage": "Plot edge: solid, map-line-width, over the casing. 5.76:1 on trees and 10.04:1 against its casing; the casing carries soil and sand."
  },
  "color-map-plot-fill": {
    "tier": "semantic",
    "family": "color",
    "usage": "Plot fill. Decoration: the edge carries the shape."
  },
  "color-map-buildable": {
    "tier": "semantic",
    "family": "color",
    "usage": "Buildable-area preview fill, with a color-map-plot edge in map-dash-buildable. When the preview is on, plot fills are off."
  },
  "color-map-obstacle": {
    "tier": "semantic",
    "family": "color",
    "usage": "Obstacle edge and line: solid, map-line-width, over the casing, with a type marker. 7.06:1 on trees, 12.31:1 against its casing."
  },
  "color-map-obstacle-hatch": {
    "tier": "semantic",
    "family": "color",
    "usage": "The 45° hatch inside an obstacle area (a fill-pattern image drawn at run time)."
  },
  "color-map-unmarked": {
    "tier": "semantic",
    "family": "color",
    "usage": "Edge of a shape not marked yet: map-dash-unmarked at map-line-width-thin, over the casing. 9.5:1 on trees, 16.6:1 against its casing."
  },
  "color-map-left-out": {
    "tier": "semantic",
    "family": "color",
    "usage": "Edge of a shape left out: dotted (map-dash-left-out), map-line-width-thin, no fill. Recedes on purpose; 4.06:1 on trees and 7.09:1 against its casing."
  },
  "color-map-selection": {
    "tier": "semantic",
    "family": "color",
    "usage": "Selected shape: edge at map-line-width-selected over the casing, plus color-map-selection-fill. Hover is the same colour at map-line-width-thin. 7.1:1 on trees, 12.35:1 against its casing."
  },
  "color-map-selection-fill": {
    "tier": "semantic",
    "family": "color",
    "usage": "Fill of selected shapes and of the area marquee."
  },
  "color-map-defect": {
    "tier": "semantic",
    "family": "color",
    "usage": "The faulty part of an open defect (a gap or a crossing), dashed (map-dash-defect) at map-line-width, over the casing, with a danger marker."
  },
  "color-map-removed": {
    "tier": "semantic",
    "family": "color",
    "usage": "Outline of a plot or obstacle that the new file removes: dash-dot (map-dash-previous), no fill, with a removed marker."
  },
  "color-map-previous": {
    "tier": "semantic",
    "family": "color",
    "usage": "Outline of a shape as it is in the current revision, behind its correction or proposed match: dash-dot (map-dash-previous), no fill."
  },
  "color-map-link": {
    "tier": "semantic",
    "family": "color",
    "usage": "The dashed line from a shape in the current revision to its proposed match (map-dash-link, map-line-width-thin, over the casing)."
  },
  "color-map-marker": {
    "tier": "semantic",
    "family": "color",
    "usage": "Map marker disc: obstacle types, repairs, corrected shapes. Glyph color-map-label (12.9:1)."
  },
  "color-map-marker-danger": {
    "tier": "semantic",
    "family": "color",
    "usage": "Marker disc for an open defect and for a removed shape. Glyph color-map-label (5.36:1)."
  },
  "color-map-marker-warning": {
    "tier": "semantic",
    "family": "color",
    "usage": "Marker disc for something to check: a proposed match, a voltage not known, a joined plot. Glyph color-map-marker-glyph-on-warning (7.04:1)."
  },
  "color-map-marker-success": {
    "tier": "semantic",
    "family": "color",
    "usage": "Marker disc for an added shape. Glyph color-map-label (4.69:1)."
  },
  "color-map-marker-glyph-on-warning": {
    "tier": "semantic",
    "family": "color",
    "usage": "Glyph on a warning marker."
  },
  "color-map-overview-plain": {
    "tier": "semantic",
    "family": "color",
    "usage": "Unmarked edges at overview zoom (below map-detail-zoom) on the plain ground: 4.36:1 on light, 8.26:1 on dark. Over imagery the overview edge stays color-map-unmarked."
  },
  "color-focus-ring-on-glow": {
    "tier": "semantic",
    "family": "color",
    "usage": "Focus ring inside the Hero, over the dawn backdrop. In light the glows tint the page blue-green and color-focus-ring falls to about 2.9:1 there, so the ring takes brand blue (4.4:1 at the worst point any glow reaches); in dark it is the normal ring."
  },
  "color-pattern-dot": {
    "tier": "semantic",
    "family": "color",
    "usage": "Dots of a pattern on a page background (rw-pattern-dots: the Hero, big empty states). Translucent, so a dot reads the same over the plain page and over the hero glows (about 1.3:1 to 1.4:1 against what lies under it, in both themes)."
  },
  "color-pattern-dot-on-inverse": {
    "tier": "semantic",
    "family": "color",
    "usage": "Dots of a pattern on an inverse band. Stronger than lines because a dot covers less area, so both read equally faint."
  },
  "shadow-xs": {
    "tier": "semantic",
    "family": "shadow",
    "usage": "Level 1: cards and stat tiles at rest (with a border), chips."
  },
  "shadow-sm": {
    "tier": "semantic",
    "family": "shadow",
    "usage": "Level 2: raised panels, selected thumbs."
  },
  "shadow-md": {
    "tier": "semantic",
    "family": "shadow",
    "usage": "Level 3: hovered interactive cards, popovers, selects."
  },
  "shadow-lg": {
    "tier": "semantic",
    "family": "shadow",
    "usage": "Level 4: menus, toasts, date pickers, a scrolled sticky header."
  },
  "shadow-xl": {
    "tier": "semantic",
    "family": "shadow",
    "usage": "Level 5: dialogs, drawers, sheets."
  },
  "shadow-2xl": {
    "tier": "semantic",
    "family": "shadow",
    "usage": "Level 6: marketing product screenshots only."
  },
  "shadow-button-primary": {
    "tier": "semantic",
    "family": "shadow",
    "usage": "Primary button at rest: lit top edge, a same-hue 1px rim (darker in light, lit in dark), a contact shadow and a soft blue glow. No grey ring."
  },
  "shadow-button-primary-hover": {
    "tier": "semantic",
    "family": "shadow",
    "usage": "Primary button hover: the glow grows a little."
  },
  "shadow-button-pressed": {
    "tier": "semantic",
    "family": "shadow",
    "usage": "Primary button pressed: it sinks; the glow goes."
  },
  "shadow-button-danger": {
    "tier": "semantic",
    "family": "shadow",
    "usage": "Danger button at rest."
  },
  "shadow-button-secondary": {
    "tier": "semantic",
    "family": "shadow",
    "usage": "Secondary buttons, button groups: a crisp ring instead of a border, plus a whisper of lift."
  },
  "shadow-button-secondary-hover": {
    "tier": "semantic",
    "family": "shadow",
    "usage": "Secondary button hover."
  },
  "shadow-button-secondary-pressed": {
    "tier": "semantic",
    "family": "shadow",
    "usage": "Secondary button pressed."
  },
  "shadow-thumb": {
    "tier": "semantic",
    "family": "shadow",
    "usage": "Segmented-control and switch thumbs: a small raised object on a recessed track."
  },
  "shadow-field": {
    "tier": "semantic",
    "family": "shadow",
    "usage": "Checkboxes, radios and tracks (switch, segmented, progress): a slight well, so they read as recessed."
  },
  "shadow-field-rest": {
    "tier": "semantic",
    "family": "shadow",
    "usage": "Text fields, selects, textareas and add-ons: a faint lift under the soft color-border-field edge, so the field reads as an object without a heavy ring."
  },
  "shadow-focus": {
    "tier": "semantic",
    "family": "shadow",
    "usage": "Focused field: a 1px focus-ring edge plus a 3px halo (with the field border also in color-focus-ring)."
  },
  "shadow-focus-danger": {
    "tier": "semantic",
    "family": "shadow",
    "usage": "Focused field in an error state."
  },
  "shadow-ring-subtle": {
    "tier": "semantic",
    "family": "shadow",
    "usage": "An inner ring that keeps tinted shapes (avatars, icon tiles) visible on white."
  },
  "shadow-glass": {
    "tier": "semantic",
    "family": "shadow",
    "usage": "A sticky glass bar: the hairline under it, drawn inside."
  },
  "shadow-glass-float": {
    "tier": "semantic",
    "family": "shadow",
    "usage": "Floating glass: the marketing nav pill, floating toolbars over a canvas."
  },
  "control-xs": {
    "tier": "semantic",
    "family": "size",
    "usage": "Inline actions in dense tables."
  },
  "control-sm": {
    "tier": "semantic",
    "family": "size",
    "usage": "Toolbars, table rows, filters, segmented controls, pills."
  },
  "control-md": {
    "tier": "semantic",
    "family": "size",
    "usage": "Default buttons, inputs, selects on pointer devices."
  },
  "control-lg": {
    "tier": "semantic",
    "family": "size",
    "usage": "Touch default; auth pages."
  },
  "control-xl": {
    "tier": "semantic",
    "family": "size",
    "usage": "Marketing calls to action."
  },
  "control-2xl": {
    "tier": "semantic",
    "family": "size",
    "usage": "Hero calls to action on desktop."
  },
  "control-3xl": {
    "tier": "semantic",
    "family": "size",
    "usage": "Oversized single-action screens (onboarding)."
  },
  "icon-2xs": {
    "tier": "semantic",
    "family": "size",
    "usage": "Timeline dots."
  },
  "icon-xs": {
    "tier": "semantic",
    "family": "size",
    "usage": "Badges."
  },
  "icon-sm": {
    "tier": "semantic",
    "family": "size",
    "usage": "Small buttons, meta lines."
  },
  "icon-md": {
    "tier": "semantic",
    "family": "size",
    "usage": "Default: buttons, inputs, navigation."
  },
  "icon-lg": {
    "tier": "semantic",
    "family": "size",
    "usage": "Alerts, empty states, page headers, feature tiles."
  },
  "icon-xl": {
    "tier": "semantic",
    "family": "size",
    "usage": "Large buttons, marketing features."
  },
  "icon-2xl": {
    "tier": "semantic",
    "family": "size",
    "usage": "Onboarding steps."
  },
  "icon-3xl": {
    "tier": "semantic",
    "family": "size",
    "usage": "Empty-state icon tiles on marketing pages."
  },
  "avatar-xs": {
    "tier": "semantic",
    "family": "size",
    "usage": "Inline in text."
  },
  "avatar-sm": {
    "tier": "semantic",
    "family": "size",
    "usage": "Table cells, lists, stacks."
  },
  "avatar-md": {
    "tier": "semantic",
    "family": "size",
    "usage": "Default."
  },
  "avatar-lg": {
    "tier": "semantic",
    "family": "size",
    "usage": "Comments, profile rows."
  },
  "avatar-xl": {
    "tier": "semantic",
    "family": "size",
    "usage": "Profile headers."
  },
  "avatar-2xl": {
    "tier": "semantic",
    "family": "size",
    "usage": "Account page."
  },
  "avatar-3xl": {
    "tier": "semantic",
    "family": "size",
    "usage": "Team pages on marketing."
  },
  "target-min": {
    "tier": "semantic",
    "family": "size",
    "usage": "Smallest hit area on pointer devices."
  },
  "target-touch": {
    "tier": "semantic",
    "family": "size",
    "usage": "Smallest hit area on touch devices; small controls get an invisible 44px hit area."
  },
  "target-compact": {
    "tier": "semantic",
    "family": "size",
    "usage": "Smallest hit area of a small inline control (a tag's remove button) with a fine pointer: WCAG 2.5.8."
  },
  "chart-line-weight": {
    "tier": "semantic",
    "family": "size",
    "usage": "Line series in charts."
  },
  "chart-outline-weight": {
    "tier": "semantic",
    "family": "size",
    "usage": "Outlined chart marks: forecast and target bars, reference lines."
  },
  "sparkline-height": {
    "tier": "semantic",
    "family": "size",
    "usage": "Height of a sparkline in a stat card."
  },
  "tag-height": {
    "tier": "semantic",
    "family": "size",
    "usage": "Tags in a multi-select field and filter chips."
  },
  "slider-track": {
    "tier": "semantic",
    "family": "size",
    "usage": "Slider track thickness."
  },
  "slider-thumb": {
    "tier": "semantic",
    "family": "size",
    "usage": "Slider thumb; its hit area is target-touch under pointer: coarse."
  },
  "otp-cell-width": {
    "tier": "semantic",
    "family": "size",
    "usage": "One digit of a one-time code input."
  },
  "otp-cell-height": {
    "tier": "semantic",
    "family": "size",
    "usage": "Height of a one-time code input."
  },
  "map-marker-glyph-stroke": {
    "tier": "semantic",
    "family": "size",
    "usage": "Stroke of the 12 px Lucide glyph in a map marker, as drawn (2.6 in Lucide’s 24-unit box, scaled by a half). Heavier than icon strokes elsewhere, so the glyph holds at 12 px."
  },
  "map-symbol-spacing": {
    "tier": "semantic",
    "family": "size",
    "usage": "Distance between type markers along an obstacle line (MapLibre symbol-spacing)."
  },
  "map-label-padding": {
    "tier": "semantic",
    "family": "size",
    "usage": "Clear space around each map label and marker for collision (MapLibre text-padding and icon-padding)."
  },
  "map-overview-dot-radius": {
    "tier": "semantic",
    "family": "size",
    "usage": "An unmarked point at overview zoom: a 2 px dot, no casing."
  },
  "map-line-width": {
    "tier": "semantic",
    "family": "size",
    "usage": "Map lines and edges of plots, obstacles and defects (MapLibre line-width, in px)."
  },
  "map-line-width-thin": {
    "tier": "semantic",
    "family": "size",
    "usage": "Edges of shapes not marked yet and left out, hover, match links, the buildable-area edge."
  },
  "map-line-width-hair": {
    "tier": "semantic",
    "family": "size",
    "usage": "Every edge at overview zoom (below map-detail-zoom), with no casing."
  },
  "map-line-width-selected": {
    "tier": "semantic",
    "family": "size",
    "usage": "Edge of a selected shape."
  },
  "map-casing-width": {
    "tier": "semantic",
    "family": "size",
    "usage": "How far the casing shows on each side of a map line, and the width of a label halo. A casing line is the line width plus twice this."
  },
  "map-point-radius": {
    "tier": "semantic",
    "family": "size",
    "usage": "A point shape (MapLibre circle-radius), with a map-casing-width stroke. A point obstacle shows as a marker instead."
  },
  "map-marker-size": {
    "tier": "semantic",
    "family": "size",
    "usage": "A map marker image: a disc with a 1.5 px color-map-label ring and a 1 px color-map-casing rim, holding a 12 px Lucide glyph. Drawn at run time from the tokens, at the device pixel ratio."
  },
  "map-hatch-spacing": {
    "tier": "semantic",
    "family": "size",
    "usage": "Spacing of the obstacle hatch, a fill-pattern image drawn at run time."
  },
  "grid-columns-mobile": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Columns below bp-tablet."
  },
  "grid-columns-tablet": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Columns from bp-tablet."
  },
  "grid-columns-desktop": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Columns from bp-desktop."
  },
  "grid-gutter-mobile": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Gutter below bp-tablet."
  },
  "grid-gutter-tablet": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Gutter from bp-tablet."
  },
  "grid-gutter-desktop": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Gutter from bp-desktop."
  },
  "page-margin-mobile": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Page side margin below bp-tablet."
  },
  "page-margin-tablet": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Page side margin from bp-tablet."
  },
  "page-margin-desktop": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Page side margin from bp-desktop."
  },
  "container-app": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Max width of app page content."
  },
  "container-marketing": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Max width of marketing sections."
  },
  "container-prose": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Max width of long text and single-column forms."
  },
  "measure-lead": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Max line length of lead paragraphs."
  },
  "measure-body": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Max line length of body paragraphs."
  },
  "sidebar-width": {
    "tier": "semantic",
    "family": "layout",
    "usage": "App sidebar width from bp-desktop; a 280px sheet below it."
  },
  "sheet-nav-width": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Navigation sheet on mobile and tablet."
  },
  "topbar-height": {
    "tier": "semantic",
    "family": "layout",
    "usage": "App top bar and marketing nav height."
  },
  "canvas-panel-width": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Layer panel docked beside the canvas (desktop)."
  },
  "canvas-inspector-width": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Inspector docked beside the canvas (desktop)."
  },
  "canvas-statusbar-height": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Status bar under the canvas."
  },
  "splitter-size": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Hit area of a split-pane divider; the visible line is a hairline in its centre."
  },
  "scale-bar-segment": {
    "tier": "semantic",
    "family": "layout",
    "usage": "One segment of the canvas scale bar."
  },
  "canvas-line-weight": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Line swatches in the canvas legend (cables, roads)."
  },
  "command-palette-width": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Command palette (desktop)."
  },
  "notifications-width": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Notification centre panel (desktop)."
  },
  "table-col-min-width": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Narrowest a resizable table column can be dragged."
  },
  "account-menu-width": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Width of the account menu."
  },
  "workspace-menu-width": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Workspace switcher menu."
  },
  "save-bar-width": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Widest a sticky save bar grows."
  },
  "hero-headline-measure": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Widest a marketing hero headline runs."
  },
  "section-head-measure": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Widest a marketing section heading and its lead run."
  },
  "auth-form-width": {
    "tier": "semantic",
    "family": "layout",
    "usage": "The form column of sign-in and verification screens."
  },
  "chart-hint-min-width": {
    "tier": "semantic",
    "family": "layout",
    "usage": "Narrowest a chart hint gets."
  },
  "checklist-width": {
    "tier": "semantic",
    "family": "layout",
    "usage": "The onboarding checklist card."
  },
  "sheet-peek-height": {
    "tier": "semantic",
    "family": "layout",
    "usage": "A bottom sheet at its lowest stop on phones: the grabber, the tabs and one line. The review and site sheets stop here, at half the body, and at three quarters of it."
  },
  "button-padding-xs": {
    "tier": "component",
    "family": "component",
    "usage": "Horizontal padding, xs button."
  },
  "button-padding-sm": {
    "tier": "component",
    "family": "component",
    "usage": "Small button."
  },
  "button-padding-md": {
    "tier": "component",
    "family": "component",
    "usage": "Default button."
  },
  "button-padding-lg": {
    "tier": "component",
    "family": "component",
    "usage": "Large button."
  },
  "button-padding-xl": {
    "tier": "component",
    "family": "component",
    "usage": "xl button."
  },
  "button-padding-2xl": {
    "tier": "component",
    "family": "component",
    "usage": "2xl hero button."
  },
  "button-gap": {
    "tier": "component",
    "family": "component",
    "usage": "Icon to label in a button."
  },
  "button-press-offset": {
    "tier": "component",
    "family": "component",
    "usage": "How far a button moves down while pressed."
  },
  "field-gap": {
    "tier": "component",
    "family": "component",
    "usage": "Label to control to help text."
  },
  "input-padding": {
    "tier": "component",
    "family": "component",
    "usage": "Horizontal padding in inputs and selects."
  },
  "textarea-min-height": {
    "tier": "component",
    "family": "component",
    "usage": "Minimum textarea height."
  },
  "choice-size": {
    "tier": "component",
    "family": "component",
    "usage": "Checkbox and radio box."
  },
  "switch-width": {
    "tier": "component",
    "family": "component",
    "usage": "Switch track width."
  },
  "switch-height": {
    "tier": "component",
    "family": "component",
    "usage": "Switch track height."
  },
  "switch-thumb": {
    "tier": "component",
    "family": "component",
    "usage": "Switch thumb."
  },
  "segmented-padding": {
    "tier": "component",
    "family": "component",
    "usage": "Inset between a segmented track and its thumb."
  },
  "tab-indicator": {
    "tier": "component",
    "family": "component",
    "usage": "Selected tab underline."
  },
  "menu-item-height": {
    "tier": "component",
    "family": "component",
    "usage": "Menu and nav item height (pointer)."
  },
  "option-height": {
    "tier": "component",
    "family": "component",
    "usage": "Listbox option height."
  },
  "table-row-height": {
    "tier": "component",
    "family": "component",
    "usage": "Default data table row."
  },
  "table-row-height-compact": {
    "tier": "component",
    "family": "component",
    "usage": "Compact table row."
  },
  "badge-height": {
    "tier": "component",
    "family": "component",
    "usage": "Badge height."
  },
  "count-height": {
    "tier": "component",
    "family": "component",
    "usage": "Count pill height."
  },
  "table-cell-check": {
    "tier": "component",
    "family": "component",
    "usage": "Checkbox column width."
  },
  "table-cell-actions": {
    "tier": "component",
    "family": "component",
    "usage": "Row actions column width."
  },
  "table-min-width": {
    "tier": "component",
    "family": "component",
    "usage": "Minimum width before a table scrolls sideways."
  },
  "legend-swatch": {
    "tier": "component",
    "family": "component",
    "usage": "Chart legend swatch."
  },
  "chart-min-height": {
    "tier": "component",
    "family": "component",
    "usage": "Minimum plot height of a chart in a card."
  },
  "status-dot": {
    "tier": "component",
    "family": "component",
    "usage": "Status dots."
  },
  "timeline-dot": {
    "tier": "component",
    "family": "component",
    "usage": "Activity timeline dot."
  },
  "step-size": {
    "tier": "component",
    "family": "component",
    "usage": "Stepper number circle."
  },
  "empty-icon-tile": {
    "tier": "component",
    "family": "component",
    "usage": "Empty state icon tile."
  },
  "feature-icon-tile": {
    "tier": "component",
    "family": "component",
    "usage": "Marketing feature icon tile."
  },
  "dialog-icon": {
    "tier": "component",
    "family": "component",
    "usage": "Destructive dialog icon circle."
  },
  "file-icon-tile": {
    "tier": "component",
    "family": "component",
    "usage": "File row icon tile."
  },
  "pill-height": {
    "tier": "component",
    "family": "component",
    "usage": "Filter pill height."
  },
  "menu-min-width": {
    "tier": "component",
    "family": "component",
    "usage": "Menu minimum width."
  },
  "tooltip-max-width": {
    "tier": "component",
    "family": "component",
    "usage": "Tooltip maximum width."
  },
  "popover-width": {
    "tier": "component",
    "family": "component",
    "usage": "Default popover width."
  },
  "calendar-width": {
    "tier": "component",
    "family": "component",
    "usage": "Date picker panel."
  },
  "dialog-width-sm": {
    "tier": "component",
    "family": "component",
    "usage": "Confirmation dialogs."
  },
  "dialog-width-md": {
    "tier": "component",
    "family": "component",
    "usage": "Default dialogs."
  },
  "dialog-width-lg": {
    "tier": "component",
    "family": "component",
    "usage": "Dialogs with forms or tables."
  },
  "drawer-width": {
    "tier": "component",
    "family": "component",
    "usage": "Side drawer width from bp-tablet."
  },
  "toast-width": {
    "tier": "component",
    "family": "component",
    "usage": "Toast width."
  },
  "listbox-max-height": {
    "tier": "component",
    "family": "component",
    "usage": "Tallest a listbox or select menu grows before it scrolls."
  },
  "details-label-width": {
    "tier": "component",
    "family": "component",
    "usage": "Label column of a description list from tablet up."
  },
  "empty-art-width": {
    "tier": "component",
    "family": "component",
    "usage": "Width of an empty-state illustration."
  },
  "settings-aside-width": {
    "tier": "component",
    "family": "component",
    "usage": "Left column (title and description) of a settings section from desktop up."
  },
  "scrollbar-size": {
    "tier": "component",
    "family": "component",
    "usage": "Width of vertical and height of horizontal scrollbars in scrolling regions."
  },
  "scrollbar-thumb-inset": {
    "tier": "component",
    "family": "component",
    "usage": "Clear space around the scrollbar thumb inside its track."
  },
  "glass-blur": {
    "tier": "component",
    "family": "effect",
    "usage": "Backdrop blur for glass bars."
  },
  "glass-blur-strong": {
    "tier": "component",
    "family": "effect",
    "usage": "Backdrop blur for glass menus."
  },
  "glass-saturate": {
    "tier": "component",
    "family": "effect",
    "usage": "Backdrop saturation behind glass."
  },
  "blur-scrim": {
    "tier": "component",
    "family": "effect",
    "usage": "Backdrop blur under a dialog scrim."
  },
  "chart-bar-group-gap": {
    "tier": "component",
    "family": "effect",
    "usage": "Share of each category left as space between bar groups."
  },
  "chart-bar-gap": {
    "tier": "component",
    "family": "effect",
    "usage": "Space between bars in one group."
  },
  "chart-plot-top": {
    "tier": "component",
    "family": "effect",
    "usage": "Clear space above the tallest bar or line."
  },
  "chart-axis-label-height": {
    "tier": "component",
    "family": "effect",
    "usage": "Height of the category (x-axis) label row."
  },
  "chart-dash-forecast": {
    "tier": "component",
    "family": "effect",
    "usage": "Dash pattern of forecast and target outlines."
  },
  "chart-dash-line": {
    "tier": "component",
    "family": "effect",
    "usage": "Dash pattern of dashed series and reference lines."
  },
  "illo-dash": {
    "tier": "component",
    "family": "effect",
    "usage": "Dash pattern of construction lines in illustrations."
  },
  "illo-stroke-bold": {
    "tier": "component",
    "family": "effect",
    "usage": "Heavier strokes in illustrations (rings)."
  },
  "illo-stroke-heavy": {
    "tier": "component",
    "family": "effect",
    "usage": "Heaviest illustration stroke (a magnifier handle)."
  },
  "check-tick-weight": {
    "tier": "component",
    "family": "effect",
    "usage": "Stroke of the tick glyph in a checkbox (24-unit icon grid)."
  },
  "hero-perspective": {
    "tier": "component",
    "family": "effect",
    "usage": "Perspective of the tilted hero product frame."
  },
  "hero-tilt": {
    "tier": "component",
    "family": "effect",
    "usage": "Tilt of the hero product frame."
  },
  "glow-height": {
    "tier": "component",
    "family": "effect",
    "usage": "Height of a standalone glow behind marketing media."
  },
  "pattern-dots-spacing": {
    "tier": "component",
    "family": "effect",
    "usage": "Grid of the dot pattern."
  },
  "pattern-grid-spacing": {
    "tier": "component",
    "family": "effect",
    "usage": "Grid of the line pattern."
  },
  "pattern-dot-size": {
    "tier": "component",
    "family": "effect",
    "usage": "Radius of each dot in the dot pattern."
  },
  "ring-separation": {
    "tier": "component",
    "family": "effect",
    "usage": "Ring in the surface colour that separates overlapping avatars and count badges from what is under them."
  },
  "ring-halo": {
    "tier": "component",
    "family": "effect",
    "usage": "Tinted halo around a live status dot."
  },
  "ring-step-edge": {
    "tier": "component",
    "family": "effect",
    "usage": "Edge ring of the current stepper number."
  },
  "ring-step-halo": {
    "tier": "component",
    "family": "effect",
    "usage": "Outer tinted ring of the current stepper number."
  },
  "progress-ring-stroke": {
    "tier": "component",
    "family": "effect",
    "usage": "Stroke of the small progress ring in the onboarding checklist."
  },
  "avatar-initials-scale": {
    "tier": "component",
    "family": "effect",
    "usage": "Initials size as a share of the avatar size."
  },
  "avatar-initials-tracking-xs": {
    "tier": "component",
    "family": "effect",
    "usage": "Letter spacing of initials in the xs avatar."
  },
  "code-font-scale": {
    "tier": "component",
    "family": "effect",
    "usage": "Inline code size relative to the text around it."
  },
  "code-padding-y": {
    "tier": "component",
    "family": "effect",
    "usage": "Vertical padding of inline code."
  },
  "listbox-max-height-long": {
    "tier": "component",
    "family": "effect",
    "usage": "Tallest the command palette and notification lists grow (1.5 × listbox-max-height)."
  },
  "filter-builder-width": {
    "tier": "component",
    "family": "effect",
    "usage": "Widest the filter builder grows (2 × popover-width)."
  },
  "radius-inner-offset": {
    "tier": "component",
    "family": "effect",
    "usage": "Subtract from a radius for a shape nested 1 px inside it, so the corners stay concentric."
  },
  "grid-details": {
    "tier": "component",
    "family": "effect",
    "usage": "Label and value columns of a description list on phones."
  },
  "grid-footer": {
    "tier": "component",
    "family": "effect",
    "usage": "Marketing footer columns from tablet up: brand, then three link columns."
  },
  "grid-filter-row": {
    "tier": "component",
    "family": "effect",
    "usage": "A filter-builder row: connector (control-2xl), field, operator, value, remove (control-sm)."
  },
  "opacity-disabled": {
    "tier": "component",
    "family": "effect",
    "usage": "Only for disabled icons and images; disabled controls use colour tokens."
  },
  "opacity-logo-strip": {
    "tier": "component",
    "family": "effect",
    "usage": "Customer logos at rest in a logo strip; full on hover."
  },
  "opacity-illo-dash": {
    "tier": "component",
    "family": "effect",
    "usage": "Dashed construction lines in spot illustrations."
  },
  "opacity-chart-area": {
    "tier": "component",
    "family": "effect",
    "usage": "Flat area fill under a line chart series."
  },
  "motion-enter-offset": {
    "tier": "component",
    "family": "effect",
    "usage": "How far a toast or sheet travels as it enters."
  },
  "motion-reveal-offset": {
    "tier": "component",
    "family": "effect",
    "usage": "How far a marketing section rises as it is revealed."
  },
  "motion-enter-scale": {
    "tier": "component",
    "family": "effect",
    "usage": "Starting scale of an entering toast or sheet."
  },
  "motion-pop-scale": {
    "tier": "component",
    "family": "effect",
    "usage": "Starting scale of an entering menu, popover or dialog."
  },
  "motion-check-scale": {
    "tier": "component",
    "family": "effect",
    "usage": "Starting scale of a checkbox tick or radio dot."
  },
  "card-hover-lift": {
    "tier": "component",
    "family": "effect",
    "usage": "How far an interactive card rises on hover."
  },
  "illo-stroke": {
    "tier": "component",
    "family": "effect",
    "usage": "Stroke width in spot illustrations."
  },
  "icon-stroke": {
    "tier": "component",
    "family": "effect",
    "usage": "Lucide stroke width in the UI."
  },
  "map-dash-unmarked": {
    "tier": "component",
    "family": "effect",
    "usage": "line-dasharray for shapes not marked yet. MapLibre counts dashes in line widths, not px."
  },
  "map-dash-left-out": {
    "tier": "component",
    "family": "effect",
    "usage": "line-dasharray for shapes left out: round-capped dots."
  },
  "map-dash-previous": {
    "tier": "component",
    "family": "effect",
    "usage": "line-dasharray (dash-dot) for a shape as it is in the current revision: removed, corrected or proposed."
  },
  "map-dash-defect": {
    "tier": "component",
    "family": "effect",
    "usage": "line-dasharray for the faulty part of an open defect."
  },
  "map-dash-buildable": {
    "tier": "component",
    "family": "effect",
    "usage": "line-dasharray for the edge of the buildable-area preview."
  },
  "map-dash-link": {
    "tier": "component",
    "family": "effect",
    "usage": "line-dasharray for a proposed match’s link line."
  },
  "map-imagery-saturation": {
    "tier": "component",
    "family": "effect",
    "usage": "MapLibre raster-saturation for the imagery, so the map colours stand out. Contrast is measured on the unchanged example grounds, so this only adds margin."
  },
  "map-detail-zoom": {
    "tier": "component",
    "family": "effect",
    "usage": "Zoom level from which shape edges get their dashes and casings and unmarked shapes get labels. Below it, every edge is a plain hairline: the overview."
  },
  "map-dash-preview": {
    "tier": "component",
    "family": "effect",
    "usage": "line-dasharray for the segment that the next click or tap would add while drawing: from the last corner to the pointer, and, for an area, back to the first corner. Drawn in color-map-selection at map-line-width-thin over the casing. Its long, even gaps differ from every other map dash, and it moves with the pointer."
  },
  "map-preview-opacity": {
    "tier": "component",
    "family": "effect",
    "usage": "Opacity of the shape that the next click or tap would place (a point and its ground circle) under the pointer, so it reads as not there yet. Placed shapes are always at full opacity."
  },
  "hero-drift-x": {
    "tier": "component",
    "family": "effect",
    "usage": "How far from its rest position a hero glow starts, sideways, as a share of the glow's own width (a transform percentage). The brand glow starts half this away."
  },
  "hero-drift-y": {
    "tier": "component",
    "family": "effect",
    "usage": "How far above its rest position the teal and sun glows start, as a share of the glow's own height. The brand glow does not move vertically."
  },
  "hero-drift-scale": {
    "tier": "component",
    "family": "effect",
    "usage": "The brand glow starts at this scale and settles to 1. Scale spreads the glow; it never makes its peak brighter."
  }
} as const;

/** WCAG contrast of every documented pair. */
export const contrast = [
  {
    "theme": "light",
    "fg": "color-text",
    "bg": "color-bg",
    "min": 4.5,
    "ratio": 12.93,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-text",
    "bg": "color-surface",
    "min": 4.5,
    "ratio": 12.93,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-text",
    "bg": "color-surface-raised",
    "min": 4.5,
    "ratio": 12.93,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-text",
    "bg": "color-surface-overlay",
    "min": 4.5,
    "ratio": 12.93,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-text",
    "bg": "color-bg-subtle",
    "min": 4.5,
    "ratio": 12.03,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-text",
    "bg": "color-bg-muted",
    "min": 4.5,
    "ratio": 11.11,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-text-strong",
    "bg": "color-bg",
    "min": 4.5,
    "ratio": 16.6,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-text-strong",
    "bg": "color-surface",
    "min": 4.5,
    "ratio": 16.6,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-text-strong",
    "bg": "color-surface-raised",
    "min": 4.5,
    "ratio": 16.6,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-text-strong",
    "bg": "color-surface-overlay",
    "min": 4.5,
    "ratio": 16.6,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-text-strong",
    "bg": "color-bg-subtle",
    "min": 4.5,
    "ratio": 15.45,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-text-strong",
    "bg": "color-bg-muted",
    "min": 4.5,
    "ratio": 14.26,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-text-muted",
    "bg": "color-bg",
    "min": 4.5,
    "ratio": 5.61,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-text-muted",
    "bg": "color-surface",
    "min": 4.5,
    "ratio": 5.61,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-text-muted",
    "bg": "color-surface-raised",
    "min": 4.5,
    "ratio": 5.61,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-text-muted",
    "bg": "color-surface-overlay",
    "min": 4.5,
    "ratio": 5.61,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-text-muted",
    "bg": "color-bg-subtle",
    "min": 4.5,
    "ratio": 5.23,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-text-muted",
    "bg": "color-bg-muted",
    "min": 4.5,
    "ratio": 4.82,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-brand-text",
    "bg": "color-bg",
    "min": 4.5,
    "ratio": 5.79,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-brand-text",
    "bg": "color-surface",
    "min": 4.5,
    "ratio": 5.79,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-brand-text",
    "bg": "color-surface-raised",
    "min": 4.5,
    "ratio": 5.79,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-brand-text",
    "bg": "color-surface-overlay",
    "min": 4.5,
    "ratio": 5.79,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-brand-text",
    "bg": "color-bg-subtle",
    "min": 4.5,
    "ratio": 5.39,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-brand-text",
    "bg": "color-bg-muted",
    "min": 4.5,
    "ratio": 4.97,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-danger",
    "bg": "color-bg",
    "min": 4.5,
    "ratio": 5.36,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-danger",
    "bg": "color-surface",
    "min": 4.5,
    "ratio": 5.36,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-danger",
    "bg": "color-surface-raised",
    "min": 4.5,
    "ratio": 5.36,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-danger",
    "bg": "color-surface-overlay",
    "min": 4.5,
    "ratio": 5.36,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-danger",
    "bg": "color-bg-subtle",
    "min": 4.5,
    "ratio": 4.99,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-danger",
    "bg": "color-bg-muted",
    "min": 4.5,
    "ratio": 4.61,
    "what": "text"
  },
  {
    "theme": "light",
    "fg": "color-success",
    "bg": "color-bg",
    "min": 4.5,
    "ratio": 4.69,
    "what": "status text on the page or a surface"
  },
  {
    "theme": "light",
    "fg": "color-success",
    "bg": "color-surface",
    "min": 4.5,
    "ratio": 4.69,
    "what": "status text on the page or a surface"
  },
  {
    "theme": "light",
    "fg": "color-success",
    "bg": "color-surface-raised",
    "min": 4.5,
    "ratio": 4.69,
    "what": "status text on the page or a surface"
  },
  {
    "theme": "light",
    "fg": "color-success",
    "bg": "color-surface-overlay",
    "min": 4.5,
    "ratio": 4.69,
    "what": "status text on the page or a surface"
  },
  {
    "theme": "light",
    "fg": "color-warning",
    "bg": "color-bg",
    "min": 4.5,
    "ratio": 5.13,
    "what": "status text on the page or a surface"
  },
  {
    "theme": "light",
    "fg": "color-warning",
    "bg": "color-surface",
    "min": 4.5,
    "ratio": 5.13,
    "what": "status text on the page or a surface"
  },
  {
    "theme": "light",
    "fg": "color-warning",
    "bg": "color-surface-raised",
    "min": 4.5,
    "ratio": 5.13,
    "what": "status text on the page or a surface"
  },
  {
    "theme": "light",
    "fg": "color-warning",
    "bg": "color-surface-overlay",
    "min": 4.5,
    "ratio": 5.13,
    "what": "status text on the page or a surface"
  },
  {
    "theme": "light",
    "fg": "color-success-text",
    "bg": "color-bg",
    "min": 4.5,
    "ratio": 9.04,
    "what": "status text on any ground"
  },
  {
    "theme": "light",
    "fg": "color-success-text",
    "bg": "color-surface",
    "min": 4.5,
    "ratio": 9.04,
    "what": "status text on any ground"
  },
  {
    "theme": "light",
    "fg": "color-success-text",
    "bg": "color-surface-raised",
    "min": 4.5,
    "ratio": 9.04,
    "what": "status text on any ground"
  },
  {
    "theme": "light",
    "fg": "color-success-text",
    "bg": "color-surface-overlay",
    "min": 4.5,
    "ratio": 9.04,
    "what": "status text on any ground"
  },
  {
    "theme": "light",
    "fg": "color-success-text",
    "bg": "color-bg-subtle",
    "min": 4.5,
    "ratio": 8.42,
    "what": "status text on any ground"
  },
  {
    "theme": "light",
    "fg": "color-success-text",
    "bg": "color-bg-muted",
    "min": 4.5,
    "ratio": 7.77,
    "what": "status text on any ground"
  },
  {
    "theme": "light",
    "fg": "color-warning-text",
    "bg": "color-bg",
    "min": 4.5,
    "ratio": 9.58,
    "what": "status text on any ground"
  },
  {
    "theme": "light",
    "fg": "color-warning-text",
    "bg": "color-surface",
    "min": 4.5,
    "ratio": 9.58,
    "what": "status text on any ground"
  },
  {
    "theme": "light",
    "fg": "color-warning-text",
    "bg": "color-surface-raised",
    "min": 4.5,
    "ratio": 9.58,
    "what": "status text on any ground"
  },
  {
    "theme": "light",
    "fg": "color-warning-text",
    "bg": "color-surface-overlay",
    "min": 4.5,
    "ratio": 9.58,
    "what": "status text on any ground"
  },
  {
    "theme": "light",
    "fg": "color-warning-text",
    "bg": "color-bg-subtle",
    "min": 4.5,
    "ratio": 8.92,
    "what": "status text on any ground"
  },
  {
    "theme": "light",
    "fg": "color-warning-text",
    "bg": "color-bg-muted",
    "min": 4.5,
    "ratio": 8.24,
    "what": "status text on any ground"
  },
  {
    "theme": "light",
    "fg": "color-danger-text",
    "bg": "color-bg",
    "min": 4.5,
    "ratio": 9.91,
    "what": "status text on any ground"
  },
  {
    "theme": "light",
    "fg": "color-danger-text",
    "bg": "color-surface",
    "min": 4.5,
    "ratio": 9.91,
    "what": "status text on any ground"
  },
  {
    "theme": "light",
    "fg": "color-danger-text",
    "bg": "color-surface-raised",
    "min": 4.5,
    "ratio": 9.91,
    "what": "status text on any ground"
  },
  {
    "theme": "light",
    "fg": "color-danger-text",
    "bg": "color-surface-overlay",
    "min": 4.5,
    "ratio": 9.91,
    "what": "status text on any ground"
  },
  {
    "theme": "light",
    "fg": "color-danger-text",
    "bg": "color-bg-subtle",
    "min": 4.5,
    "ratio": 9.23,
    "what": "status text on any ground"
  },
  {
    "theme": "light",
    "fg": "color-danger-text",
    "bg": "color-bg-muted",
    "min": 4.5,
    "ratio": 8.52,
    "what": "status text on any ground"
  },
  {
    "theme": "light",
    "fg": "color-success-text",
    "bg": "color-success-subtle",
    "min": 4.5,
    "ratio": 8.46,
    "what": "text on the success tint"
  },
  {
    "theme": "light",
    "fg": "color-text",
    "bg": "color-success-subtle",
    "min": 4.5,
    "ratio": 12.09,
    "what": "text on the success tint"
  },
  {
    "theme": "light",
    "fg": "color-text-strong",
    "bg": "color-success-subtle",
    "min": 4.5,
    "ratio": 15.52,
    "what": "text on the success tint"
  },
  {
    "theme": "light",
    "fg": "color-warning-text",
    "bg": "color-warning-subtle",
    "min": 4.5,
    "ratio": 8.91,
    "what": "text on the warning tint"
  },
  {
    "theme": "light",
    "fg": "color-text",
    "bg": "color-warning-subtle",
    "min": 4.5,
    "ratio": 12.02,
    "what": "text on the warning tint"
  },
  {
    "theme": "light",
    "fg": "color-text-strong",
    "bg": "color-warning-subtle",
    "min": 4.5,
    "ratio": 15.43,
    "what": "text on the warning tint"
  },
  {
    "theme": "light",
    "fg": "color-danger-text",
    "bg": "color-danger-subtle",
    "min": 4.5,
    "ratio": 9.2,
    "what": "text on the danger tint"
  },
  {
    "theme": "light",
    "fg": "color-text",
    "bg": "color-danger-subtle",
    "min": 4.5,
    "ratio": 12,
    "what": "text on the danger tint"
  },
  {
    "theme": "light",
    "fg": "color-text-strong",
    "bg": "color-danger-subtle",
    "min": 4.5,
    "ratio": 15.4,
    "what": "text on the danger tint"
  },
  {
    "theme": "light",
    "fg": "color-danger",
    "bg": "color-danger-subtle",
    "min": 4.5,
    "ratio": 4.98,
    "what": "secondary danger button, hovered"
  },
  {
    "theme": "light",
    "fg": "color-brand-text",
    "bg": "color-brand-subtle",
    "min": 4.5,
    "ratio": 5.41,
    "what": "text on the brand tint"
  },
  {
    "theme": "light",
    "fg": "color-brand-text",
    "bg": "color-brand-subtle-hover",
    "min": 4.5,
    "ratio": 4.99,
    "what": "text on the brand tint"
  },
  {
    "theme": "light",
    "fg": "color-text",
    "bg": "color-brand-subtle",
    "min": 4.5,
    "ratio": 12.07,
    "what": "text on the brand tint"
  },
  {
    "theme": "light",
    "fg": "color-text",
    "bg": "color-brand-subtle-hover",
    "min": 4.5,
    "ratio": 11.15,
    "what": "text on the brand tint"
  },
  {
    "theme": "light",
    "fg": "color-text-strong",
    "bg": "color-brand-subtle",
    "min": 4.5,
    "ratio": 15.5,
    "what": "text on the brand tint"
  },
  {
    "theme": "light",
    "fg": "color-text-strong",
    "bg": "color-brand-subtle-hover",
    "min": 4.5,
    "ratio": 14.31,
    "what": "text on the brand tint"
  },
  {
    "theme": "light",
    "fg": "color-text-on-brand",
    "bg": "color-brand",
    "min": 4.5,
    "ratio": 5.32,
    "what": "label on a solid button"
  },
  {
    "theme": "light",
    "fg": "color-text-on-brand",
    "bg": "color-brand-hover",
    "min": 4.5,
    "ratio": 6.08,
    "what": "label on a solid button"
  },
  {
    "theme": "light",
    "fg": "color-text-on-brand",
    "bg": "color-brand-active",
    "min": 4.5,
    "ratio": 6.86,
    "what": "label on a solid button"
  },
  {
    "theme": "light",
    "fg": "color-text-on-brand",
    "bg": "color-danger-solid",
    "min": 4.5,
    "ratio": 5.36,
    "what": "label on a solid button"
  },
  {
    "theme": "light",
    "fg": "color-text-on-brand",
    "bg": "color-danger-solid-hover",
    "min": 4.5,
    "ratio": 6.34,
    "what": "label on a solid button"
  },
  {
    "theme": "light",
    "fg": "color-text-on-warning",
    "bg": "color-warning-solid",
    "min": 4.5,
    "ratio": 7.04,
    "what": "label on solid warning"
  },
  {
    "theme": "light",
    "fg": "color-text-on-inverse",
    "bg": "color-surface-inverse",
    "min": 4.5,
    "ratio": 15.45,
    "what": "text on the inverse surface"
  },
  {
    "theme": "light",
    "fg": "color-text-on-inverse-muted",
    "bg": "color-surface-inverse",
    "min": 4.5,
    "ratio": 9.77,
    "what": "text on the inverse surface"
  },
  {
    "theme": "light",
    "fg": "color-brand-text-on-inverse",
    "bg": "color-surface-inverse",
    "min": 4.5,
    "ratio": 9.83,
    "what": "text on the inverse surface"
  },
  {
    "theme": "light",
    "fg": "color-text-inverse",
    "bg": "color-bg-inverse",
    "min": 4.5,
    "ratio": 16.6,
    "what": "text on the inverse band"
  },
  {
    "theme": "light",
    "fg": "color-text-inverse-muted",
    "bg": "color-bg-inverse",
    "min": 4.5,
    "ratio": 9.77,
    "what": "text on the inverse band"
  },
  {
    "theme": "light",
    "fg": "color-brand-text-inverse",
    "bg": "color-bg-inverse",
    "min": 4.5,
    "ratio": 9.83,
    "what": "text on the inverse band"
  },
  {
    "theme": "light",
    "fg": "color-avatar-1-text",
    "bg": "color-avatar-1",
    "min": 4.5,
    "ratio": 8.05,
    "what": "avatar initials"
  },
  {
    "theme": "light",
    "fg": "color-avatar-2-text",
    "bg": "color-avatar-2",
    "min": 4.5,
    "ratio": 7.84,
    "what": "avatar initials"
  },
  {
    "theme": "light",
    "fg": "color-avatar-3-text",
    "bg": "color-avatar-3",
    "min": 4.5,
    "ratio": 8.19,
    "what": "avatar initials"
  },
  {
    "theme": "light",
    "fg": "color-avatar-4-text",
    "bg": "color-avatar-4",
    "min": 4.5,
    "ratio": 8.3,
    "what": "avatar initials"
  },
  {
    "theme": "light",
    "fg": "color-avatar-5-text",
    "bg": "color-avatar-5",
    "min": 4.5,
    "ratio": 7.98,
    "what": "avatar initials"
  },
  {
    "theme": "light",
    "fg": "color-border-control",
    "bg": "color-bg",
    "min": 3,
    "ratio": 3.53,
    "what": "edge of a checkbox or radio, and of a field on hover"
  },
  {
    "theme": "light",
    "fg": "color-border-control",
    "bg": "color-surface",
    "min": 3,
    "ratio": 3.53,
    "what": "edge of a checkbox or radio, and of a field on hover"
  },
  {
    "theme": "light",
    "fg": "color-border-control",
    "bg": "color-surface-raised",
    "min": 3,
    "ratio": 3.53,
    "what": "edge of a checkbox or radio, and of a field on hover"
  },
  {
    "theme": "light",
    "fg": "color-border-control",
    "bg": "color-surface-overlay",
    "min": 3,
    "ratio": 3.53,
    "what": "edge of a checkbox or radio, and of a field on hover"
  },
  {
    "theme": "light",
    "fg": "color-border-control",
    "bg": "color-bg-subtle",
    "min": 3,
    "ratio": 3.28,
    "what": "edge of a checkbox or radio, and of a field on hover"
  },
  {
    "theme": "light",
    "fg": "color-border-control",
    "bg": "color-bg-muted",
    "min": 3,
    "ratio": 3.03,
    "what": "edge of a checkbox or radio, and of a field on hover"
  },
  {
    "theme": "light",
    "fg": "color-focus-ring",
    "bg": "color-bg",
    "min": 3,
    "ratio": 3.54,
    "what": "focus ring, and edge of a focused field"
  },
  {
    "theme": "light",
    "fg": "color-focus-ring",
    "bg": "color-surface",
    "min": 3,
    "ratio": 3.54,
    "what": "focus ring, and edge of a focused field"
  },
  {
    "theme": "light",
    "fg": "color-focus-ring",
    "bg": "color-surface-raised",
    "min": 3,
    "ratio": 3.54,
    "what": "focus ring, and edge of a focused field"
  },
  {
    "theme": "light",
    "fg": "color-focus-ring",
    "bg": "color-surface-overlay",
    "min": 3,
    "ratio": 3.54,
    "what": "focus ring, and edge of a focused field"
  },
  {
    "theme": "light",
    "fg": "color-focus-ring",
    "bg": "color-bg-subtle",
    "min": 3,
    "ratio": 3.29,
    "what": "focus ring, and edge of a focused field"
  },
  {
    "theme": "light",
    "fg": "color-focus-ring",
    "bg": "color-bg-muted",
    "min": 3,
    "ratio": 3.04,
    "what": "focus ring, and edge of a focused field"
  },
  {
    "theme": "light",
    "fg": "color-focus-ring-on-inverse",
    "bg": "color-surface-inverse",
    "min": 3,
    "ratio": 7.11,
    "what": "focus ring on the inverse surface"
  },
  {
    "theme": "light",
    "fg": "color-focus-ring-on-band",
    "bg": "color-bg-inverse",
    "min": 3,
    "ratio": 7.11,
    "what": "focus ring on the inverse band"
  },
  {
    "theme": "light",
    "fg": "color-text-inverse",
    "bg": "color-pattern-line-on-inverse",
    "min": 4.5,
    "ratio": 8.16,
    "what": "text on the inverse band, at the glow's peak on a grid crossing"
  },
  {
    "theme": "light",
    "fg": "color-text-inverse-muted",
    "bg": "color-pattern-line-on-inverse",
    "min": 4.5,
    "ratio": 4.81,
    "what": "text on the inverse band, at the glow's peak on a grid crossing"
  },
  {
    "theme": "light",
    "fg": "color-brand-text-inverse",
    "bg": "color-pattern-line-on-inverse",
    "min": 4.5,
    "ratio": 4.83,
    "what": "text on the inverse band, at the glow's peak on a grid crossing"
  },
  {
    "theme": "light",
    "fg": "color-focus-ring-on-band",
    "bg": "color-pattern-line-on-inverse",
    "min": 3,
    "ratio": 3.5,
    "what": "focus ring on the inverse band, at the glow's peak on a grid crossing"
  },
  {
    "theme": "light",
    "fg": "color-text-inverse",
    "bg": "color-pattern-dot-on-inverse",
    "min": 4.5,
    "ratio": 8.56,
    "what": "text on the inverse band, at the glow's peak on a dot"
  },
  {
    "theme": "light",
    "fg": "color-text-inverse-muted",
    "bg": "color-pattern-dot-on-inverse",
    "min": 4.5,
    "ratio": 5.04,
    "what": "text on the inverse band, at the glow's peak on a dot"
  },
  {
    "theme": "light",
    "fg": "color-brand-text-inverse",
    "bg": "color-pattern-dot-on-inverse",
    "min": 4.5,
    "ratio": 5.07,
    "what": "text on the inverse band, at the glow's peak on a dot"
  },
  {
    "theme": "light",
    "fg": "color-focus-ring-on-band",
    "bg": "color-pattern-dot-on-inverse",
    "min": 3,
    "ratio": 3.66,
    "what": "focus ring on the inverse band, at the glow's peak on a dot"
  },
  {
    "theme": "light",
    "fg": "color-selection",
    "bg": "color-bg",
    "min": 3,
    "ratio": 3.54,
    "what": "selection outline on the canvas"
  },
  {
    "theme": "light",
    "fg": "color-selection",
    "bg": "color-surface",
    "min": 3,
    "ratio": 3.54,
    "what": "selection outline on the canvas"
  },
  {
    "theme": "light",
    "fg": "color-selection",
    "bg": "color-surface-raised",
    "min": 3,
    "ratio": 3.54,
    "what": "selection outline on the canvas"
  },
  {
    "theme": "light",
    "fg": "color-selection",
    "bg": "color-surface-overlay",
    "min": 3,
    "ratio": 3.54,
    "what": "selection outline on the canvas"
  },
  {
    "theme": "light",
    "fg": "color-selection",
    "bg": "color-bg-subtle",
    "min": 3,
    "ratio": 3.29,
    "what": "selection outline on the canvas"
  },
  {
    "theme": "light",
    "fg": "color-selection",
    "bg": "color-bg-muted",
    "min": 3,
    "ratio": 3.04,
    "what": "selection outline on the canvas"
  },
  {
    "theme": "light",
    "fg": "color-selection",
    "bg": "color-canvas",
    "min": 3,
    "ratio": 3.12,
    "what": "selection outline on the canvas"
  },
  {
    "theme": "light",
    "fg": "color-selection-tag-text",
    "bg": "color-selection-tag",
    "min": 4.5,
    "ratio": 5.32,
    "what": "name tag of a selection on the canvas"
  },
  {
    "theme": "light",
    "fg": "color-switch-track",
    "bg": "color-bg",
    "min": 3,
    "ratio": 3.52,
    "what": "switch, off"
  },
  {
    "theme": "light",
    "fg": "color-switch-track",
    "bg": "color-surface",
    "min": 3,
    "ratio": 3.52,
    "what": "switch, off"
  },
  {
    "theme": "light",
    "fg": "color-switch-track",
    "bg": "color-surface-raised",
    "min": 3,
    "ratio": 3.52,
    "what": "switch, off"
  },
  {
    "theme": "light",
    "fg": "color-switch-track",
    "bg": "color-surface-overlay",
    "min": 3,
    "ratio": 3.52,
    "what": "switch, off"
  },
  {
    "theme": "light",
    "fg": "color-switch-track",
    "bg": "color-bg-subtle",
    "min": 3,
    "ratio": 3.28,
    "what": "switch, off"
  },
  {
    "theme": "light",
    "fg": "color-switch-track",
    "bg": "color-bg-muted",
    "min": 3,
    "ratio": 3.02,
    "what": "switch, off"
  },
  {
    "theme": "light",
    "fg": "color-switch-thumb",
    "bg": "color-switch-track",
    "min": 3,
    "ratio": 3.52,
    "what": "switch thumb on its track"
  },
  {
    "theme": "light",
    "fg": "color-switch-thumb",
    "bg": "color-brand",
    "min": 3,
    "ratio": 5.32,
    "what": "switch thumb on its track"
  },
  {
    "theme": "light",
    "fg": "color-brand",
    "bg": "color-bg",
    "min": 3,
    "ratio": 5.32,
    "what": "checked control, primary button"
  },
  {
    "theme": "light",
    "fg": "color-brand",
    "bg": "color-surface",
    "min": 3,
    "ratio": 5.32,
    "what": "checked control, primary button"
  },
  {
    "theme": "light",
    "fg": "color-danger",
    "bg": "color-surface",
    "min": 3,
    "ratio": 5.36,
    "what": "edge of an invalid field"
  },
  {
    "theme": "light",
    "fg": "color-scrollbar-thumb",
    "bg": "color-bg",
    "min": 3,
    "ratio": 3.53,
    "what": "scrollbar thumb"
  },
  {
    "theme": "light",
    "fg": "color-scrollbar-thumb",
    "bg": "color-surface",
    "min": 3,
    "ratio": 3.53,
    "what": "scrollbar thumb"
  },
  {
    "theme": "light",
    "fg": "color-scrollbar-thumb",
    "bg": "color-surface-raised",
    "min": 3,
    "ratio": 3.53,
    "what": "scrollbar thumb"
  },
  {
    "theme": "light",
    "fg": "color-scrollbar-thumb",
    "bg": "color-surface-overlay",
    "min": 3,
    "ratio": 3.53,
    "what": "scrollbar thumb"
  },
  {
    "theme": "light",
    "fg": "color-scrollbar-thumb",
    "bg": "color-bg-subtle",
    "min": 3,
    "ratio": 3.28,
    "what": "scrollbar thumb"
  },
  {
    "theme": "light",
    "fg": "color-scrollbar-thumb",
    "bg": "color-bg-muted",
    "min": 3,
    "ratio": 3.03,
    "what": "scrollbar thumb"
  },
  {
    "theme": "light",
    "fg": "color-scrollbar-thumb-hover",
    "bg": "color-bg",
    "min": 3,
    "ratio": 4.94,
    "what": "scrollbar thumb"
  },
  {
    "theme": "light",
    "fg": "color-scrollbar-thumb-hover",
    "bg": "color-surface",
    "min": 3,
    "ratio": 4.94,
    "what": "scrollbar thumb"
  },
  {
    "theme": "light",
    "fg": "color-scrollbar-thumb-hover",
    "bg": "color-surface-raised",
    "min": 3,
    "ratio": 4.94,
    "what": "scrollbar thumb"
  },
  {
    "theme": "light",
    "fg": "color-scrollbar-thumb-hover",
    "bg": "color-surface-overlay",
    "min": 3,
    "ratio": 4.94,
    "what": "scrollbar thumb"
  },
  {
    "theme": "light",
    "fg": "color-scrollbar-thumb-hover",
    "bg": "color-bg-subtle",
    "min": 3,
    "ratio": 4.59,
    "what": "scrollbar thumb"
  },
  {
    "theme": "light",
    "fg": "color-scrollbar-thumb-hover",
    "bg": "color-bg-muted",
    "min": 3,
    "ratio": 4.24,
    "what": "scrollbar thumb"
  },
  {
    "theme": "light",
    "fg": "color-brand-mark",
    "bg": "color-bg",
    "min": 3,
    "ratio": 5.58,
    "what": "sun mark"
  },
  {
    "theme": "light",
    "fg": "color-brand-mark",
    "bg": "color-surface",
    "min": 3,
    "ratio": 5.58,
    "what": "sun mark"
  },
  {
    "theme": "light",
    "fg": "color-brand-mark",
    "bg": "color-surface-raised",
    "min": 3,
    "ratio": 5.58,
    "what": "sun mark"
  },
  {
    "theme": "light",
    "fg": "color-brand-mark",
    "bg": "color-surface-overlay",
    "min": 3,
    "ratio": 5.58,
    "what": "sun mark"
  },
  {
    "theme": "light",
    "fg": "color-brand-mark",
    "bg": "color-bg-subtle",
    "min": 3,
    "ratio": 5.19,
    "what": "sun mark"
  },
  {
    "theme": "light",
    "fg": "color-brand-mark",
    "bg": "color-bg-muted",
    "min": 3,
    "ratio": 4.79,
    "what": "sun mark"
  },
  {
    "theme": "light",
    "fg": "color-brand-mark-inverse",
    "bg": "color-bg-inverse",
    "min": 3,
    "ratio": 5.82,
    "what": "sun mark on the inverse band"
  },
  {
    "theme": "light",
    "fg": "color-chart-1",
    "bg": "color-surface",
    "min": 3,
    "ratio": 5.32,
    "what": "chart series"
  },
  {
    "theme": "light",
    "fg": "color-chart-2",
    "bg": "color-surface",
    "min": 3,
    "ratio": 3.78,
    "what": "chart series"
  },
  {
    "theme": "light",
    "fg": "color-chart-3",
    "bg": "color-surface",
    "min": 3,
    "ratio": 3.21,
    "what": "chart series"
  },
  {
    "theme": "light",
    "fg": "color-chart-4",
    "bg": "color-surface",
    "min": 3,
    "ratio": 5.78,
    "what": "chart series"
  },
  {
    "theme": "light",
    "fg": "color-chart-5",
    "bg": "color-surface",
    "min": 3,
    "ratio": 3.95,
    "what": "chart series"
  },
  {
    "theme": "light",
    "fg": "color-map-plot",
    "bg": "color-map-casing",
    "min": 3,
    "ratio": 10.04,
    "what": "map line, casing"
  },
  {
    "theme": "light",
    "fg": "color-map-plot",
    "bg": "imagery-trees",
    "min": 3,
    "ratio": 5.76,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-plot",
    "bg": "imagery-soil",
    "min": 3,
    "ratio": 3.69,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-plot",
    "bg": "imagery-sand",
    "min": 3,
    "ratio": 8.54,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-plot",
    "bg": "color-map-ground",
    "min": 3,
    "ratio": 14.65,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-obstacle",
    "bg": "color-map-casing",
    "min": 3,
    "ratio": 12.31,
    "what": "map line, casing"
  },
  {
    "theme": "light",
    "fg": "color-map-obstacle",
    "bg": "imagery-trees",
    "min": 3,
    "ratio": 7.06,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-obstacle",
    "bg": "imagery-soil",
    "min": 3,
    "ratio": 3.69,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-obstacle",
    "bg": "imagery-sand",
    "min": 3,
    "ratio": 8.54,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-obstacle",
    "bg": "color-map-ground",
    "min": 3,
    "ratio": 14.65,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-unmarked",
    "bg": "color-map-casing",
    "min": 3,
    "ratio": 16.6,
    "what": "map line, casing"
  },
  {
    "theme": "light",
    "fg": "color-map-unmarked",
    "bg": "imagery-trees",
    "min": 3,
    "ratio": 9.52,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-unmarked",
    "bg": "imagery-soil",
    "min": 3,
    "ratio": 4.5,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-unmarked",
    "bg": "imagery-sand",
    "min": 3,
    "ratio": 8.54,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-unmarked",
    "bg": "color-map-ground",
    "min": 3,
    "ratio": 14.65,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-left-out",
    "bg": "color-map-casing",
    "min": 3,
    "ratio": 7.09,
    "what": "map line, casing"
  },
  {
    "theme": "light",
    "fg": "color-map-left-out",
    "bg": "imagery-trees",
    "min": 3,
    "ratio": 4.06,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-left-out",
    "bg": "imagery-soil",
    "min": 3,
    "ratio": 3.69,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-left-out",
    "bg": "imagery-sand",
    "min": 3,
    "ratio": 8.54,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-left-out",
    "bg": "color-map-ground",
    "min": 3,
    "ratio": 14.65,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-selection",
    "bg": "color-map-casing",
    "min": 3,
    "ratio": 12.35,
    "what": "map line, casing"
  },
  {
    "theme": "light",
    "fg": "color-map-selection",
    "bg": "imagery-trees",
    "min": 3,
    "ratio": 7.08,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-selection",
    "bg": "imagery-soil",
    "min": 3,
    "ratio": 3.69,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-selection",
    "bg": "imagery-sand",
    "min": 3,
    "ratio": 8.54,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-selection",
    "bg": "color-map-ground",
    "min": 3,
    "ratio": 14.65,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-defect",
    "bg": "color-map-casing",
    "min": 3,
    "ratio": 9.45,
    "what": "map line, casing"
  },
  {
    "theme": "light",
    "fg": "color-map-defect",
    "bg": "imagery-trees",
    "min": 3,
    "ratio": 5.42,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-defect",
    "bg": "imagery-soil",
    "min": 3,
    "ratio": 3.69,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-defect",
    "bg": "imagery-sand",
    "min": 3,
    "ratio": 8.54,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-defect",
    "bg": "color-map-ground",
    "min": 3,
    "ratio": 14.65,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-removed",
    "bg": "color-map-casing",
    "min": 3,
    "ratio": 9.45,
    "what": "map line, casing"
  },
  {
    "theme": "light",
    "fg": "color-map-removed",
    "bg": "imagery-trees",
    "min": 3,
    "ratio": 5.42,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-removed",
    "bg": "imagery-soil",
    "min": 3,
    "ratio": 3.69,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-removed",
    "bg": "imagery-sand",
    "min": 3,
    "ratio": 8.54,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-removed",
    "bg": "color-map-ground",
    "min": 3,
    "ratio": 14.65,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-previous",
    "bg": "color-map-casing",
    "min": 3,
    "ratio": 9.77,
    "what": "map line, casing"
  },
  {
    "theme": "light",
    "fg": "color-map-previous",
    "bg": "imagery-trees",
    "min": 3,
    "ratio": 5.6,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-previous",
    "bg": "imagery-soil",
    "min": 3,
    "ratio": 3.69,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-previous",
    "bg": "imagery-sand",
    "min": 3,
    "ratio": 8.54,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-previous",
    "bg": "color-map-ground",
    "min": 3,
    "ratio": 14.65,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-link",
    "bg": "color-map-casing",
    "min": 3,
    "ratio": 16.6,
    "what": "map line, casing"
  },
  {
    "theme": "light",
    "fg": "color-map-link",
    "bg": "imagery-trees",
    "min": 3,
    "ratio": 9.52,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-link",
    "bg": "imagery-soil",
    "min": 3,
    "ratio": 4.5,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-link",
    "bg": "imagery-sand",
    "min": 3,
    "ratio": 8.54,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-link",
    "bg": "color-map-ground",
    "min": 3,
    "ratio": 14.65,
    "what": "map line"
  },
  {
    "theme": "light",
    "fg": "color-map-label",
    "bg": "color-map-casing",
    "min": 4.5,
    "ratio": 16.6,
    "what": "map label"
  },
  {
    "theme": "light",
    "fg": "color-map-casing",
    "bg": "color-map-selection",
    "min": 4.5,
    "ratio": 12.35,
    "what": "map name tag"
  },
  {
    "theme": "light",
    "fg": "color-map-overview-plain",
    "bg": "color-map-ground",
    "min": 3,
    "ratio": 4.36,
    "what": "map overview on the plain ground"
  },
  {
    "theme": "light",
    "fg": "color-map-label",
    "bg": "color-map-marker",
    "min": 3,
    "ratio": 12.93,
    "what": "map marker glyph"
  },
  {
    "theme": "light",
    "fg": "color-map-label",
    "bg": "color-map-marker-danger",
    "min": 3,
    "ratio": 5.36,
    "what": "map marker glyph"
  },
  {
    "theme": "light",
    "fg": "color-map-label",
    "bg": "color-map-marker-success",
    "min": 3,
    "ratio": 4.69,
    "what": "map marker glyph"
  },
  {
    "theme": "light",
    "fg": "color-map-marker-glyph-on-warning",
    "bg": "color-map-marker-warning",
    "min": 3,
    "ratio": 7.04,
    "what": "map marker glyph"
  },
  {
    "theme": "light",
    "fg": "color-map-label",
    "bg": "imagery-trees",
    "min": 3,
    "ratio": 9.52,
    "what": "map marker edge"
  },
  {
    "theme": "light",
    "fg": "color-map-label",
    "bg": "imagery-soil",
    "min": 3,
    "ratio": 4.5,
    "what": "map marker edge"
  },
  {
    "theme": "light",
    "fg": "color-map-label",
    "bg": "imagery-sand",
    "min": 3,
    "ratio": 8.54,
    "what": "map marker edge"
  },
  {
    "theme": "light",
    "fg": "color-map-label",
    "bg": "color-map-ground",
    "min": 3,
    "ratio": 14.65,
    "what": "map marker edge"
  },
  {
    "theme": "dark",
    "fg": "color-text",
    "bg": "color-bg",
    "min": 4.5,
    "ratio": 17.49,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-text",
    "bg": "color-surface",
    "min": 4.5,
    "ratio": 16.26,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-text",
    "bg": "color-surface-raised",
    "min": 4.5,
    "ratio": 14.35,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-text",
    "bg": "color-surface-overlay",
    "min": 4.5,
    "ratio": 13.44,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-text",
    "bg": "color-bg-subtle",
    "min": 4.5,
    "ratio": 16.9,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-text",
    "bg": "color-bg-muted",
    "min": 4.5,
    "ratio": 13.44,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-text-strong",
    "bg": "color-bg",
    "min": 4.5,
    "ratio": 18.79,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-text-strong",
    "bg": "color-surface",
    "min": 4.5,
    "ratio": 17.48,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-text-strong",
    "bg": "color-surface-raised",
    "min": 4.5,
    "ratio": 15.41,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-text-strong",
    "bg": "color-surface-overlay",
    "min": 4.5,
    "ratio": 14.44,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-text-strong",
    "bg": "color-bg-subtle",
    "min": 4.5,
    "ratio": 18.16,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-text-strong",
    "bg": "color-bg-muted",
    "min": 4.5,
    "ratio": 14.44,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-text-muted",
    "bg": "color-bg",
    "min": 4.5,
    "ratio": 8.03,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-text-muted",
    "bg": "color-surface",
    "min": 4.5,
    "ratio": 7.46,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-text-muted",
    "bg": "color-surface-raised",
    "min": 4.5,
    "ratio": 6.58,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-text-muted",
    "bg": "color-surface-overlay",
    "min": 4.5,
    "ratio": 6.17,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-text-muted",
    "bg": "color-bg-subtle",
    "min": 4.5,
    "ratio": 7.76,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-text-muted",
    "bg": "color-bg-muted",
    "min": 4.5,
    "ratio": 6.17,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-brand-text",
    "bg": "color-bg",
    "min": 4.5,
    "ratio": 11.13,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-brand-text",
    "bg": "color-surface",
    "min": 4.5,
    "ratio": 10.35,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-brand-text",
    "bg": "color-surface-raised",
    "min": 4.5,
    "ratio": 9.13,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-brand-text",
    "bg": "color-surface-overlay",
    "min": 4.5,
    "ratio": 8.55,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-brand-text",
    "bg": "color-bg-subtle",
    "min": 4.5,
    "ratio": 10.75,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-brand-text",
    "bg": "color-bg-muted",
    "min": 4.5,
    "ratio": 8.55,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-danger",
    "bg": "color-bg",
    "min": 4.5,
    "ratio": 7.63,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-danger",
    "bg": "color-surface",
    "min": 4.5,
    "ratio": 7.09,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-danger",
    "bg": "color-surface-raised",
    "min": 4.5,
    "ratio": 6.26,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-danger",
    "bg": "color-surface-overlay",
    "min": 4.5,
    "ratio": 5.86,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-danger",
    "bg": "color-bg-subtle",
    "min": 4.5,
    "ratio": 7.37,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-danger",
    "bg": "color-bg-muted",
    "min": 4.5,
    "ratio": 5.86,
    "what": "text"
  },
  {
    "theme": "dark",
    "fg": "color-success",
    "bg": "color-bg",
    "min": 4.5,
    "ratio": 8.28,
    "what": "status text on the page or a surface"
  },
  {
    "theme": "dark",
    "fg": "color-success",
    "bg": "color-surface",
    "min": 4.5,
    "ratio": 7.7,
    "what": "status text on the page or a surface"
  },
  {
    "theme": "dark",
    "fg": "color-success",
    "bg": "color-surface-raised",
    "min": 4.5,
    "ratio": 6.79,
    "what": "status text on the page or a surface"
  },
  {
    "theme": "dark",
    "fg": "color-success",
    "bg": "color-surface-overlay",
    "min": 4.5,
    "ratio": 6.36,
    "what": "status text on the page or a surface"
  },
  {
    "theme": "dark",
    "fg": "color-warning",
    "bg": "color-bg",
    "min": 4.5,
    "ratio": 7.89,
    "what": "status text on the page or a surface"
  },
  {
    "theme": "dark",
    "fg": "color-warning",
    "bg": "color-surface",
    "min": 4.5,
    "ratio": 7.33,
    "what": "status text on the page or a surface"
  },
  {
    "theme": "dark",
    "fg": "color-warning",
    "bg": "color-surface-raised",
    "min": 4.5,
    "ratio": 6.47,
    "what": "status text on the page or a surface"
  },
  {
    "theme": "dark",
    "fg": "color-warning",
    "bg": "color-surface-overlay",
    "min": 4.5,
    "ratio": 6.06,
    "what": "status text on the page or a surface"
  },
  {
    "theme": "dark",
    "fg": "color-success-text",
    "bg": "color-bg",
    "min": 4.5,
    "ratio": 14.14,
    "what": "status text on any ground"
  },
  {
    "theme": "dark",
    "fg": "color-success-text",
    "bg": "color-surface",
    "min": 4.5,
    "ratio": 13.15,
    "what": "status text on any ground"
  },
  {
    "theme": "dark",
    "fg": "color-success-text",
    "bg": "color-surface-raised",
    "min": 4.5,
    "ratio": 11.6,
    "what": "status text on any ground"
  },
  {
    "theme": "dark",
    "fg": "color-success-text",
    "bg": "color-surface-overlay",
    "min": 4.5,
    "ratio": 10.87,
    "what": "status text on any ground"
  },
  {
    "theme": "dark",
    "fg": "color-success-text",
    "bg": "color-bg-subtle",
    "min": 4.5,
    "ratio": 13.67,
    "what": "status text on any ground"
  },
  {
    "theme": "dark",
    "fg": "color-success-text",
    "bg": "color-bg-muted",
    "min": 4.5,
    "ratio": 10.87,
    "what": "status text on any ground"
  },
  {
    "theme": "dark",
    "fg": "color-warning-text",
    "bg": "color-bg",
    "min": 4.5,
    "ratio": 13.82,
    "what": "status text on any ground"
  },
  {
    "theme": "dark",
    "fg": "color-warning-text",
    "bg": "color-surface",
    "min": 4.5,
    "ratio": 12.86,
    "what": "status text on any ground"
  },
  {
    "theme": "dark",
    "fg": "color-warning-text",
    "bg": "color-surface-raised",
    "min": 4.5,
    "ratio": 11.34,
    "what": "status text on any ground"
  },
  {
    "theme": "dark",
    "fg": "color-warning-text",
    "bg": "color-surface-overlay",
    "min": 4.5,
    "ratio": 10.62,
    "what": "status text on any ground"
  },
  {
    "theme": "dark",
    "fg": "color-warning-text",
    "bg": "color-bg-subtle",
    "min": 4.5,
    "ratio": 13.36,
    "what": "status text on any ground"
  },
  {
    "theme": "dark",
    "fg": "color-warning-text",
    "bg": "color-bg-muted",
    "min": 4.5,
    "ratio": 10.62,
    "what": "status text on any ground"
  },
  {
    "theme": "dark",
    "fg": "color-danger-text",
    "bg": "color-bg",
    "min": 4.5,
    "ratio": 13.65,
    "what": "status text on any ground"
  },
  {
    "theme": "dark",
    "fg": "color-danger-text",
    "bg": "color-surface",
    "min": 4.5,
    "ratio": 12.69,
    "what": "status text on any ground"
  },
  {
    "theme": "dark",
    "fg": "color-danger-text",
    "bg": "color-surface-raised",
    "min": 4.5,
    "ratio": 11.2,
    "what": "status text on any ground"
  },
  {
    "theme": "dark",
    "fg": "color-danger-text",
    "bg": "color-surface-overlay",
    "min": 4.5,
    "ratio": 10.49,
    "what": "status text on any ground"
  },
  {
    "theme": "dark",
    "fg": "color-danger-text",
    "bg": "color-bg-subtle",
    "min": 4.5,
    "ratio": 13.19,
    "what": "status text on any ground"
  },
  {
    "theme": "dark",
    "fg": "color-danger-text",
    "bg": "color-bg-muted",
    "min": 4.5,
    "ratio": 10.49,
    "what": "status text on any ground"
  },
  {
    "theme": "dark",
    "fg": "color-success-text",
    "bg": "color-success-subtle",
    "min": 4.5,
    "ratio": 10.56,
    "what": "text on the success tint"
  },
  {
    "theme": "dark",
    "fg": "color-text",
    "bg": "color-success-subtle",
    "min": 4.5,
    "ratio": 13.06,
    "what": "text on the success tint"
  },
  {
    "theme": "dark",
    "fg": "color-text-strong",
    "bg": "color-success-subtle",
    "min": 4.5,
    "ratio": 14.03,
    "what": "text on the success tint"
  },
  {
    "theme": "dark",
    "fg": "color-warning-text",
    "bg": "color-warning-subtle",
    "min": 4.5,
    "ratio": 10.41,
    "what": "text on the warning tint"
  },
  {
    "theme": "dark",
    "fg": "color-text",
    "bg": "color-warning-subtle",
    "min": 4.5,
    "ratio": 13.17,
    "what": "text on the warning tint"
  },
  {
    "theme": "dark",
    "fg": "color-text-strong",
    "bg": "color-warning-subtle",
    "min": 4.5,
    "ratio": 14.15,
    "what": "text on the warning tint"
  },
  {
    "theme": "dark",
    "fg": "color-danger-text",
    "bg": "color-danger-subtle",
    "min": 4.5,
    "ratio": 10.44,
    "what": "text on the danger tint"
  },
  {
    "theme": "dark",
    "fg": "color-text",
    "bg": "color-danger-subtle",
    "min": 4.5,
    "ratio": 13.38,
    "what": "text on the danger tint"
  },
  {
    "theme": "dark",
    "fg": "color-text-strong",
    "bg": "color-danger-subtle",
    "min": 4.5,
    "ratio": 14.38,
    "what": "text on the danger tint"
  },
  {
    "theme": "dark",
    "fg": "color-danger",
    "bg": "color-danger-subtle",
    "min": 4.5,
    "ratio": 5.84,
    "what": "secondary danger button, hovered"
  },
  {
    "theme": "dark",
    "fg": "color-brand-text",
    "bg": "color-brand-subtle",
    "min": 4.5,
    "ratio": 8.31,
    "what": "text on the brand tint"
  },
  {
    "theme": "dark",
    "fg": "color-brand-text",
    "bg": "color-brand-subtle-hover",
    "min": 4.5,
    "ratio": 7.31,
    "what": "text on the brand tint"
  },
  {
    "theme": "dark",
    "fg": "color-text",
    "bg": "color-brand-subtle",
    "min": 4.5,
    "ratio": 13.06,
    "what": "text on the brand tint"
  },
  {
    "theme": "dark",
    "fg": "color-text",
    "bg": "color-brand-subtle-hover",
    "min": 4.5,
    "ratio": 11.49,
    "what": "text on the brand tint"
  },
  {
    "theme": "dark",
    "fg": "color-text-strong",
    "bg": "color-brand-subtle",
    "min": 4.5,
    "ratio": 14.03,
    "what": "text on the brand tint"
  },
  {
    "theme": "dark",
    "fg": "color-text-strong",
    "bg": "color-brand-subtle-hover",
    "min": 4.5,
    "ratio": 12.34,
    "what": "text on the brand tint"
  },
  {
    "theme": "dark",
    "fg": "color-text-on-brand",
    "bg": "color-brand",
    "min": 4.5,
    "ratio": 5.32,
    "what": "label on a solid button"
  },
  {
    "theme": "dark",
    "fg": "color-text-on-brand",
    "bg": "color-brand-hover",
    "min": 4.5,
    "ratio": 4.54,
    "what": "label on a solid button"
  },
  {
    "theme": "dark",
    "fg": "color-text-on-brand",
    "bg": "color-brand-active",
    "min": 4.5,
    "ratio": 6.86,
    "what": "label on a solid button"
  },
  {
    "theme": "dark",
    "fg": "color-text-on-brand",
    "bg": "color-danger-solid",
    "min": 4.5,
    "ratio": 5.36,
    "what": "label on a solid button"
  },
  {
    "theme": "dark",
    "fg": "color-text-on-brand",
    "bg": "color-danger-solid-hover",
    "min": 4.5,
    "ratio": 7.31,
    "what": "label on a solid button"
  },
  {
    "theme": "dark",
    "fg": "color-text-on-warning",
    "bg": "color-warning-solid",
    "min": 4.5,
    "ratio": 7.04,
    "what": "label on solid warning"
  },
  {
    "theme": "dark",
    "fg": "color-text-on-inverse",
    "bg": "color-surface-inverse",
    "min": 4.5,
    "ratio": 14.1,
    "what": "text on the inverse surface"
  },
  {
    "theme": "dark",
    "fg": "color-text-on-inverse-muted",
    "bg": "color-surface-inverse",
    "min": 4.5,
    "ratio": 5.81,
    "what": "text on the inverse surface"
  },
  {
    "theme": "dark",
    "fg": "color-brand-text-on-inverse",
    "bg": "color-surface-inverse",
    "min": 4.5,
    "ratio": 5.82,
    "what": "text on the inverse surface"
  },
  {
    "theme": "dark",
    "fg": "color-text-inverse",
    "bg": "color-bg-inverse",
    "min": 4.5,
    "ratio": 15.91,
    "what": "text on the inverse band"
  },
  {
    "theme": "dark",
    "fg": "color-text-inverse-muted",
    "bg": "color-bg-inverse",
    "min": 4.5,
    "ratio": 9.37,
    "what": "text on the inverse band"
  },
  {
    "theme": "dark",
    "fg": "color-brand-text-inverse",
    "bg": "color-bg-inverse",
    "min": 4.5,
    "ratio": 9.42,
    "what": "text on the inverse band"
  },
  {
    "theme": "dark",
    "fg": "color-avatar-1-text",
    "bg": "color-avatar-1",
    "min": 4.5,
    "ratio": 8.53,
    "what": "avatar initials"
  },
  {
    "theme": "dark",
    "fg": "color-avatar-2-text",
    "bg": "color-avatar-2",
    "min": 4.5,
    "ratio": 8.63,
    "what": "avatar initials"
  },
  {
    "theme": "dark",
    "fg": "color-avatar-3-text",
    "bg": "color-avatar-3",
    "min": 4.5,
    "ratio": 8.56,
    "what": "avatar initials"
  },
  {
    "theme": "dark",
    "fg": "color-avatar-4-text",
    "bg": "color-avatar-4",
    "min": 4.5,
    "ratio": 9.15,
    "what": "avatar initials"
  },
  {
    "theme": "dark",
    "fg": "color-avatar-5-text",
    "bg": "color-avatar-5",
    "min": 4.5,
    "ratio": 9.74,
    "what": "avatar initials"
  },
  {
    "theme": "dark",
    "fg": "color-border-control",
    "bg": "color-bg",
    "min": 3,
    "ratio": 3.97,
    "what": "edge of a checkbox or radio, and of a field on hover"
  },
  {
    "theme": "dark",
    "fg": "color-border-control",
    "bg": "color-surface",
    "min": 3,
    "ratio": 3.7,
    "what": "edge of a checkbox or radio, and of a field on hover"
  },
  {
    "theme": "dark",
    "fg": "color-border-control",
    "bg": "color-surface-raised",
    "min": 3,
    "ratio": 3.26,
    "what": "edge of a checkbox or radio, and of a field on hover"
  },
  {
    "theme": "dark",
    "fg": "color-border-control",
    "bg": "color-surface-overlay",
    "min": 3,
    "ratio": 3.05,
    "what": "edge of a checkbox or radio, and of a field on hover"
  },
  {
    "theme": "dark",
    "fg": "color-border-control",
    "bg": "color-bg-subtle",
    "min": 3,
    "ratio": 3.84,
    "what": "edge of a checkbox or radio, and of a field on hover"
  },
  {
    "theme": "dark",
    "fg": "color-border-control",
    "bg": "color-bg-muted",
    "min": 3,
    "ratio": 3.05,
    "what": "edge of a checkbox or radio, and of a field on hover"
  },
  {
    "theme": "dark",
    "fg": "color-focus-ring",
    "bg": "color-bg",
    "min": 3,
    "ratio": 8.05,
    "what": "focus ring, and edge of a focused field"
  },
  {
    "theme": "dark",
    "fg": "color-focus-ring",
    "bg": "color-surface",
    "min": 3,
    "ratio": 7.49,
    "what": "focus ring, and edge of a focused field"
  },
  {
    "theme": "dark",
    "fg": "color-focus-ring",
    "bg": "color-surface-raised",
    "min": 3,
    "ratio": 6.6,
    "what": "focus ring, and edge of a focused field"
  },
  {
    "theme": "dark",
    "fg": "color-focus-ring",
    "bg": "color-surface-overlay",
    "min": 3,
    "ratio": 6.19,
    "what": "focus ring, and edge of a focused field"
  },
  {
    "theme": "dark",
    "fg": "color-focus-ring",
    "bg": "color-bg-subtle",
    "min": 3,
    "ratio": 7.78,
    "what": "focus ring, and edge of a focused field"
  },
  {
    "theme": "dark",
    "fg": "color-focus-ring",
    "bg": "color-bg-muted",
    "min": 3,
    "ratio": 6.19,
    "what": "focus ring, and edge of a focused field"
  },
  {
    "theme": "dark",
    "fg": "color-focus-ring-on-inverse",
    "bg": "color-surface-inverse",
    "min": 3,
    "ratio": 4.52,
    "what": "focus ring on the inverse surface"
  },
  {
    "theme": "dark",
    "fg": "color-focus-ring-on-band",
    "bg": "color-bg-inverse",
    "min": 3,
    "ratio": 6.82,
    "what": "focus ring on the inverse band"
  },
  {
    "theme": "dark",
    "fg": "color-text-inverse",
    "bg": "color-pattern-line-on-inverse",
    "min": 4.5,
    "ratio": 7.85,
    "what": "text on the inverse band, at the glow's peak on a grid crossing"
  },
  {
    "theme": "dark",
    "fg": "color-text-inverse-muted",
    "bg": "color-pattern-line-on-inverse",
    "min": 4.5,
    "ratio": 4.62,
    "what": "text on the inverse band, at the glow's peak on a grid crossing"
  },
  {
    "theme": "dark",
    "fg": "color-brand-text-inverse",
    "bg": "color-pattern-line-on-inverse",
    "min": 4.5,
    "ratio": 4.65,
    "what": "text on the inverse band, at the glow's peak on a grid crossing"
  },
  {
    "theme": "dark",
    "fg": "color-focus-ring-on-band",
    "bg": "color-pattern-line-on-inverse",
    "min": 3,
    "ratio": 3.36,
    "what": "focus ring on the inverse band, at the glow's peak on a grid crossing"
  },
  {
    "theme": "dark",
    "fg": "color-text-inverse",
    "bg": "color-pattern-dot-on-inverse",
    "min": 4.5,
    "ratio": 8.31,
    "what": "text on the inverse band, at the glow's peak on a dot"
  },
  {
    "theme": "dark",
    "fg": "color-text-inverse-muted",
    "bg": "color-pattern-dot-on-inverse",
    "min": 4.5,
    "ratio": 4.89,
    "what": "text on the inverse band, at the glow's peak on a dot"
  },
  {
    "theme": "dark",
    "fg": "color-brand-text-inverse",
    "bg": "color-pattern-dot-on-inverse",
    "min": 4.5,
    "ratio": 4.92,
    "what": "text on the inverse band, at the glow's peak on a dot"
  },
  {
    "theme": "dark",
    "fg": "color-focus-ring-on-band",
    "bg": "color-pattern-dot-on-inverse",
    "min": 3,
    "ratio": 3.56,
    "what": "focus ring on the inverse band, at the glow's peak on a dot"
  },
  {
    "theme": "dark",
    "fg": "color-selection",
    "bg": "color-bg",
    "min": 3,
    "ratio": 8.05,
    "what": "selection outline on the canvas"
  },
  {
    "theme": "dark",
    "fg": "color-selection",
    "bg": "color-surface",
    "min": 3,
    "ratio": 7.49,
    "what": "selection outline on the canvas"
  },
  {
    "theme": "dark",
    "fg": "color-selection",
    "bg": "color-surface-raised",
    "min": 3,
    "ratio": 6.6,
    "what": "selection outline on the canvas"
  },
  {
    "theme": "dark",
    "fg": "color-selection",
    "bg": "color-surface-overlay",
    "min": 3,
    "ratio": 6.19,
    "what": "selection outline on the canvas"
  },
  {
    "theme": "dark",
    "fg": "color-selection",
    "bg": "color-bg-subtle",
    "min": 3,
    "ratio": 7.78,
    "what": "selection outline on the canvas"
  },
  {
    "theme": "dark",
    "fg": "color-selection",
    "bg": "color-bg-muted",
    "min": 3,
    "ratio": 6.19,
    "what": "selection outline on the canvas"
  },
  {
    "theme": "dark",
    "fg": "color-selection",
    "bg": "color-canvas",
    "min": 3,
    "ratio": 8.28,
    "what": "selection outline on the canvas"
  },
  {
    "theme": "dark",
    "fg": "color-selection-tag-text",
    "bg": "color-selection-tag",
    "min": 4.5,
    "ratio": 8.05,
    "what": "name tag of a selection on the canvas"
  },
  {
    "theme": "dark",
    "fg": "color-switch-track",
    "bg": "color-bg",
    "min": 3,
    "ratio": 3.93,
    "what": "switch, off"
  },
  {
    "theme": "dark",
    "fg": "color-switch-track",
    "bg": "color-surface",
    "min": 3,
    "ratio": 3.66,
    "what": "switch, off"
  },
  {
    "theme": "dark",
    "fg": "color-switch-track",
    "bg": "color-surface-raised",
    "min": 3,
    "ratio": 3.22,
    "what": "switch, off"
  },
  {
    "theme": "dark",
    "fg": "color-switch-track",
    "bg": "color-surface-overlay",
    "min": 3,
    "ratio": 3.02,
    "what": "switch, off"
  },
  {
    "theme": "dark",
    "fg": "color-switch-track",
    "bg": "color-bg-subtle",
    "min": 3,
    "ratio": 3.8,
    "what": "switch, off"
  },
  {
    "theme": "dark",
    "fg": "color-switch-track",
    "bg": "color-bg-muted",
    "min": 3,
    "ratio": 3.02,
    "what": "switch, off"
  },
  {
    "theme": "dark",
    "fg": "color-switch-thumb",
    "bg": "color-switch-track",
    "min": 3,
    "ratio": 3.54,
    "what": "switch thumb on its track"
  },
  {
    "theme": "dark",
    "fg": "color-switch-thumb",
    "bg": "color-brand",
    "min": 3,
    "ratio": 3.95,
    "what": "switch thumb on its track"
  },
  {
    "theme": "dark",
    "fg": "color-brand",
    "bg": "color-bg",
    "min": 3,
    "ratio": 3.53,
    "what": "checked control, primary button"
  },
  {
    "theme": "dark",
    "fg": "color-brand",
    "bg": "color-surface",
    "min": 3,
    "ratio": 3.28,
    "what": "checked control, primary button"
  },
  {
    "theme": "dark",
    "fg": "color-danger",
    "bg": "color-surface",
    "min": 3,
    "ratio": 7.09,
    "what": "edge of an invalid field"
  },
  {
    "theme": "dark",
    "fg": "color-scrollbar-thumb",
    "bg": "color-bg",
    "min": 3,
    "ratio": 3.97,
    "what": "scrollbar thumb"
  },
  {
    "theme": "dark",
    "fg": "color-scrollbar-thumb",
    "bg": "color-surface",
    "min": 3,
    "ratio": 3.7,
    "what": "scrollbar thumb"
  },
  {
    "theme": "dark",
    "fg": "color-scrollbar-thumb",
    "bg": "color-surface-raised",
    "min": 3,
    "ratio": 3.26,
    "what": "scrollbar thumb"
  },
  {
    "theme": "dark",
    "fg": "color-scrollbar-thumb",
    "bg": "color-surface-overlay",
    "min": 3,
    "ratio": 3.05,
    "what": "scrollbar thumb"
  },
  {
    "theme": "dark",
    "fg": "color-scrollbar-thumb",
    "bg": "color-bg-subtle",
    "min": 3,
    "ratio": 3.84,
    "what": "scrollbar thumb"
  },
  {
    "theme": "dark",
    "fg": "color-scrollbar-thumb",
    "bg": "color-bg-muted",
    "min": 3,
    "ratio": 3.05,
    "what": "scrollbar thumb"
  },
  {
    "theme": "dark",
    "fg": "color-scrollbar-thumb-hover",
    "bg": "color-bg",
    "min": 3,
    "ratio": 5.61,
    "what": "scrollbar thumb"
  },
  {
    "theme": "dark",
    "fg": "color-scrollbar-thumb-hover",
    "bg": "color-surface",
    "min": 3,
    "ratio": 5.22,
    "what": "scrollbar thumb"
  },
  {
    "theme": "dark",
    "fg": "color-scrollbar-thumb-hover",
    "bg": "color-surface-raised",
    "min": 3,
    "ratio": 4.61,
    "what": "scrollbar thumb"
  },
  {
    "theme": "dark",
    "fg": "color-scrollbar-thumb-hover",
    "bg": "color-surface-overlay",
    "min": 3,
    "ratio": 4.31,
    "what": "scrollbar thumb"
  },
  {
    "theme": "dark",
    "fg": "color-scrollbar-thumb-hover",
    "bg": "color-bg-subtle",
    "min": 3,
    "ratio": 5.43,
    "what": "scrollbar thumb"
  },
  {
    "theme": "dark",
    "fg": "color-scrollbar-thumb-hover",
    "bg": "color-bg-muted",
    "min": 3,
    "ratio": 4.31,
    "what": "scrollbar thumb"
  },
  {
    "theme": "dark",
    "fg": "color-brand-mark",
    "bg": "color-bg",
    "min": 3,
    "ratio": 6.59,
    "what": "sun mark"
  },
  {
    "theme": "dark",
    "fg": "color-brand-mark",
    "bg": "color-surface",
    "min": 3,
    "ratio": 6.13,
    "what": "sun mark"
  },
  {
    "theme": "dark",
    "fg": "color-brand-mark",
    "bg": "color-surface-raised",
    "min": 3,
    "ratio": 5.4,
    "what": "sun mark"
  },
  {
    "theme": "dark",
    "fg": "color-brand-mark",
    "bg": "color-surface-overlay",
    "min": 3,
    "ratio": 5.06,
    "what": "sun mark"
  },
  {
    "theme": "dark",
    "fg": "color-brand-mark",
    "bg": "color-bg-subtle",
    "min": 3,
    "ratio": 6.37,
    "what": "sun mark"
  },
  {
    "theme": "dark",
    "fg": "color-brand-mark",
    "bg": "color-bg-muted",
    "min": 3,
    "ratio": 5.06,
    "what": "sun mark"
  },
  {
    "theme": "dark",
    "fg": "color-brand-mark-inverse",
    "bg": "color-bg-inverse",
    "min": 3,
    "ratio": 5.58,
    "what": "sun mark on the inverse band"
  },
  {
    "theme": "dark",
    "fg": "color-chart-1",
    "bg": "color-surface",
    "min": 3,
    "ratio": 7.49,
    "what": "chart series"
  },
  {
    "theme": "dark",
    "fg": "color-chart-2",
    "bg": "color-surface",
    "min": 3,
    "ratio": 7.35,
    "what": "chart series"
  },
  {
    "theme": "dark",
    "fg": "color-chart-3",
    "bg": "color-surface",
    "min": 3,
    "ratio": 8.56,
    "what": "chart series"
  },
  {
    "theme": "dark",
    "fg": "color-chart-4",
    "bg": "color-surface",
    "min": 3,
    "ratio": 6.29,
    "what": "chart series"
  },
  {
    "theme": "dark",
    "fg": "color-chart-5",
    "bg": "color-surface",
    "min": 3,
    "ratio": 5.22,
    "what": "chart series"
  },
  {
    "theme": "dark",
    "fg": "color-map-plot",
    "bg": "color-map-casing",
    "min": 3,
    "ratio": 10.04,
    "what": "map line, casing"
  },
  {
    "theme": "dark",
    "fg": "color-map-plot",
    "bg": "imagery-trees",
    "min": 3,
    "ratio": 5.76,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-plot",
    "bg": "imagery-soil",
    "min": 3,
    "ratio": 3.69,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-plot",
    "bg": "imagery-sand",
    "min": 3,
    "ratio": 8.54,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-plot",
    "bg": "color-map-ground",
    "min": 3,
    "ratio": 11.7,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-obstacle",
    "bg": "color-map-casing",
    "min": 3,
    "ratio": 12.31,
    "what": "map line, casing"
  },
  {
    "theme": "dark",
    "fg": "color-map-obstacle",
    "bg": "imagery-trees",
    "min": 3,
    "ratio": 7.06,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-obstacle",
    "bg": "imagery-soil",
    "min": 3,
    "ratio": 3.69,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-obstacle",
    "bg": "imagery-sand",
    "min": 3,
    "ratio": 8.54,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-obstacle",
    "bg": "color-map-ground",
    "min": 3,
    "ratio": 14.34,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-unmarked",
    "bg": "color-map-casing",
    "min": 3,
    "ratio": 16.6,
    "what": "map line, casing"
  },
  {
    "theme": "dark",
    "fg": "color-map-unmarked",
    "bg": "imagery-trees",
    "min": 3,
    "ratio": 9.52,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-unmarked",
    "bg": "imagery-soil",
    "min": 3,
    "ratio": 4.5,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-unmarked",
    "bg": "imagery-sand",
    "min": 3,
    "ratio": 8.54,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-unmarked",
    "bg": "color-map-ground",
    "min": 3,
    "ratio": 19.34,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-left-out",
    "bg": "color-map-casing",
    "min": 3,
    "ratio": 7.09,
    "what": "map line, casing"
  },
  {
    "theme": "dark",
    "fg": "color-map-left-out",
    "bg": "imagery-trees",
    "min": 3,
    "ratio": 4.06,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-left-out",
    "bg": "imagery-soil",
    "min": 3,
    "ratio": 3.69,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-left-out",
    "bg": "imagery-sand",
    "min": 3,
    "ratio": 8.54,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-left-out",
    "bg": "color-map-ground",
    "min": 3,
    "ratio": 8.26,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-selection",
    "bg": "color-map-casing",
    "min": 3,
    "ratio": 12.35,
    "what": "map line, casing"
  },
  {
    "theme": "dark",
    "fg": "color-map-selection",
    "bg": "imagery-trees",
    "min": 3,
    "ratio": 7.08,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-selection",
    "bg": "imagery-soil",
    "min": 3,
    "ratio": 3.69,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-selection",
    "bg": "imagery-sand",
    "min": 3,
    "ratio": 8.54,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-selection",
    "bg": "color-map-ground",
    "min": 3,
    "ratio": 14.4,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-defect",
    "bg": "color-map-casing",
    "min": 3,
    "ratio": 9.45,
    "what": "map line, casing"
  },
  {
    "theme": "dark",
    "fg": "color-map-defect",
    "bg": "imagery-trees",
    "min": 3,
    "ratio": 5.42,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-defect",
    "bg": "imagery-soil",
    "min": 3,
    "ratio": 3.69,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-defect",
    "bg": "imagery-sand",
    "min": 3,
    "ratio": 8.54,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-defect",
    "bg": "color-map-ground",
    "min": 3,
    "ratio": 11.01,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-removed",
    "bg": "color-map-casing",
    "min": 3,
    "ratio": 9.45,
    "what": "map line, casing"
  },
  {
    "theme": "dark",
    "fg": "color-map-removed",
    "bg": "imagery-trees",
    "min": 3,
    "ratio": 5.42,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-removed",
    "bg": "imagery-soil",
    "min": 3,
    "ratio": 3.69,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-removed",
    "bg": "imagery-sand",
    "min": 3,
    "ratio": 8.54,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-removed",
    "bg": "color-map-ground",
    "min": 3,
    "ratio": 11.01,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-previous",
    "bg": "color-map-casing",
    "min": 3,
    "ratio": 9.77,
    "what": "map line, casing"
  },
  {
    "theme": "dark",
    "fg": "color-map-previous",
    "bg": "imagery-trees",
    "min": 3,
    "ratio": 5.6,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-previous",
    "bg": "imagery-soil",
    "min": 3,
    "ratio": 3.69,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-previous",
    "bg": "imagery-sand",
    "min": 3,
    "ratio": 8.54,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-previous",
    "bg": "color-map-ground",
    "min": 3,
    "ratio": 11.39,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-link",
    "bg": "color-map-casing",
    "min": 3,
    "ratio": 16.6,
    "what": "map line, casing"
  },
  {
    "theme": "dark",
    "fg": "color-map-link",
    "bg": "imagery-trees",
    "min": 3,
    "ratio": 9.52,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-link",
    "bg": "imagery-soil",
    "min": 3,
    "ratio": 4.5,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-link",
    "bg": "imagery-sand",
    "min": 3,
    "ratio": 8.54,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-link",
    "bg": "color-map-ground",
    "min": 3,
    "ratio": 19.34,
    "what": "map line"
  },
  {
    "theme": "dark",
    "fg": "color-map-label",
    "bg": "color-map-casing",
    "min": 4.5,
    "ratio": 16.6,
    "what": "map label"
  },
  {
    "theme": "dark",
    "fg": "color-map-casing",
    "bg": "color-map-selection",
    "min": 4.5,
    "ratio": 12.35,
    "what": "map name tag"
  },
  {
    "theme": "dark",
    "fg": "color-map-overview-plain",
    "bg": "color-map-ground",
    "min": 3,
    "ratio": 8.26,
    "what": "map overview on the plain ground"
  },
  {
    "theme": "dark",
    "fg": "color-map-label",
    "bg": "color-map-marker",
    "min": 3,
    "ratio": 12.93,
    "what": "map marker glyph"
  },
  {
    "theme": "dark",
    "fg": "color-map-label",
    "bg": "color-map-marker-danger",
    "min": 3,
    "ratio": 5.36,
    "what": "map marker glyph"
  },
  {
    "theme": "dark",
    "fg": "color-map-label",
    "bg": "color-map-marker-success",
    "min": 3,
    "ratio": 4.69,
    "what": "map marker glyph"
  },
  {
    "theme": "dark",
    "fg": "color-map-marker-glyph-on-warning",
    "bg": "color-map-marker-warning",
    "min": 3,
    "ratio": 7.04,
    "what": "map marker glyph"
  },
  {
    "theme": "dark",
    "fg": "color-map-label",
    "bg": "imagery-trees",
    "min": 3,
    "ratio": 9.52,
    "what": "map marker edge"
  },
  {
    "theme": "dark",
    "fg": "color-map-label",
    "bg": "imagery-soil",
    "min": 3,
    "ratio": 4.5,
    "what": "map marker edge"
  },
  {
    "theme": "dark",
    "fg": "color-map-label",
    "bg": "imagery-sand",
    "min": 3,
    "ratio": 8.54,
    "what": "map marker edge"
  },
  {
    "theme": "dark",
    "fg": "color-map-label",
    "bg": "color-map-ground",
    "min": 3,
    "ratio": 19.34,
    "what": "map marker edge"
  }
] as const;

export type Theme = keyof typeof color;
export type ColorToken = keyof (typeof color)[Theme];
export type TextStyleName = keyof typeof textStyle;
