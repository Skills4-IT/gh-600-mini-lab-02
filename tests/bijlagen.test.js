import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_BIJLAGE_MB } from '../public/js/config.js';
import { valideerBijlage } from '../public/js/validatie.js';

const MAX_BIJLAGE_BYTES = MAX_BIJLAGE_MB * 1024 * 1024;

test('AT-1: accepteert PDF-, JPG- en PNG-bijlagen onder de limiet', () => {
  for (const naam of ['bon.pdf', 'bon.jpg', 'bon.png']) {
    const resultaat = valideerBijlage({ name: naam, size: MAX_BIJLAGE_BYTES - 1 });
    assert.equal(resultaat.geldig, true, `${naam} moet worden geaccepteerd`);
    assert.deepEqual(resultaat.fouten, {});
  }
});

test('AT-2: accepteert een ondersteunde bijlage precies op de limiet', () => {
  const resultaat = valideerBijlage({ name: 'bon.pdf', size: MAX_BIJLAGE_BYTES });
  assert.equal(resultaat.geldig, true);
  assert.deepEqual(resultaat.fouten, {});
});

test('AT-3: weigert een bijlage groter dan de limiet met een foutmelding', () => {
  const resultaat = valideerBijlage({ name: 'bon.pdf', size: MAX_BIJLAGE_BYTES + 1 });
  assert.equal(resultaat.geldig, false);
  assert.match(resultaat.fouten.bijlage, new RegExp(`${MAX_BIJLAGE_MB} MiB`, 'i'));
});

test('AT-4: weigert een niet-ondersteunde extensie met een foutmelding', () => {
  const resultaat = valideerBijlage({ name: 'bon.gif', size: 1024 });
  assert.equal(resultaat.geldig, false);
  assert.match(resultaat.fouten.bijlage, /PDF, JPG of PNG/i);
});

test('AT-5: een ontbrekende optionele bijlage is geldig', () => {
  const resultaat = valideerBijlage(null);
  assert.equal(resultaat.geldig, true);
  assert.deepEqual(resultaat.fouten, {});
});

test('AT-6: weigert een ondersteunde bijlage van 6 MiB', () => {
  const resultaat = valideerBijlage({ name: 'bon.pdf', size: 6 * 1024 * 1024 });
  assert.equal(resultaat.geldig, false);
  assert.match(resultaat.fouten.bijlage, /maximaal 5 MiB/i);
});
