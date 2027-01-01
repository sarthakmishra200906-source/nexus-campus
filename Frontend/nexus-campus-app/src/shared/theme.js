

export const themes = {
  light: {
    // Page
    pageBackground: 'bg-[#F7F5EF]',
    pageText: 'text-[#1F302E]',

    // Accessibility
    focusOutline: 'focus-visible:outline-[#D6A85F]',

    // Header and navigation
    header: 'border-b border-[#E4E9E4] bg-[#F7F5EF]/95',
    controlText: 'text-[#1F302E]',
    controlHover: 'hover:bg-[#EAF0EB] hover:text-[#115E59]',

    menuSurface: 'border-[#E4E9E4] bg-white',
    menuText: 'text-[#1F302E]',
    menuHeading: 'text-[#71817B]',
    menuHover: 'hover:bg-[#EAF0EB] hover:text-[#115E59] focus-visible:bg-[#EAF0EB]',
    mobileMenu: 'border-t border-[#E4E9E4] bg-[#F7F5EF]',

    // Surfaces
    pageSurface: 'border-[#E4E9E4] bg-white',
    cardSurface: 'border-[#E4E9E4] bg-white',
    featureSurface: 'border-[#E4E9E4] bg-white',
    aboutSurface: 'border-[#E4E9E4] bg-white',
    insetSurface: 'bg-[#EAF0EB]',

    // Borders and shadows
    border: 'border-[#E4E9E4]',
    panelShadow: 'shadow-[#1F302E]/10',
    featureShadow: 'shadow-[#1F302E]/5',

    // Typography
    textPrimary: 'text-[#1F302E]',
    textStrong: 'text-[#1F302E]',
    textBody: 'text-[#52635D]',
    textMuted: 'text-[#71817B]',
    textSubtle: 'text-[#89968F]',

    // Accent
    accent: 'text-[#115E59]',
    accentStrong: 'text-[#0D4B47]',
    accentHover: 'hover:text-[#0D4B47]',
    accentSurface: 'bg-[#EAF0EB] text-[#115E59]',
    bullet: 'bg-[#115E59]',
    positive: 'text-[#26734E]',
    marker: 'marker:text-[#115E59]',

    // Footer
    footer: 'bg-[#153D37] text-[#F7F5EF]',
    footerText: 'text-[#C5D5CC]',

    // Hero
    heroGradient: 'bg-gradient-to-br from-[#153D37] via-[#104F49] to-[#1F302E]',
    heroOverlay: 'bg-gradient-to-r from-[#102B28]/90 via-[#102B28]/55 to-[#102B28]/15',
    heroText: 'text-white',
    heroAccent: 'text-[#E7C98F]',
    heroBody: 'text-[#E9EFEA]',
    heroFade: 'from-[#F7F5EF] via-[#F7F5EF]/50',
    heroDecorationBorder: 'border-white/10',
    heroGlow: 'bg-[#D6A85F]/10',
    heroImageNote: 'border-white/20 bg-[#102B28]/50 text-white',
  },

  dark: {
    // Page
    pageBackground: 'bg-[#101C1A]',
    pageText: 'text-[#E9EFEA]',

    // Accessibility
    focusOutline: 'focus-visible:outline-[#D6A85F]',

    // Header and navigation
    header: 'border-b border-[#2A3B36] bg-[#101C1A]/95',
    controlText: 'text-[#E9EFEA]',
    controlHover: 'hover:bg-[#20332E] hover:text-[#E7C98F]',

    menuSurface: 'border-[#2A3B36] bg-[#172522]',
    menuText: 'text-[#E9EFEA]',
    menuHeading: 'text-[#A4B2AA]',
    menuHover: 'hover:bg-[#20332E] hover:text-[#E7C98F] focus-visible:bg-[#20332E]',
    mobileMenu: 'border-t border-[#2A3B36] bg-[#101C1A]',

    // Surfaces
    pageSurface: 'border-[#2A3B36] bg-[#172522]',
    cardSurface: 'border-[#2A3B36] bg-[#172522]',
    featureSurface: 'border-[#2A3B36] bg-[#172522]',
    aboutSurface: 'border-[#2A3B36] bg-[#172522]',
    insetSurface: 'bg-[#20332E]',

    // Borders and shadows
    border: 'border-[#2A3B36]',
    panelShadow: 'shadow-black/20',
    featureShadow: 'shadow-black/10',

    // Typography
    textPrimary: 'text-[#F5F6F1]',
    textStrong: 'text-[#E9EFEA]',
    textBody: 'text-[#C2CEC7]',
    textMuted: 'text-[#A4B2AA]',
    textSubtle: 'text-[#84968C]',

    // Accent
    accent: 'text-[#75B9A8]',
    accentStrong: 'text-[#A4D3C4]',
    accentHover: 'hover:text-[#D6A85F]',
    accentSurface: 'bg-[#2D5147] text-[#B9DCCE]',
    bullet: 'bg-[#75B9A8]',
    positive: 'text-[#75C49A]',
    marker: 'marker:text-[#75B9A8]',

    // Footer
    footer: 'bg-[#153D37] text-[#F7F5EF]',
    footerText: 'text-[#C5D5CC]',

    // Hero
    heroGradient: 'bg-gradient-to-br from-[#153D37] via-[#102B28] to-[#101C1A]',
    heroOverlay: 'bg-gradient-to-r from-[#101C1A]/95 via-[#101C1A]/65 to-[#101C1A]/20',
    heroText: 'text-white',
    heroAccent: 'text-[#D6A85F]',
    heroBody: 'text-[#D5E0D9]',
    heroFade: 'from-[#101C1A] via-[#101C1A]/50',
    heroDecorationBorder: 'border-white/10',
    heroGlow: 'bg-[#D6A85F]/10',
    heroImageNote: 'border-white/20 bg-[#101C1A]/60 text-white',
  },
}

export const workspaceStyles = {
  page: 'bg-background text-foreground',
  surface: 'border border-border bg-surface',
  subtleSurface: 'bg-soft',
  border: 'border-border',
  textBody: 'text-foreground/80',
  textMuted: 'text-muted',
  textAccent: 'text-primary',
  input: 'mt-2 w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20',
  primaryButton: 'bg-primary text-primary-foreground hover:opacity-90',
  secondaryButton: 'border border-border text-foreground hover:bg-soft',
}

export function getTheme(mode = 'dark', overrides = {}) {
  const baseTheme = mode === 'light' ? themes.light : themes.dark

  return {
    ...baseTheme,
    ...overrides,
  }
}
