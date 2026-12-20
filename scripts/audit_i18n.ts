import fs from 'fs';
import path from 'path';

const SCREENS_DIR = path.join('src', 'screens');
const BASELINE_FILE = path.join('evidence', 'a2', 'r6', 'i18n-literal-baseline.json');

console.log('=== ORRALI JSX Literal i18n Audit (R6) ===');

if (!fs.existsSync(SCREENS_DIR)) {
  console.error(`Error: Directory ${SCREENS_DIR} does not exist.`);
  process.exit(1);
}

const files = fs.readdirSync(SCREENS_DIR).filter((f) => f.endsWith('.tsx'));
let totalLiterals = 0;
const perScreenCounts: Record<string, number> = {};

// Regex matching raw text between JSX tags: >Some Text<
const JSX_TEXT_REGEX = />\s*([A-Za-z0-9\u0600-\u06FF][^<>{}]*?)\s*</g;

for (const file of files) {
  const filePath = path.join(SCREENS_DIR, file);
  const content = fs.readFileSync(filePath, 'utf-8');
  let match;
  let count = 0;

  while ((match = JSX_TEXT_REGEX.exec(content)) !== null) {
    const text = match[1].trim();
    // Ignore pure symbols or numbers
    if (text.length > 1 && !/^[0-9+×÷–—›‹·•]+$/.test(text)) {
      count++;
    }
  }

  perScreenCounts[file] = count;
  totalLiterals += count;
  console.log(`  - ${file.padEnd(28)}: ${count} literals`);
}

console.log(`\nTotal JSX User-Visible String Literals: ${totalLiterals}`);

let baseline = totalLiterals;
if (fs.existsSync(BASELINE_FILE)) {
  try {
    const data = JSON.parse(fs.readFileSync(BASELINE_FILE, 'utf-8'));
    baseline = data.baselineCount ?? totalLiterals;
    console.log(`Previous Baseline Count: ${baseline}`);
  } catch (err) {
    console.warn('Could not parse baseline file, setting current count as baseline.');
  }
}

// Write / update baseline
fs.mkdirSync(path.dirname(BASELINE_FILE), { recursive: true });
fs.writeFileSync(
  BASELINE_FILE,
  JSON.stringify(
    {
      timestamp: new Date().toISOString(),
      baselineCount: baseline,
      currentCount: totalLiterals,
      perScreen: perScreenCounts,
    },
    null,
    2
  ),
  'utf-8'
);

if (totalLiterals > baseline) {
  console.error(`\n[FAIL] JSX text literal count increased from ${baseline} to ${totalLiterals}!`);
  process.exit(1);
}

console.log(`\n[PASS] Literal count (${totalLiterals}) is within baseline budget (<= ${baseline}).`);
process.exit(0);
