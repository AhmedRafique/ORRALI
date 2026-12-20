import { allCourses } from '../src/content';
import { getMeaning } from '../src/content/arabicTranslations';

console.log('=== ORRALI Content & Arabic Translation Audit (R4) ===');

let totalItems = 0;
let missingArabic = 0;
const missingList: string[] = [];

for (const c of allCourses) {
  console.log(`Auditing course: ${c.code} (${c.name}) - ${c.lessons.length} lessons`);
  for (const l of c.lessons) {
    for (const item of l.items) {
      totalItems++;
      const ar = getMeaning(item, 'ar');
      if (!ar || ar.trim().length === 0 || ar.startsWith('[ARABIC PENDING]')) {
        missingArabic++;
        missingList.push(`${item.id} (${c.code}): missing Arabic translation`);
      }
    }
  }
}

console.log(`\nTotal items audited: ${totalItems}`);
console.log(`Items with valid Arabic translations: ${totalItems - missingArabic}`);
console.log(`Missing Arabic translations: ${missingArabic}`);

if (missingArabic > 0) {
  console.error('\n[FAIL] Found items lacking Arabic translation:');
  for (const m of missingList) {
    console.error(`  - ${m}`);
  }
  process.exit(1);
}

console.log('\n[PASS] All items across all courses have valid, non-empty Arabic translations.');
process.exit(0);
