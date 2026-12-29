// GENERATED FILE — DO NOT EDIT MANUALLY.
// Source: Figma file "VPN Dashboard — Design System" (bmaIkylfvVZOvSIjeLE3Cj)
// Regenerate: npm run tokens:sync
// Check drift: npm run tokens:check
// This module is consumed by tailwind.config.js; it contains no raw Figma values except literal media-query breakpoints.

export const source = {
  "figmaFileName": "VPN Dashboard — Design System",
  "figmaFileKey": "bmaIkylfvVZOvSIjeLE3Cj",
  "exporter": "figma-plugin-api"
};

export const counts = {
  "collections": 3,
  "variables": 171,
  "cssCustomProperties": 167,
  "breakpointValues": 4,
  "colorVariables": 99,
  "dimensionVariables": 72,
  "textStyles": 22,
  "perCollection": {
    "Primitives — Color": 44,
    "Semantic — Color": 55,
    "Dimensions": 72
  }
};

export const breakpoints = {
  "layout/breakpoint/expanded-min": "840px",
  "layout/breakpoint/large-min": "1200px",
  "layout/breakpoint/medium-min": "600px",
  "layout/breakpoint/xlarge-min": "1600px"
};

export const ignoredCollections = [];

export const tailwindTheme = {
  "colors": {
    "ds": {
      "action": {
        "destructive": {
          "default": "var(--color-action-destructive-default)",
          "foreground": "var(--color-action-destructive-foreground)",
          "hover": "var(--color-action-destructive-hover)"
        },
        "primary": {
          "border": "var(--color-action-primary-border)",
          "default": "var(--color-action-primary-default)",
          "foreground": "var(--color-action-primary-foreground)",
          "hover": "var(--color-action-primary-hover)",
          "subtle": "var(--color-action-primary-subtle)",
          "surface": "var(--color-action-primary-surface)"
        }
      },
      "background": {
        "canvas": "var(--color-background-canvas)",
        "disabled": "var(--color-background-disabled)",
        "inverse": "var(--color-background-inverse)",
        "inverse-muted": "var(--color-background-inverse-muted)",
        "overlay": "var(--color-background-overlay)",
        "surface": "var(--color-background-surface)",
        "surface-muted": "var(--color-background-surface-muted)",
        "surface-strong": "var(--color-background-surface-strong)"
      },
      "border": {
        "default": "var(--color-border-default)",
        "inverse": "var(--color-border-inverse)",
        "strong": "var(--color-border-strong)",
        "subtle": "var(--color-border-subtle)"
      },
      "focus": {
        "ring": "var(--color-focus-ring)"
      },
      "status": {
        "danger": {
          "border": "var(--color-status-danger-border)",
          "foreground": "var(--color-status-danger-foreground)",
          "solid": "var(--color-status-danger-solid)",
          "subtle": "var(--color-status-danger-subtle)",
          "surface": "var(--color-status-danger-surface)"
        },
        "info": {
          "border": "var(--color-status-info-border)",
          "foreground": "var(--color-status-info-foreground)",
          "solid": "var(--color-status-info-solid)",
          "subtle": "var(--color-status-info-subtle)",
          "surface": "var(--color-status-info-surface)"
        },
        "neutral": {
          "border": "var(--color-status-neutral-border)",
          "foreground": "var(--color-status-neutral-foreground)",
          "solid": "var(--color-status-neutral-solid)",
          "subtle": "var(--color-status-neutral-subtle)",
          "surface": "var(--color-status-neutral-surface)"
        },
        "success": {
          "border": "var(--color-status-success-border)",
          "foreground": "var(--color-status-success-foreground)",
          "solid": "var(--color-status-success-solid)",
          "subtle": "var(--color-status-success-subtle)",
          "surface": "var(--color-status-success-surface)"
        },
        "warning": {
          "border": "var(--color-status-warning-border)",
          "foreground": "var(--color-status-warning-foreground)",
          "solid": "var(--color-status-warning-solid)",
          "subtle": "var(--color-status-warning-subtle)",
          "surface": "var(--color-status-warning-surface)"
        }
      },
      "text": {
        "disabled": "var(--color-text-disabled)",
        "inverse": "var(--color-text-inverse)",
        "inverse-muted": "var(--color-text-inverse-muted)",
        "link": "var(--color-text-link)",
        "muted": "var(--color-text-muted)",
        "primary": "var(--color-text-primary)",
        "secondary": "var(--color-text-secondary)",
        "subtle": "var(--color-text-subtle)"
      }
    }
  },
  "spacing": {
    "ds-grid-gutter-compact": "var(--layout-grid-gutter-compact)",
    "ds-grid-gutter-expanded": "var(--layout-grid-gutter-expanded)",
    "ds-grid-gutter-large": "var(--layout-grid-gutter-large)",
    "ds-grid-gutter-medium": "var(--layout-grid-gutter-medium)",
    "ds-grid-gutter-xlarge": "var(--layout-grid-gutter-xlarge)",
    "ds-grid-margin-compact": "var(--layout-grid-margin-compact)",
    "ds-grid-margin-expanded": "var(--layout-grid-margin-expanded)",
    "ds-grid-margin-large": "var(--layout-grid-margin-large)",
    "ds-grid-margin-medium": "var(--layout-grid-margin-medium)",
    "ds-grid-margin-xlarge": "var(--layout-grid-margin-xlarge)",
    "ds-0": "var(--space-0)",
    "ds-1": "var(--space-1)",
    "ds-10": "var(--space-10)",
    "ds-12": "var(--space-12)",
    "ds-14": "var(--space-14)",
    "ds-16": "var(--space-16)",
    "ds-2": "var(--space-2)",
    "ds-20": "var(--space-20)",
    "ds-24": "var(--space-24)",
    "ds-3": "var(--space-3)",
    "ds-4": "var(--space-4)",
    "ds-5": "var(--space-5)",
    "ds-6": "var(--space-6)",
    "ds-8": "var(--space-8)"
  },
  "borderRadius": {
    "ds-2": "var(--radius-2)",
    "ds-4": "var(--radius-4)",
    "ds-6": "var(--radius-6)",
    "ds-8": "var(--radius-8)",
    "ds-full": "var(--radius-full)",
    "ds-none": "var(--radius-none)"
  },
  "borderWidth": {
    "ds-0-5": "var(--border-width-0-5)",
    "ds-1": "var(--border-width-1)",
    "ds-1-5": "var(--border-width-1-5)",
    "ds-2": "var(--border-width-2)",
    "ds-2-5": "var(--border-width-2-5)",
    "ds-3": "var(--border-width-3)"
  },
  "height": {
    "ds-control-button-comfortable": "var(--size-control-button-comfortable)",
    "ds-control-button-compact": "var(--size-control-button-compact)",
    "ds-control-button-standard": "var(--size-control-button-standard)",
    "ds-control-icon-button-comfortable": "var(--size-control-icon-button-comfortable)",
    "ds-control-icon-button-compact": "var(--size-control-icon-button-compact)",
    "ds-control-icon-button-standard": "var(--size-control-icon-button-standard)",
    "ds-control-input-comfortable": "var(--size-control-input-comfortable)",
    "ds-control-input-compact": "var(--size-control-input-compact)",
    "ds-control-input-standard": "var(--size-control-input-standard)",
    "ds-control-target-pointer": "var(--size-control-target-pointer)",
    "ds-control-target-touch": "var(--size-control-target-touch)",
    "ds-icon-2xl": "var(--size-icon-2xl)",
    "ds-icon-lg": "var(--size-icon-lg)",
    "ds-icon-md": "var(--size-icon-md)",
    "ds-icon-sm": "var(--size-icon-sm)",
    "ds-icon-xl": "var(--size-icon-xl)",
    "ds-icon-xs": "var(--size-icon-xs)",
    "ds-layout-app-bar-standard": "var(--size-layout-app-bar-standard)",
    "ds-layout-header-shell-current": "var(--size-layout-header-shell-current)"
  },
  "minHeight": {
    "ds-control-button-comfortable": "var(--size-control-button-comfortable)",
    "ds-control-button-compact": "var(--size-control-button-compact)",
    "ds-control-button-standard": "var(--size-control-button-standard)",
    "ds-control-icon-button-comfortable": "var(--size-control-icon-button-comfortable)",
    "ds-control-icon-button-compact": "var(--size-control-icon-button-compact)",
    "ds-control-icon-button-standard": "var(--size-control-icon-button-standard)",
    "ds-control-input-comfortable": "var(--size-control-input-comfortable)",
    "ds-control-input-compact": "var(--size-control-input-compact)",
    "ds-control-input-standard": "var(--size-control-input-standard)",
    "ds-control-target-pointer": "var(--size-control-target-pointer)",
    "ds-control-target-touch": "var(--size-control-target-touch)"
  },
  "width": {
    "ds-container-content-max": "var(--size-container-content-max)",
    "ds-container-modal-lg": "var(--size-container-modal-lg)",
    "ds-container-modal-md": "var(--size-container-modal-md)",
    "ds-container-modal-sm": "var(--size-container-modal-sm)",
    "ds-container-modal-xl": "var(--size-container-modal-xl)",
    "ds-container-search-max": "var(--size-container-search-max)",
    "ds-container-search-min": "var(--size-container-search-min)",
    "ds-container-sidebar-expanded": "var(--size-container-sidebar-expanded)",
    "ds-icon-2xl": "var(--size-icon-2xl)",
    "ds-icon-lg": "var(--size-icon-lg)",
    "ds-icon-md": "var(--size-icon-md)",
    "ds-icon-sm": "var(--size-icon-sm)",
    "ds-icon-xl": "var(--size-icon-xl)",
    "ds-icon-xs": "var(--size-icon-xs)"
  },
  "maxWidth": {
    "ds-container-content-max": "var(--size-container-content-max)",
    "ds-container-modal-lg": "var(--size-container-modal-lg)",
    "ds-container-modal-md": "var(--size-container-modal-md)",
    "ds-container-modal-sm": "var(--size-container-modal-sm)",
    "ds-container-modal-xl": "var(--size-container-modal-xl)",
    "ds-container-search-max": "var(--size-container-search-max)",
    "ds-container-search-min": "var(--size-container-search-min)",
    "ds-container-sidebar-expanded": "var(--size-container-sidebar-expanded)"
  },
  "size": {
    "ds-icon-2xl": "var(--size-icon-2xl)",
    "ds-icon-lg": "var(--size-icon-lg)",
    "ds-icon-md": "var(--size-icon-md)",
    "ds-icon-sm": "var(--size-icon-sm)",
    "ds-icon-xl": "var(--size-icon-xl)",
    "ds-icon-xs": "var(--size-icon-xs)"
  },
  "gridTemplateColumns": {
    "ds-compact": "repeat(var(--layout-grid-columns-compact), minmax(0, 1fr))",
    "ds-expanded": "repeat(var(--layout-grid-columns-expanded), minmax(0, 1fr))",
    "ds-large": "repeat(var(--layout-grid-columns-large), minmax(0, 1fr))",
    "ds-medium": "repeat(var(--layout-grid-columns-medium), minmax(0, 1fr))",
    "ds-xlarge": "repeat(var(--layout-grid-columns-xlarge), minmax(0, 1fr))"
  },
  "screens": {
    "ds-expanded": "840px",
    "ds-large": "1200px",
    "ds-medium": "600px",
    "ds-xlarge": "1600px"
  },
  "fontFamily": {
    "ds-ui": "var(--font-family-ui)",
    "ds-english": "var(--font-family-english), sans-serif",
    "ds-myanmar": "var(--font-family-myanmar), sans-serif"
  },
  "fontSize": {
    "ds-english-body": [
      "var(--typography-english-body-font-size)",
      {
        "lineHeight": "var(--typography-english-body-line-height)",
        "letterSpacing": "var(--typography-english-body-letter-spacing)"
      }
    ],
    "ds-english-body-small": [
      "var(--typography-english-body-small-font-size)",
      {
        "lineHeight": "var(--typography-english-body-small-line-height)",
        "letterSpacing": "var(--typography-english-body-small-letter-spacing)"
      }
    ],
    "ds-english-button": [
      "var(--typography-english-button-font-size)",
      {
        "lineHeight": "var(--typography-english-button-line-height)",
        "letterSpacing": "var(--typography-english-button-letter-spacing)"
      }
    ],
    "ds-english-button-large": [
      "var(--typography-english-button-large-font-size)",
      {
        "lineHeight": "var(--typography-english-button-large-line-height)",
        "letterSpacing": "var(--typography-english-button-large-letter-spacing)"
      }
    ],
    "ds-english-caption": [
      "var(--typography-english-caption-font-size)",
      {
        "lineHeight": "var(--typography-english-caption-line-height)",
        "letterSpacing": "var(--typography-english-caption-letter-spacing)"
      }
    ],
    "ds-english-display": [
      "var(--typography-english-display-font-size)",
      {
        "lineHeight": "var(--typography-english-display-line-height)",
        "letterSpacing": "var(--typography-english-display-letter-spacing)"
      }
    ],
    "ds-english-heading": [
      "var(--typography-english-heading-font-size)",
      {
        "lineHeight": "var(--typography-english-heading-line-height)",
        "letterSpacing": "var(--typography-english-heading-letter-spacing)"
      }
    ],
    "ds-english-heading-large": [
      "var(--typography-english-heading-large-font-size)",
      {
        "lineHeight": "var(--typography-english-heading-large-line-height)",
        "letterSpacing": "var(--typography-english-heading-large-letter-spacing)"
      }
    ],
    "ds-english-heading-small": [
      "var(--typography-english-heading-small-font-size)",
      {
        "lineHeight": "var(--typography-english-heading-small-line-height)",
        "letterSpacing": "var(--typography-english-heading-small-letter-spacing)"
      }
    ],
    "ds-english-title": [
      "var(--typography-english-title-font-size)",
      {
        "lineHeight": "var(--typography-english-title-line-height)",
        "letterSpacing": "var(--typography-english-title-letter-spacing)"
      }
    ],
    "ds-english-title-small": [
      "var(--typography-english-title-small-font-size)",
      {
        "lineHeight": "var(--typography-english-title-small-line-height)",
        "letterSpacing": "var(--typography-english-title-small-letter-spacing)"
      }
    ],
    "ds-myanmar-body": [
      "var(--typography-myanmar-body-font-size)",
      {
        "lineHeight": "var(--typography-myanmar-body-line-height)",
        "letterSpacing": "var(--typography-myanmar-body-letter-spacing)"
      }
    ],
    "ds-myanmar-body-small": [
      "var(--typography-myanmar-body-small-font-size)",
      {
        "lineHeight": "var(--typography-myanmar-body-small-line-height)",
        "letterSpacing": "var(--typography-myanmar-body-small-letter-spacing)"
      }
    ],
    "ds-myanmar-button": [
      "var(--typography-myanmar-button-font-size)",
      {
        "lineHeight": "var(--typography-myanmar-button-line-height)",
        "letterSpacing": "var(--typography-myanmar-button-letter-spacing)"
      }
    ],
    "ds-myanmar-button-large": [
      "var(--typography-myanmar-button-large-font-size)",
      {
        "lineHeight": "var(--typography-myanmar-button-large-line-height)",
        "letterSpacing": "var(--typography-myanmar-button-large-letter-spacing)"
      }
    ],
    "ds-myanmar-caption": [
      "var(--typography-myanmar-caption-font-size)",
      {
        "lineHeight": "var(--typography-myanmar-caption-line-height)",
        "letterSpacing": "var(--typography-myanmar-caption-letter-spacing)"
      }
    ],
    "ds-myanmar-display": [
      "var(--typography-myanmar-display-font-size)",
      {
        "lineHeight": "var(--typography-myanmar-display-line-height)",
        "letterSpacing": "var(--typography-myanmar-display-letter-spacing)"
      }
    ],
    "ds-myanmar-heading": [
      "var(--typography-myanmar-heading-font-size)",
      {
        "lineHeight": "var(--typography-myanmar-heading-line-height)",
        "letterSpacing": "var(--typography-myanmar-heading-letter-spacing)"
      }
    ],
    "ds-myanmar-heading-large": [
      "var(--typography-myanmar-heading-large-font-size)",
      {
        "lineHeight": "var(--typography-myanmar-heading-large-line-height)",
        "letterSpacing": "var(--typography-myanmar-heading-large-letter-spacing)"
      }
    ],
    "ds-myanmar-heading-small": [
      "var(--typography-myanmar-heading-small-font-size)",
      {
        "lineHeight": "var(--typography-myanmar-heading-small-line-height)",
        "letterSpacing": "var(--typography-myanmar-heading-small-letter-spacing)"
      }
    ],
    "ds-myanmar-title": [
      "var(--typography-myanmar-title-font-size)",
      {
        "lineHeight": "var(--typography-myanmar-title-line-height)",
        "letterSpacing": "var(--typography-myanmar-title-letter-spacing)"
      }
    ],
    "ds-myanmar-title-small": [
      "var(--typography-myanmar-title-small-font-size)",
      {
        "lineHeight": "var(--typography-myanmar-title-small-line-height)",
        "letterSpacing": "var(--typography-myanmar-title-small-letter-spacing)"
      }
    ]
  },
  "fontWeight": {
    "ds-regular": "400",
    "ds-medium": "500",
    "ds-semibold": "600",
    "ds-bold": "700"
  }
};
