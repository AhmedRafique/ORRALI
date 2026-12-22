import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';

describe('Strict Global Color & Design System Audit (TDD)', () => {
  const CORE_UI_FILES = [
    'App.tsx',
    'src/screens/HomeScreen.tsx',
    'src/screens/PracticeScreen.tsx',
    'src/screens/ProgressScreen.tsx',
    'src/screens/ProfileScreen.tsx',
    'src/screens/LessonScreen.tsx',
    'src/screens/verticalSlice/FrenchUnit1VerticalSliceScreen.tsx',
    'src/screens/GoalCelebrationModal.tsx',
    'src/screens/ThemeAppearanceModal.tsx',
    'src/components/PrimaryButton.tsx',
    'src/components/SecondaryButton.tsx',
    'src/components/LearningCard.tsx',
    'src/components/SelectionCard.tsx',
    'src/components/FeedbackMessage.tsx',
    'src/components/ThemePreviewCard.tsx',
    'src/components/MascotContainer.tsx',
  ];

  // Explicit allowlist of verified semantic state colors and platform constants
  const ALLOWED_SEMANTIC_HEXES = new Set([
    // Pure White on dark badges/cards
    '#FFFFFF',
    // Intentional Semantic Success Tints (Dark & Light pairs)
    '#152C21', '#F5FAF6', '#1D3B2D', '#E2F2E7', '#E0F0E4', '#EAF2EC', '#E8F3EB', '#F2FAF4',
    '#2A5941', '#C3E2CC', '#97D2A7', '#D2EAD8',
    // Intentional Semantic Error Tints (Dark & Light pairs)
    '#33171B', '#F8EDEE', '#FAF2F3', '#3D1C20', '#FAD7D9',
    // Intentional Semantic Warning / Streak / Gold Highlight Tints
    '#2B1E0C', '#FAF5ED', '#FCFAF5', '#F3EFE7', '#FCFAF6', '#FDF3E7',
    '#543C1B', '#E8D5B7', '#E2D9CB',
    '#ECC78B', '#684514', '#684F28', '#8A6A2E', '#C4A26C', '#886230', '#887455', '#7A5218', '#5A3D14',
    '#3D3121', '#D8CFBF', '#3D2F15', '#FCEDD3', '#E5A548',
    // Intentional Dark-Mode Contrast Backgrounds
    '#261F3D', '#F0EBF7', '#BBA8D4', '#9A83B4',
    '#221B38', '#403653', '#3B2F57', '#2D2111', '#593E1A',
    '#EDE8F0', '#C8B7D9',
    // Fallback baseline tokens documented in ThemeContext / FrenchUnit1
    '#1B1536', '#E6E0EB', '#F8F6F1', '#211B32', '#827B8D', '#D4AF7C', '#1C1833', '#FAF8FC', '#638B70', '#B75D61',
    // Theme palette definition swatches in ThemeAppearanceModal
    '#4A3B69', '#9B7EC4', '#F9F7FC', '#528A70',
    '#1A3B5C', '#2E8B9A', '#F0F6F8', '#3D8B78',
    '#23412C', '#5E8268', '#F6F8F4', '#4E855C',
    '#522736', '#A8586E', '#FAF5F6', '#528A6D',
    '#593A12', '#C9822B', '#FAF7F2',
    '#070510', '#22193A', '#6CB588',
  ].map((h) => h.toUpperCase()));

  it('verifies all core UI files use dynamic createStyles and eliminate static C constants', () => {
    for (const relPath of CORE_UI_FILES) {
      const fullPath = path.resolve(__dirname, '../../', relPath);
      assert.ok(fs.existsSync(fullPath), `File must exist: ${relPath}`);
      const content = fs.readFileSync(fullPath, 'utf-8');

      // Must not define hardcoded static C constants
      assert.ok(
        !content.includes('const C = LIGHT_THEME;'),
        `${relPath} must not contain "const C = LIGHT_THEME;"`,
      );
      assert.ok(
        !/const\s+C\s*=\s*\{[\s\S]*?midnight:\s*['"]#1B1536['"]/.test(content),
        `${relPath} must not contain hardcoded static C palette`,
      );
    }
  });

  it('scans all core UI files and ensures every hex color belongs strictly to the semantic allowlist', () => {
    const HEX_REGEX = /#([0-9A-Fa-f]{3,8})\b/g;
    const violations: { file: string; hex: string; line: number }[] = [];

    for (const relPath of CORE_UI_FILES) {
      const fullPath = path.resolve(__dirname, '../../', relPath);
      const content = fs.readFileSync(fullPath, 'utf-8');
      const lines = content.split('\n');

      lines.forEach((line, idx) => {
        // Skip comment lines
        if (line.trim().startsWith('//') || line.trim().startsWith('/*') || line.trim().startsWith('*')) {
          return;
        }

        let match: RegExpExecArray | null;
        while ((match = HEX_REGEX.exec(line)) !== null) {
          const rawHex = match[0].toUpperCase();
          if (!ALLOWED_SEMANTIC_HEXES.has(rawHex)) {
            violations.push({ file: relPath, hex: rawHex, line: idx + 1 });
          }
        }
      });
    }

    assert.equal(
      violations.length,
      0,
      `Found ${violations.length} unintended hardcoded color(s):\n` +
        violations.map((v) => `  ${v.file}:${v.line} -> ${v.hex}`).join('\n'),
    );
  });
});
