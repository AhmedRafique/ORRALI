# ORRALI — Learning Philosophy & Experience Principles

**Document ID:** ORRALI-PRODUCT-LEARNING-001  
**Status:** Approved by Product Owner — Product Direction  
**Scope:** Product, curriculum, UX/UI, content, assessment, and future learning features  
**Principle:** One Learning Engine. Multiple Learning Experiences.  
**Tagline:** *Learn like a beginner. Grow like a fluent speaker.*

---

## 1. Purpose

This document records a core product decision for ORRALI so that it remains discoverable and consistent across future design, curriculum, engineering, and AI-assisted development work.

ORRALI must make high-quality language learning approachable from absolute beginner level at any age. Adults should not be forced into intimidating grammar-first instruction, and children should not receive shallow or academically weak learning content merely because their interface is playful.

This is a product-level direction, not a temporary UI experiment.

## 2. The Core Decision

**ORRALI uses one shared pedagogical Learning Engine for all learners, with adaptable learning experiences and presentation layers.**

The product must not fork into unrelated child and adult teaching methodologies by default.

The shared engine owns the learning principles, content structure, progression, retrieval practice, feedback, assessment, and mastery evidence. The experience layer adapts how learning is introduced, explained, visualized, practiced, and motivated according to the learner's age, goals, interests, accessibility needs, and preferences.

Personalization may change presentation and context. It must not silently weaken learning outcomes, mastery standards, linguistic quality, or assessment integrity.

## 3. Shared Learning Principles

All learner experiences should be built around these principles:

1. **Start from the learner's actual level.** A complete beginner is a beginner regardless of age, education, or profession.
2. **Make meaning concrete.** Introduce useful vocabulary through a clear meaning, image or scene where helpful, pronunciation audio, and a concise explanation in the learner's instruction language.
3. **Build from words to language use.** Give learners opportunities to understand and retrieve useful words and expressions before expecting them to use those items in increasingly meaningful phrases, sentences, and conversations.
4. **Connect form, sound, and meaning.** Listening, pronunciation, spelling, translation/gloss, and visual context should reinforce one another where pedagogically appropriate.
5. **Move beyond recognition.** Multiple-choice recognition can support early practice but cannot, by itself, establish durable knowledge or communicative ability.
6. **Practice retrieval and revisit learning.** Use varied, spaced opportunities to recall and apply previously introduced content.
7. **Give useful feedback.** Feedback should explain or demonstrate the next helpful step, not merely mark an answer right or wrong.
8. **Transfer to real communication.** Learners should use language in varied contexts and practical situations, not only repeat isolated drills.
9. **Measure what is actually demonstrated.** Do not equate lesson completion, XP, streaks, item counts, or recognition success with language proficiency.

A typical beginner progression is:

**Discover meaning → Hear and notice → Retrieve and practice → Build phrases and sentences → Use in context → Revisit and transfer**

This is a guiding progression, not a rigid template that every lesson must follow identically. The order and activity mix should serve the unit's learning outcomes and the learner's prior knowledge.

## 4. Multiple Learning Experiences

The shared engine may power different presentation experiences.

### 4.1 Child-oriented experience

For children, the experience may use:

- Friendly, consistent illustrations and recurring mascots.
- Concrete visual vocabulary cards, one clear concept at a time.
- Short instructions, simple explanations, audio modeling, and playful retrieval activities.
- Familiar contexts such as family, animals, food, colors, home, school, and nature.
- Encouraging feedback and age-appropriate motivation without manipulative engagement mechanics.

For concrete vocabulary, a child should be able to connect the target word to an understandable visual. For example:

| Target word | Meaning | Visual direction |
|---|---|---|
| *arbre* | tree / شجرة | A clear, friendly tree illustration |
| *père* | father / أب | A recognizable father character or scene |
| *mère* | mother / أم | A recognizable mother character or scene |
| *maison* | house / منزل | A clear house illustration |

After learning and practicing a useful set of words, learners should meet those words in short, understandable phrases and sentences, then use them in simple contexts.

### 4.2 Adult-oriented experience

Adults use the same learning principles, but the presentation should respect adult tastes, goals, and contexts:

- A polished, calm, premium visual language; never assume adults want childish mascots or game-like decoration.
- Relevant contexts such as travel, everyday life, relationships, culture, study, and work.
- Clear images, photography, refined illustrations, diagrams, or contextual scenes selected according to the concept.
- Concise explanations with optional deeper grammar or usage notes when useful.
- Practical scenarios and meaningful communication goals.

Adults may absolutely learn through images, concrete examples, repetition, and beginner-friendly vocabulary-first instruction. These are not childish methods. The presentation should simply feel appropriate to the adult learner.

### 4.3 Personalization and learner choice

Age is a useful starting signal, not a complete description of a person. Where appropriate, allow learners to select or adjust presentation preferences. Do not stereotype interests, abilities, or learning preferences solely from age.

A learner may prefer a more visual, concise, playful, formal, or practical presentation. Such choices should not create separate, incompatible curriculum or mastery systems.

## 5. Visual and Media Content Principles

1. Visuals must teach or clarify meaning; they must not be added only as decoration.
2. Choose the representation that best communicates the concept:
   - Concrete nouns: clear illustrations or photographs.
   - People and relationships: recognizable people or contextual scenes, handled respectfully.
   - Places and objects: relevant, uncluttered scenes.
   - Abstract concepts: a meaningful situation, visual metaphor, or concise explanation rather than a misleading literal image.
3. Keep a coherent visual style within each experience. Avoid mixing unrelated stock-art styles in one lesson.
4. Images must not reveal the answer to an exercise that is intended to assess unaided recall. Select the visual and prompt according to the exercise's learning objective.
5. Provide accessible descriptions/alternative text where supported, sufficient contrast, readable type, and non-color-only feedback.
6. Prefer bundled/offline-available learning assets for core lessons so that essential learning does not depend on a network connection.
7. Track asset provenance and license. Do not ship unlicensed, scraped, or unclear-rights imagery.
8. Reuse approved assets consistently; avoid unnecessary duplication and excessive app size.

## 6. Lesson Design Expectations

A beginner unit should normally make its key vocabulary and expressions understandable before relying on them in longer sentences.

A suitable pattern may include:

1. **Vocabulary discovery:** present a small, purposeful set of words with meaning, visual context where useful, and audio.
2. **Guided noticing:** help learners notice sound, spelling, gender, article, or other relevant language features without overwhelming them.
3. **Retrieval:** ask learners to recall meaning, identify the word from a meaning, listen and identify, or produce the target form.
4. **Phrase and sentence building:** combine known words into useful, level-appropriate language.
5. **Contextual use:** apply the language in a short dialogue, story, task, or realistic situation.
6. **Review and transfer:** revisit learning later and vary the context or modality.

This pattern is adaptable. Some concepts are best introduced in a useful phrase or fixed expression; some learners may already know part of the vocabulary. The engine should support those cases without forcing redundant or artificial steps.

## 7. What Must Remain Shared

The following should remain governed by shared, consistent contracts unless the Product Owner explicitly approves a documented change:

- Learning objectives and curriculum quality standards.
- Linguistic correctness and qualified review expectations.
- Learning-event validity and mastery evidence rules.
- Spaced review as distinct from pedagogical mastery.
- Assessment integrity and honest proficiency claims.
- Accessibility and offline-first expectations.
- Data integrity, persistence, and learner progress semantics.

Presentation variants must not create contradictory mastery outcomes for the same demonstrated learning evidence.

## 8. What May Adapt

The experience layer may adapt:

- Visual theme, illustration style, mascot use, and animation intensity.
- Examples, topics, and scenarios relevant to the learner.
- Instruction wording, explanation depth, and optional grammar detail.
- Activity framing, feedback tone, and motivational presentation.
- Density, pacing, and navigation presentation, while preserving accessibility.

Adaptation must be purposeful, testable, and respectful. Avoid assuming that every child wants cartoon art or that every adult wants text-heavy instruction.

## 9. Product and Engineering Guardrails

- Do not implement two unrelated learning engines merely to support child and adult experiences.
- Do not treat a theme switch or age label as proof that a genuinely adapted experience exists.
- Do not add images to every item indiscriminately; define when a visual is pedagogically useful and provide an appropriate asset or fallback.
- Keep content data separate from presentation so the same learning item can be rendered in different experiences.
- The content model should be able to represent, where appropriate, a target word/expression, instruction-language glosses, pronunciation/audio references, visual asset references, usage examples, and contextual sentences.
- Keep core lesson assets available offline where feasible.
- Validate both child and adult presentation paths with real-device checks and age-appropriate usability review. Automated tests alone do not establish learning effectiveness.
- Preserve existing learning, audio, persistence, and mastery contracts when implementing visual or content changes.

## 10. Acceptance Criteria for Future Work

A feature or lesson is aligned with this philosophy when:

- It supports the shared learning principles and does not create a conflicting learning methodology.
- Its presentation is appropriate to the intended learner experience without stereotyping.
- New vocabulary is understandable through meaning and, where useful, visual and audio support.
- Learners get opportunities to retrieve and use words, not only recognize them.
- Words are meaningfully reused in phrases, sentences, and contexts.
- Visual assets are coherent, accessible, appropriately licensed, and available offline where required.
- Mastery and proficiency claims rely on valid evidence, not engagement metrics.
- Child and adult experiences are checked independently while preserving shared pedagogical behavior.

## 11. Governance

This document records an **Approved Product Direction**. It does not mean every capability described here is already implemented.

Any proposed change that would:
- split the shared Learning Engine into separate child/adult pedagogical systems,
- weaken learning or assessment standards for a presentation mode,
- remove the vocabulary-to-context progression as a supported beginner pathway, or
- contradict the core product decision

must be raised for explicit Product Owner review before implementation.

For implementation tasks, AI coding agents and contributors must read this document and identify how their proposed changes comply with it. If a requirement is ambiguous or conflicts with an existing approved technical contract, they must report the conflict rather than silently inventing a new rule.

---

**Canonical product principle:**  
*One Learning Engine. Multiple Learning Experiences.*

**ORRALI:** *Learn like a beginner. Grow like a fluent speaker.*
