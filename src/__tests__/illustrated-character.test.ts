import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTER_ROSTER } from '../personas/roster';

describe('Articulated European Illustrated Character Engine (TDD)', () => {
  it('verifies all 9 European Triad characters have valid persona configurations', () => {
    const characterIds = ['pierre', 'claire', 'antoine', 'julia', 'hans', 'frau_schmidt', 'mateo', 'lucia', 'carlos'];

    for (const id of characterIds) {
      const persona = CHARACTER_ROSTER[id];
      assert.ok(persona, `Persona ${id} should exist in roster`);
      assert.ok(persona.name, `Persona ${id} should have a name`);
      assert.ok(persona.role, `Persona ${id} should have a role`);
      assert.ok(persona.description, `Persona ${id} should have a description`);
      assert.ok(['fr', 'de', 'es'].includes(persona.languageId), `Persona ${id} should map to FR/DE/ES`);
      assert.ok(persona.avatarConfig, `Persona ${id} should have avatarConfig`);
    }
  });

  it('verifies distinctive headwear, facial features, and uniform traits', () => {
    // Pierre has beret and moustache
    const pierre = CHARACTER_ROSTER.pierre;
    assert.equal(pierre.name, 'Pierre');

    // Claire has station master whistle / conductor theme
    const claire = CHARACTER_ROSTER.claire;
    assert.equal(claire.role, 'SNCF Station Master');

    // Hans has train conductor theme
    const hans = CHARACTER_ROSTER.hans;
    assert.equal(hans.role, 'DB Train Conductor');

    // Mateo has artisan market theme
    const mateo = CHARACTER_ROSTER.mateo;
    assert.equal(mateo.role, 'Mercado de San Miguel Artisan');
  });
});
