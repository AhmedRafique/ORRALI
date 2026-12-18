import { courses, stories } from '../src/content';
import { breakdownSentence } from '../src/anatomy';

console.log('=== AUDITING COURSES AND ITEMS ===');
let identicalCount = 0;
let totalItems = 0;

for (const c of courses) {
  console.log(`Course: ${c.code} (${c.name}) - ${c.lessons.length} lessons`);
  for (const l of c.lessons) {
    for (const item of l.items) {
      totalItems++;
      if (item.target.trim().toLowerCase() === item.en.trim().toLowerCase()) {
        console.log(`[IDENTICAL] [${c.code}] ${item.id}: target="${item.target}" en="${item.en}"`);
        identicalCount++;
      }
    }
  }
}

console.log(`Total items checked: ${totalItems}`);
console.log(`Identical target == en items: ${identicalCount}`);

console.log('=== AUDITING ANATOMY BREAKDOWN ===');
let untranslatedTokens = 0;
let totalTokens = 0;

for (const c of courses) {
  for (const l of c.lessons) {
    for (const item of l.items) {
      const tokens = breakdownSentence(item.target, c.code);
      for (const t of tokens) {
        totalTokens++;
        if (t.meaningEn.trim().toLowerCase() === t.cleanWord.trim().toLowerCase()) {
          untranslatedTokens++;
        }
      }
    }
  }
}

console.log(`Total tokens analyzed: ${totalTokens}`);
console.log(`Untranslated tokens: ${untranslatedTokens} of ${totalTokens} (${((untranslatedTokens / totalTokens) * 100).toFixed(1)}%)`);
