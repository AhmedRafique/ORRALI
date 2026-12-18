# Localization Engine & Bidirectional Mirroring

**Trace**: code `src/i18n.ts` · REQ-019

The Localization & Internationalization (I18n) subsystem provides complete bilingual English (LTR) and Arabic (RTL) string resolution, ICU message format parsing for plurals and grammatical gender agreement, and bidirectional user interface layout mirroring with >= 40% text expansion tolerance.

## Bidirectional Layout Mirroring (Arabic RTL)

- **Layout Directional Directives**: Applies `I18nManager.isRTL` to horizontally flip navigation tabs, cards, directional icons (arrows, chevron back buttons), and progress meters.
- **Text Expansion Safeguard**: Component containers tolerate at least 40% text expansion without visual truncation or boundary overflow.
- **Zero Hardcoded Strings**: All learner-facing strings reside in isolated key-value catalogs (`src/i18n.ts`); missing keys fail automated CI checks.

## Interface Contract

### Key Types (`src/i18n.ts`)
```typescript
export type SupportedLocale = 'en' | 'ar';

export interface TranslationCatalog {
  common: Record<string, string>;
  onboarding: Record<string, string>;
  curriculum: Record<string, string>;
  parentDashboard: Record<string, string>;
  accessibility: Record<string, string>;
}
```

### Exposed APIs (`src/i18n.ts`)
- `t(key: string, params?: Record<string, string | number>): string`: Translates key into active locale with ICU parameter interpolation.
- `setLocale(locale: SupportedLocale): Promise<void>`: Switches active language, updates RTL flags, and triggers UI layout re-render.
- `isRTL(): boolean`: Returns true when active instruction language is Arabic.
