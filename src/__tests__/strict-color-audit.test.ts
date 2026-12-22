import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';

describe('Strict Global Color & Design System Audit (TDD)', () => {
  // Dynamically discover all user-facing UI files in the repository
  function discoverAllUiFiles(): string[] {
    const rootDir = path.resolve(__dirname, '../../');
    const uiFiles = new Set<string>();
    const excludedDirectories = new Set(['node_modules', '.git', 'android', 'ios', '.expo']);
    const isExcludedContext = (name: string) => name.endsWith('Context.tsx') || name.endsWith('Provider.tsx');

    const walk = (directory: string) => {
      for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        if (entry.isDirectory()) {
          if (!excludedDirectories.has(entry.name)) walk(path.join(directory, entry.name));
          continue;
        }
        if (!entry.name.endsWith('.tsx')) continue;
        const fullPath = path.join(directory, entry.name);
        const relPath = path.relative(rootDir, fullPath).replace(/[/\\]/g, '/');
        const lowerRelPath = relPath.toLowerCase();
        if (
          relPath === 'App.tsx'
          || (relPath.startsWith('src/')
            && !lowerRelPath.includes('__tests__')
            && !lowerRelPath.includes('generated')
            && !isExcludedContext(entry.name))
        ) {
          uiFiles.add(relPath);
        }
      }
    };

    walk(rootDir);
    return Array.from(uiFiles).sort();
  }

  const ALL_UI_FILES = discoverAllUiFiles();

  // Documented allowlist of intentional semantic exceptions with clear justification
  const ALLOWED_SEMANTIC_HEXES = new Set([
    // 1. Pure White on dark badges, buttons, cards, and text contrast
    '#FFFFFF',

    // 2. Intentional Semantic Success Tints (Dark & Light contrast pairs)
    '#152C21', '#F5FAF6', '#1D3B2D', '#E2F2E7', '#E0F0E4', '#EAF2EC', '#E8F3EB', '#F2FAF4',
    '#2A5941', '#C3E2CC', '#97D2A7', '#D2EAD8', '#EDF7F1', '#EEF7F2', '#BFE3CE', '#C6E4CC',
    '#2B5738', '#2A6337', '#3B7A4A', '#275231', '#2C5A37', '#1C3127', '#182B21', '#203B2A',
    '#1A2E22', '#EAF5EC', '#EAF7EE', '#EBF4ED', '#74A083',

    // 3. Intentional Semantic Error Tints (Dark & Light contrast pairs)
    '#33171B', '#F8EDEE', '#FAF2F3', '#3D1C20', '#FAD7D9', '#FCF0F1', '#FDEEEF', '#FDEEEE',
    '#F9ECEE', '#FBECEE', '#F5C5C8', '#882228', '#9C3A42', '#822D31', '#7E2C30', '#3B2022',
    '#351C24', '#2D1820',

    // 4. Intentional Semantic Warning / Streak / Gold Highlight Tints
    '#2B1E0C', '#FAF5ED', '#FCFAF5', '#F3EFE7', '#FCFAF6', '#FDF3E7', '#543C1B', '#E8D5B7',
    '#E2D9CB', '#ECC78B', '#684514', '#684F28', '#8A6A2E', '#C4A26C', '#886230', '#887455',
    '#7A5218', '#5A3D14', '#3D3121', '#D8CFBF', '#3D2F15', '#FCEDD3', '#FAF0DE',
    '#FAF4E8', '#F7F2E7', '#FAF8F4', '#FAF7F1', '#FFFDF9', '#EFE2CB', '#E6D7BD', '#EADBBF',
    '#E8DCC8', '#8A5D1E', '#8A692E', '#8A6D34', '#7D581A', '#775727', '#7C5521',
    '#8C6630', '#BA9255', '#BF9456',

    // 5. Intentional Dark-Mode Contrast Backgrounds & Elevated Surfaces
    '#261F3D', '#F0EBF7', '#BBA8D4', '#9A83B4', '#221B38', '#403653', '#3B2F57', '#2D2111',
    '#593E1A', '#EDE8F0', '#C8B7D9', '#1E1838', '#1E1736', '#130E26', '#3F2C68', '#3D315E',
    '#2D234A', '#2A1F45', '#231A3B', '#241B3D', '#0F0B1E', '#1D253A', '#1E2C4A', '#21183E',
    '#140E26', '#0D0A1B',

    // 6. Subtle Elevated Surface, Border & Tint Constants (Brand Signature Palette)
    '#FAF9FC', '#FAF9FB', '#F9F8FB', '#FAF8FB', '#F7F4FA', '#F7F3FB', '#F3EEF8', '#F0EBF4',
    '#F1ECF6', '#F4EDFA', '#FBF9FD', '#EAE5F0', '#EAE5EF', '#F5EFFC', '#EFECE6', '#ECE6F2',
    '#ECE7F2', '#E5DCEF', '#E6DEEF', '#E2D9E8', '#E2DCE8', '#E2D9EB', '#EAE5EE', '#E5DFEB',
    '#DFD1EF', '#E2D8EB', '#E8E1F0', '#E6DCF0', '#E4DBEC', '#E7DCF4', '#E8E3EE',
    '#F0EAF8', '#FAF5FD', '#FAF6FE', '#FAF7FF', '#F8F6FA', '#EBE5EF', '#D4CFDC',
    '#A49CAA', '#9B8CA9', '#4B3663', '#3A2C52', '#43345E', '#554C62', '#A592BD',
    '#BC85FF', '#F0883E', '#352458', '#EAF1FA', '#B8D3F2', '#1E5AA8',

    // 7. Fallback baseline tokens documented in ThemeContext / FrenchUnit1
    '#1B1536', '#E6E0EB', '#F8F6F1', '#211B32', '#827B8D', '#D4AF7C', '#1C1833', '#FAF8FC',
    '#638B70', '#B75D61',

    // 8. Approved design-token values referenced by theme palettes
    '#528A70', '#1A3B5C',
  ].map((h) => h.toUpperCase()));

  // Artwork palettes are isolated from UI semantic and design-token allowlists.
  const ALLOWED_ARTWORK_HEXES = new Set([
    '#111', '#FAD2B0', '#2D1E18', '#F7CDB0', '#422B1E', '#3A284C', '#FDE1CA',
    '#D4A24E', '#2D5B42', '#F2D3A0', '#4A423D', '#212028', '#A4292E', '#E8B98D', '#1E1712',
    '#BD5B38', '#F4CA64', '#E2B285', '#1B140F', '#1C4A42', '#E8C2A0', '#3A3845', '#1B2A4A',
    '#F5C8A5', '#4A2A1A', '#2C1E4A', '#E0A83B', '#EAC0A0', '#1E3B33', '#78C494', '#FCD7B8',
    '#5C3828', '#C44B68', '#F5B800', '#231815', '#2B6CB0', '#E2E8F0', '#D9A477', '#3A3A3C',
    '#30D158', '#EAD1BC', '#BDC3C7', '#5C4033', '#D2B48C', '#D4AA85', '#E0E0E0', '#2C3E50',
    '#E53E3E', '#33221A', '#F5F2F9',
  ].map((h) => h.toUpperCase()));

  // Documented allowed RGBA overlay patterns (translucent backdrops and glass overlays)
  const ALLOWED_RGBA_SUBSTRINGS = [
    'rgba(27, 21, 54,',
    'rgba(27,21,54,',
    'rgba(0, 0, 0,',
    'rgba(0,0,0,',
    'rgba(255, 255, 255,',
    'rgba(255,255,255,',
    'rgba(212, 175, 124,',
    'rgba(212,175,124,',
    'rgba(235, 94, 85,',
    'rgba(235,94,85,',
  ];

  it('verifies that the UI file inventory is exhaustive and discovers all user-facing screens and components', () => {
    assert.ok(ALL_UI_FILES.length >= 48, `Expected at least 48 UI files, found ${ALL_UI_FILES.length}`);
    assert.ok(ALL_UI_FILES.includes('App.tsx'));
    assert.ok(ALL_UI_FILES.includes('src/errorBoundary.tsx'));
    assert.ok(ALL_UI_FILES.includes('src/screens/HomeScreen.tsx'));
    assert.ok(ALL_UI_FILES.includes('src/screens/AlphabetModal.tsx'));
    assert.ok(ALL_UI_FILES.includes('src/screens/verticalSlice/FrenchUnit1VerticalSliceScreen.tsx'));
  });

  it('verifies all user-facing UI files consume ThemeContext and eliminate module-level static C constants', () => {
    const rootDir = path.resolve(__dirname, '../../');
    for (const relPath of ALL_UI_FILES) {
      const fullPath = path.join(rootDir, relPath);
      assert.ok(fs.existsSync(fullPath), `File must exist: ${relPath}`);
      const content = fs.readFileSync(fullPath, 'utf-8');

      // Must not define static LIGHT_THEME constant
      assert.ok(
        !content.includes('const C = LIGHT_THEME;'),
        `${relPath} must not contain "const C = LIGHT_THEME;"`,
      );

      // Must not contain top-level static C palette definition
      const hasTopLevelStaticC = /^(const\s+C\s*[:=]\s*\{[\s\S]*?midnight:\s*['"]#1B1536['"])/m.test(content);
      assert.ok(
        !hasTopLevelStaticC,
        `${relPath} must not contain top-level static C palette; use dynamic createStyles(palette)`,
      );

      // Unless it's an artwork-only component, it must consume ThemeContext / useTheme
      if (relPath !== 'src/personas/IllustratedCharacter.tsx') {
        const consumesTheme = content.includes('useTheme') || content.includes('ThemeContext');
        assert.ok(
          consumesTheme,
          `${relPath} must consume useTheme() for dynamic appearance support`,
        );
      }
    }
  });

  it('scans all user-facing UI files and ensures every hex color belongs strictly to the semantic allowlist', () => {
    const rootDir = path.resolve(__dirname, '../../');
    const HEX_REGEX = /#([0-9A-Fa-f]{3,8})\b/g;
    const violations: { file: string; line: number; hex: string; text: string }[] = [];

    for (const relPath of ALL_UI_FILES) {
      const fullPath = path.join(rootDir, relPath);
      const content = fs.readFileSync(fullPath, 'utf-8');
      const lines = content.split('\n');

      lines.forEach((line, idx) => {
        const trimmed = line.trim();
        // Ignore comments
        if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
          return;
        }

        let match: RegExpExecArray | null;
        while ((match = HEX_REGEX.exec(line)) !== null) {
          const hex = match[0].toUpperCase();
          const isArtworkFile = relPath === 'src/personas/IllustratedCharacter.tsx';
          const isAllowed = ALLOWED_SEMANTIC_HEXES.has(hex)
            || (isArtworkFile && ALLOWED_ARTWORK_HEXES.has(hex));
          if (!isAllowed) {
            violations.push({
              file: relPath,
              line: idx + 1,
              hex,
              text: trimmed,
            });
          }
        }
      });
    }

    const NL = String.fromCharCode(10);
    assert.equal(
      violations.length,
      0,
      'Found ' + violations.length + ' unintended hardcoded color(s):' + NL +
        violations.map((v) => '  ' + v.file + ':' + v.line + ' -> ' + v.hex + ' (' + v.text + ')').join(NL),
    );
  });

  it('scans all user-facing UI files and ensures no unapproved raw RGB/RGBA or named colors are used', () => {
    const rootDir = path.resolve(__dirname, '../../');
    const RGB_REGEX = /\brgba?\s*\([^)]+\)/g;
    const NAMED_COLOR_REGEX = /\b(color|backgroundColor|borderColor|shadowColor)\s*:\s*['"](red|green|blue|black|white|yellow|purple|orange|gray|grey|pink|cyan|magenta)['"]/gi;

    const violations: { file: string; line: number; color: string; kind: string }[] = [];

    for (const relPath of ALL_UI_FILES) {
      const fullPath = path.join(rootDir, relPath);
      const content = fs.readFileSync(fullPath, 'utf-8');
      const lines = content.split('\n');

      lines.forEach((line, idx) => {
        const trimmed = line.trim();
        if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
          return;
        }

        // Check RGBA
        let rgbaMatch: RegExpExecArray | null;
        while ((rgbaMatch = RGB_REGEX.exec(line)) !== null) {
          const matched = rgbaMatch[0];
          const isAllowed = ALLOWED_RGBA_SUBSTRINGS.some((sub) => matched.includes(sub));
          if (!isAllowed) {
            violations.push({
              file: relPath,
              line: idx + 1,
              color: matched,
              kind: 'Unapproved RGBA color',
            });
          }
        }

        // Check Named Colors
        let namedMatch: RegExpExecArray | null;
        while ((namedMatch = NAMED_COLOR_REGEX.exec(line)) !== null) {
          violations.push({
            file: relPath,
            line: idx + 1,
            color: namedMatch[0],
            kind: 'Unapproved Named color',
          });
        }
      });
    }

    const NL = String.fromCharCode(10);
    assert.equal(
      violations.length,
      0,
      'Found ' + violations.length + ' unapproved raw RGBA or named color violation(s):' + NL +
        violations.map((v) => '  ' + v.file + ':' + v.line + ' -> [' + v.kind + '] ' + v.color).join(NL),
    );
  });

  it('regression test: flags unapproved hex, unapproved rgba, and named colors when present in UI code', () => {
    const mockBadUiCode = `
      import React from 'react';
      import { View, Text, StyleSheet } from 'react-native';

      export function BadComponent() {
        return (
          <View style={{ backgroundColor: '#FF00EA' }}>
            <Text style={{ color: 'red', backgroundColor: 'rgba(255, 12, 99, 0.4)' }}>
              Unapproved color
            </Text>
          </View>
        );
      }
    `;

    // 1. Detects bad hex
    const badHexMatches = Array.from(mockBadUiCode.matchAll(/#([0-9A-Fa-f]{3,8})\b/g)).map((m) => m[0].toUpperCase());
    const unapprovedHexes = badHexMatches.filter((h) => !ALLOWED_SEMANTIC_HEXES.has(h));
    assert.equal(unapprovedHexes.length, 1);
    assert.equal(unapprovedHexes[0], '#FF00EA');

    // 2. Detects bad rgba
    const badRgbaMatches = Array.from(mockBadUiCode.matchAll(/\brgba?\s*\([^)]+\)/g)).map((m) => m[0]);
    const unapprovedRgba = badRgbaMatches.filter((r) => !ALLOWED_RGBA_SUBSTRINGS.some((sub) => r.includes(sub)));
    assert.equal(unapprovedRgba.length, 1);
    assert.ok(unapprovedRgba[0].includes('255, 12, 99'));

    // 3. Detects bad named color
    const namedColorMatches = Array.from(
      mockBadUiCode.matchAll(/\b(color|backgroundColor|borderColor|shadowColor)\s*:\s*['"](red|green|blue|black|white|yellow|purple|orange|gray|grey|pink|cyan|magenta)['"]/gi),
    ).map((m) => m[0]);
    assert.equal(namedColorMatches.length, 1);
    assert.ok(namedColorMatches[0].includes("'red'"));
  });

  it('regression test: detects an unapproved color in a newly added UI file on disk', () => {
    const tempFile = path.resolve(__dirname, '../../src/screens/TempUnapprovedUiScreen.tsx');
    try {
      fs.writeFileSync(
        tempFile,
        `
        import React from 'react';
        import { View, StyleSheet } from 'react-native';
        export default function TempUnapprovedUiScreen() {
          return <View style={s.box} />;
        }
        const s = StyleSheet.create({
          box: { backgroundColor: '#BADA55' },
        });
        `,
        'utf-8',
      );

      const discovered = discoverAllUiFiles();
      assert.ok(discovered.includes('src/screens/TempUnapprovedUiScreen.tsx'));

      const content = fs.readFileSync(tempFile, 'utf-8');
      const matches = Array.from(content.matchAll(/#([0-9A-Fa-f]{3,8})\b/g)).map((m) => m[0].toUpperCase());
      const badHexes = matches.filter((h) => !ALLOWED_SEMANTIC_HEXES.has(h));

      assert.equal(badHexes.length, 1);
      assert.equal(badHexes[0], '#BADA55');
    } finally {
      if (fs.existsSync(tempFile)) {
        fs.unlinkSync(tempFile);
      }
    }
  });

  it('regression test: recursively discovers newly added nested UI files', () => {
    const tempDir = path.resolve(__dirname, '../../src/screens/__temporary_nested_inventory_check__');
    const tempFile = path.join(tempDir, 'NestedUiScreen.tsx');
    try {
      fs.mkdirSync(tempDir, { recursive: true });
      fs.writeFileSync(tempFile, 'export function NestedUiScreen() { return null; }', 'utf-8');
      const discovered = discoverAllUiFiles();
      assert.ok(
        discovered.includes('src/screens/__temporary_nested_inventory_check__/NestedUiScreen.tsx'),
        'Nested UI files must be included in the recursive inventory',
      );
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });
});
