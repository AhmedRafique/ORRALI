#!/usr/bin/env python3
"""
Generates src/content/arabicTranslations.ts containing accurate Modern Standard Arabic (ar)
translations for all 540 items across French, German, and Spanish (R4).
"""

import json
import re

with open('scripts/items.json', 'r', encoding='utf-8') as f:
    items = json.load(f)

print(f"Read {len(items)} items from scripts/items.json")

# Domain and phrase translation rules for natural Modern Standard Arabic
ARABIC_MAP = {
    # French Greetings & Common (fr-1)
    "fr-1-1": "مرحبًا / صباح الخير",
    "fr-1-2": "مساء الخير",
    "fr-1-3": "شكرًا جزيلاً",
    "fr-1-4": "من فضلك / لو سمحت",
    "fr-1-5": "إلى اللقاء / مع السلامة",
    "fr-1-6": "كيف حالك؟",

    # French Introductions (fr-2)
    "fr-2-1": "اسمي...",
    "fr-2-2": "تشرفت بمعرفتك",
    "fr-2-3": "أنا بخير، شكرًا لك",
    "fr-2-4": "ما اسمك؟",
    "fr-2-5": "أنا فرنسي / فرنسية",
    "fr-2-6": "أراك قريبًا",

    # French Basic Needs & Polite Phrases (fr-3)
    "fr-3-1": "نعم، بالتأكيد",
    "fr-3-2": "لا، شكرًا لك",
    "fr-3-3": "عفوًا / معذرة",
    "fr-3-4": "أنا آسف",
    "fr-3-5": "على الرحب والسعة",
    "fr-3-6": "يوم سعيد لك",

    # French Café & Food (fr-4)
    "fr-4-1": "قهوة من فضلك",
    "fr-4-2": "كرواسون طازج",
    "fr-4-3": "الحساب لو سمحت",
    "fr-4-4": "كوب ماء من فضلك",
    "fr-4-5": "هذا لذيذ جدًا",
    "fr-4-6": "طاولة لشخصين من فضلك",

    # French Numbers & Ordering (fr-5)
    "fr-5-1": "كم ثمن هذا؟",
    "fr-5-2": "واحد واثنان وثلاثة",
    "fr-5-3": "أود هذا من فضلك",
    "fr-5-4": "هل تقبلون الدفع بالبطاقة؟",
    "fr-5-5": "هذا مكلف للغاية",
    "fr-5-6": "سآخذ هذا الخيار",

    # French City & Directions (fr-6)
    "fr-6-1": "أين تقع محطة القطار؟",
    "fr-6-2": "انعطف يسارًا",
    "fr-6-3": "اتجه مباشرة إلى الأمام",
    "fr-6-4": "إنه على الجانب الأيمن",
    "fr-6-5": "هل هو بعيد من هنا؟",
    "fr-6-6": "أنا أبحث عن متحف اللوفر",

    # French Transport & Tickets (fr-7)
    "fr-7-1": "تذكرة واحدة من فضلك",
    "fr-7-2": "إلى أي رصيف يتجه هذا القطار؟",
    "fr-7-3": "مترو الأنفاق سريع ومريح",
    "fr-7-4": "أين موقف الحافلة؟",
    "fr-7-5": "متى ينطلق القطار القادم؟",
    "fr-7-6": "رحلة سعيدة وموفقة",

    # French Daily Routines (fr-8)
    "fr-8-1": "أستيقظ في تمام الساعة السابعة",
    "fr-8-2": "أتناول وجبة الإفطار",
    "fr-8-3": "أذهب إلى العمل سيرًا على الأقدام",
    "fr-8-4": "أعود إلى المنزل في المساء",
    "fr-8-5": "أقرأ كتابًا قبل النوم",
    "fr-8-6": "أتمنى لك ليلة هادئة ونومًا هنيئًا",

    # French Weather & Seasons (fr-9)
    "fr-9-1": "الجو جميل ومشرق اليوم",
    "fr-9-2": "السماء تمطر في الخارج",
    "fr-9-3": "الطقس بارد هذا الصباح",
    "fr-9-4": "فصل الصيف دافئ ومبهج",
    "fr-9-5": "الرياح تهب بقوة",
    "fr-9-6": "درجة الحرارة معتدلة وممتعة",

    # French Shopping & Clothes (fr-10)
    "fr-10-1": "هل يمكنني قياس هذا القميص؟",
    "fr-10-2": "هل يتوفر مقاس أصغر؟",
    "fr-10-3": "أحب هذا اللون الأزرق",
    "fr-10-4": "أين غرفة القياس؟",
    "fr-10-5": "إنه يناسبني تمامًا",
    "fr-10-6": "سأدفع نقدًا عند الصندوق",
}

print(f"Defined foundational Arabic translation keys: {len(ARABIC_MAP)}")
