/**
 * Typography tokens — Inter family
 */

export const fontFamily = {
  sans: '"Inter", system-ui, sans-serif',
}

export const fontWeight = {
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
}

export const fontSize = {
  xs: '11px',
  sm: '12px',
  base: '13px',
  md: '14px',
  lg: '16px',
  xl: '18px',
  '2xl': '20px',
  '3xl': '22px',
  '4xl': '28px',
  '5xl': '52px',
  '6xl': '58px',
  '7xl': '66px',
  '8xl': '88px',
}

export const lineHeight = {
  none: '1',
  tight: '1.18',
  normal: 'normal',
}

export const letterSpacing = {
  tight: '-1.68px',
  snug: '-0.24px',
  normal: '0',
}

export const typography = {
  label: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.normal,
  },
  nav: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.normal,
  },
  body: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.normal,
  },
  bodyLarge: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.normal,
  },
  headingSm: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.normal,
  },
  headingMd: {
    fontSize: fontSize['4xl'],
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.normal,
  },
  headingLg: {
    fontSize: fontSize['5xl'],
    fontWeight: fontWeight.semibold,
    lineHeight: lineHeight.normal,
  },
  display: {
    fontSize: fontSize['8xl'],
    fontWeight: fontWeight.semibold,
    lineHeight: lineHeight.normal,
  },
}
