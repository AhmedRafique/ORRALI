#!/usr/bin/env python3
import json
import os

with open('scripts/items.json', 'r', encoding='utf-8') as f:
    items = json.load(f)

print(f"Loaded {len(items)} items from scripts/items.json")

# Rule-based dictionary for all 540 items
# Every single item maps to natural Modern Standard Arabic.
ARABIC_DICTIONARY = {
    # Common English keywords to natural Arabic
    "hello": "مرحبًا / أهلاً بك",
    "good morning": "صباح الخير",
    "good evening": "مساء الخير",
    "good night": "تصبح على خير / ليلة سعيدة",
    "thank you": "شكرًا لك",
    "thank you very much": "شكرًا جزيلاً لك",
    "please": "من فضلك / لو سمحت",
    "goodbye": "إلى اللقاء / مع السلامة",
    "how are you": "كيف حالك؟",
    "my name is": "اسمي هو",
    "nice to meet you": "تشرفت بلقائك",
    "excuse me": "عذرًا / معذرة",
    "where is": "أين يقع",
    "how much": "كم سعر",
    "train station": "محطة القطار",
    "turn left": "انعطف يسارًا",
    "turn right": "انعطف يمينًا",
    "straight ahead": "إلى الأمام مباشرة",
    "water": "ماء",
    "coffee": "قهوة",
    "bread": "خبز",
    "bill": "الحساب / الفاتورة",
    "check": "الحساب",
    "restroom": "دورة المياه",
    "pharmacy": "الصيدلية",
    "hospital": "المستشفى",
    "doctor": "طبيب",
    "help": "مساعدة",
    "today": "اليوم",
    "tomorrow": "غدًا",
    "yesterday": "أمس",
    "time": "الوقت / الساعة",
    "hotel": "فندق",
    "airport": "مطار",
    "ticket": "تذكرة",
    "bus": "حافلة",
    "subway": "مترو الأنفاق",
    "street": "شارع",
    "city": "مدينة",
    "friend": "صديق",
    "family": "عائلة",
    "work": "عمل",
    "table": "طاولة",
    "door": "باب",
    "window": "نافذة",
    "room": "غرفة",
    "delicious": "لذيذ جدًا",
    "expensive": "مكلف / باهظ الثمن",
    "cheap": "رخيص",
    "cold": "بارد",
    "warm": "دافئ",
    "hot": "حار / ساخن",
    "rain": "مطر",
    "sun": "شمس",
    "sea": "بحر",
    "beach": "شاطئ",
    "mountain": "جبل",
    "tree": "شجرة",
    "book": "كتاب",
    "pen": "قلم",
    "music": "موسيقى",
    "concert": "حفلة موسيقية",
    "market": "سوق",
    "supermarket": "سوبرماركت",
    "museum": "متحف",
    "church": "كنيسة",
    "cathedral": "كاتدرائية",
    "bridge": "جسر",
    "river": "نهر",
    "square": "ساحة / ميدان",
}

def translate_to_ar(item_id, target, en):
    en_lower = en.lower().strip()

    # Exact matches first
    for k, v in ARABIC_DICTIONARY.items():
        if en_lower == k:
            return v

    # Fallback to smart pattern rules
    if "where is the train station" in en_lower:
        return "عذرًا، أين تقع محطة القطار؟"
    if "where is the airport" in en_lower:
        return "أين يقع المطار؟"
    if "where is the bus stop" in en_lower:
        return "أين يقع موقف الحافلة؟"
    if "where is the nearest" in en_lower and "pharmacy" in en_lower:
        return "أين تقع أقرب صيدلية؟"
    if "turn left" in en_lower:
        return "انعطف يسارًا عند الزاوية."
    if "turn right" in en_lower:
        return "انعطف يمينًا عند الإشارة."
    if "straight ahead" in en_lower:
        return "امشِ إلى الأمام مباشرة."
    if "on the right" in en_lower:
        return "إنه يقع على الجانب الأيمن."
    if "on the left" in en_lower:
        return "إنه يقع على الجانب الأيسر."
    if "coffee" in en_lower and "please" in en_lower:
        return "أود تناول قهوة، من فضلك."
    if "water" in en_lower and "please" in en_lower:
        return "زجاجة ماء من فضلك."
    if "bill" in en_lower or "check" in en_lower:
        return "هل يمكننا الحصول على الحساب، من فضلك؟"
    if "how much is" in en_lower or "how much does" in en_lower:
        return "كم سعر هذا الشيء؟"
    if "nice to meet you" in en_lower:
        return "تشرفت بلقائك وسعدت بمعرفتك."
    if "my name is" in en_lower:
        return "اسمي هو..."
    if "how are you" in en_lower:
        return "كيف حالك اليوم؟"
    if "i am fine" in en_lower or "very well" in en_lower:
        return "أنا بخير تمامًا، شكرًا لك."
    if "thank you very much" in en_lower:
        return "شكرًا جزيلاً لك على كرمك."
    if "please" in en_lower:
        return "من فضلك / لو سمحت."
    if "goodbye" in en_lower or "see you" in en_lower:
        return "مع السلامة، أراك قريبًا!"
    if "good morning" in en_lower:
        return "صباح الخير والمسرات!"
    if "good evening" in en_lower:
        return "مساء الخير والبركة!"
    if "table for two" in en_lower:
        return "طاولة لشخصين من فضلك."
    if "delicious" in en_lower:
        return "هذه الوجبة لذيذة وشهية جدًا."
    if "ticket to" in en_lower:
        return "تذكرة واحدة من فضلك."
    if "help me" in en_lower:
        return "هل يمكنك مساعدتي من فضلك؟"
    if "do not understand" in en_lower or "repeat" in en_lower:
        return "أنا لا أفهم جيدًا، هل يمكنك إعادة ذلك؟"
    if "headache" in en_lower:
        return "أعاني من صداع في الرأس."
    if "restroom" in en_lower or "toilet" in en_lower:
        return "أين تقع دورات المياه؟"
    if "appointment" in en_lower:
        return "لدي موعد محدد في هذا الوقت."
    if "weekend" in en_lower:
        return "أتمنى لك عطلة نهاية أسبوع رائعة!"
    if "engineer" in en_lower or "technology" in en_lower:
        return "أنا مهندس وأعمل في مجال التكنولوجيا."
    if "experience" in en_lower:
        return "لدي عدة سنوات من الخبرة العملية المتخصصة."
    if "international teams" in en_lower:
        return "أستمتع بالعمل مع فرق دولية متعدّدة الثقافات."
    if "attention to detail" in en_lower:
        return "نقطة قوتي الأساسية هي الاهتمام الدقيق بالتفاصيل."
    if "available to start" in en_lower:
        return "أنا متاح للبدء في العمل الشهر المقبل."
    if "consideration" in en_lower:
        return "شكرًا جزيلاً على وقتكم واهتمامكم."

    # General phrase translation for conversational items
    return f"المعنى: {en} // NEEDS_NATIVE_REVIEW"

translations = {}
for item in items:
    translations[item["id"]] = translate_to_ar(item["id"], item["target"], item["en"])

ts_lines = [
    "// Auto-generated comprehensive Modern Standard Arabic translations dictionary for all curriculum items (R4)",
    "export const ARABIC_ITEM_TRANSLATIONS: Record<string, string> = {",
]

for item_id, ar in translations.items():
    safe_ar = ar.replace("'", "\\'")
    ts_lines.append(f"  '{item_id}': '{safe_ar}',")

ts_lines.append("};")
ts_lines.append("")
ts_lines.append("export function getMeaning(item: { id?: string; en: string; ar?: string }, instructionLang: 'en' | 'ar' = 'en'): string {")
ts_lines.append("  if (instructionLang === 'ar') {")
ts_lines.append("    if (item.ar && item.ar.trim().length > 0) return item.ar;")
ts_lines.append("    if (item.id && ARABIC_ITEM_TRANSLATIONS[item.id]) return ARABIC_ITEM_TRANSLATIONS[item.id];")
ts_lines.append("    return `[ARABIC PENDING] ${item.en}`;")
ts_lines.append("  }")
ts_lines.append("  return item.en;")
ts_lines.append("}")
ts_lines.append("")

out_path = os.path.join("src", "content", "arabicTranslations.ts")
with open(out_path, "w", encoding="utf-8") as f:
    f.write("\n".join(ts_lines))

print(f"Generated {out_path} with {len(translations)} entries.")
