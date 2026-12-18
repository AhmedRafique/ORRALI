# Lexicon & Tap-to-Inspect Anatomy Engine

**Trace**: code `src/anatomy.ts`, `src/anatomy/lexiconData.ts` · REQ-004, REQ-028

The Lexicon & Anatomy subsystem provides 100% tap-to-inspect translation and grammatical role coverage for every word token across French, German, and Spanish curriculum phrases. It resolves elisions, contractions, and grammatical genders completely offline in < 5ms.

## Tap-to-Inspect Lexical Anatomy Breakdown

```mermaid
sequenceDiagram
    participant Learner
    participant UI as AnatomyModal
    participant Anat as AnatomyEngine
    participant Dict as LexiconData

    Learner->>UI: Taps foreign sentence token ("l'ami")
    UI->>Anat: getLexicalAnatomy("l'ami", language: "fr")
    Anat->>Anat: stripPunctuation() & resolveElisions("l'ami" -> "le", "ami")
    Anat->>Dict: lookupLemma("ami", "fr")
    Dict-->>Anat: LexiconEntry(lemma: "ami", pos: "noun", gender: "masculine", en: "friend", ar: "صديق")
    Anat-->>UI: LexicalTokenBreakdown(phonetic: "/a.mi/", pos: "noun", gender: "m", rootWord: "ami")
    UI-->>Learner: Render anatomy sheet with phonetic breakdown, gender pill & translation
```

## Morphological Resolution & Elision Handling

The engine utilizes an in-memory trie structure and deterministic rule-based contraction splitters:
- **French Elisions**: Automatically splits `l'ami` → `le` + `ami`, `c'est` → `ce` + `est`, `j'habite` → `je` + `habite`.
- **German Contractions**: Decomposes `im` → `in` + `dem`, `am` → `an` + `dem`, `zum` → `zu` + `dem`.
- **Gender & Case Tags**: Nouns in French and Spanish return `masculine` or `feminine`; German nouns return `masculine`, `feminine`, or `neuter`.

## Interface Contract

### Key Types (`src/anatomy.ts`)
```typescript
export interface LexicalTokenBreakdown {
  token: string;
  cleanWord: string;
  lemma: string;
  pos: 'noun' | 'verb' | 'adjective' | 'adverb' | 'pronoun' | 'preposition' | 'article' | 'conjunction';
  gender?: 'masculine' | 'feminine' | 'neuter';
  definitionEn: string;
  definitionAr: string;
  phonetic?: string;
  rootWord?: string;
}
```

### Exposed APIs (`src/anatomy.ts`)
- `getLexicalAnatomy(phrase: string, lang: string): LexicalTokenBreakdown[]`: Decomposes full phrase into individual token breakdowns with definitions, POS roles, and gender tags.
- `lookupWordDetails(word: string, lang: string): LexiconEntry | null`: In-memory trie query returning base lemma, frequency rank, and contextual translations.
