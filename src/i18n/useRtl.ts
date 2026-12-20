import { useMemo } from 'react';
import { I18nManager, TextStyle, ViewStyle } from 'react-native';

export interface RtlLayout {
  isRtl: boolean;
  direction: 'rtl' | 'ltr';
  writingDirection: 'rtl' | 'ltr';
  textAlign: 'right' | 'left';
  flexDirection: 'row-reverse' | 'row';
  chevronForward: '‹' | '›';
  chevronBack: '›' | '‹';
  rowStyle: ViewStyle;
  textStyle: TextStyle;
}

export function resolveRtlLayout(instructionLang: 'en' | 'ar' = 'en'): RtlLayout {
  const isRtl = instructionLang === 'ar';
  return {
    isRtl,
    direction: isRtl ? 'rtl' : 'ltr',
    writingDirection: isRtl ? 'rtl' : 'ltr',
    textAlign: isRtl ? 'right' : 'left',
    flexDirection: isRtl ? 'row-reverse' : 'row',
    chevronForward: isRtl ? '‹' : '›',
    chevronBack: isRtl ? '›' : '‹',
    rowStyle: { flexDirection: isRtl ? 'row-reverse' : 'row' },
    textStyle: {
      textAlign: isRtl ? 'right' : 'left',
      writingDirection: isRtl ? 'rtl' : 'ltr',
    },
  };
}

/**
 * Hook providing responsive RTL layout directions, text alignment, and mirrored glyphs
 * for seamless dynamic Arabic (RTL) vs English (LTR) rendering without mandatory native restart.
 */
export function useRtl(instructionLang: 'en' | 'ar' = 'en'): RtlLayout {
  return useMemo(() => resolveRtlLayout(instructionLang), [instructionLang]);
}
