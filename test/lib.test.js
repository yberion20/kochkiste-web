import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyError, pageWasRead, parseJsonLoose, toRecipe, unsupportedPlatform, youTubeId } from '../public/js/gemini.js';
import { cleanCategory, cleanRecipe, findDuplicate } from '../public/js/db.js';
import { matchRecipes } from '../public/js/ingredient-match.js';

test('erkennt YouTube-Links und nicht unterstützte Plattformen', () => {
  assert.equal(youTubeId('https://youtu.be/abcdefghijk?t=3'), 'abcdefghijk');
  assert.equal(youTubeId('https://www.youtube.com/shorts/abcdefghijk'), 'abcdefghijk');
  assert.equal(youTubeId('https://example.org/?v=abcdefghijk'), null);
  assert.equal(unsupportedPlatform('https://www.instagram.com/reel/x/'), 'Instagram');
  assert.equal(unsupportedPlatform('https://www.chefkoch.de/rezepte/1'), null);
});

test('nimmt eine Webseite nur an, wenn Gemini sie wirklich geladen hat', () => {
  const answer = status => ({ candidates: [{ urlContextMetadata: { urlMetadata: [{ urlRetrievalStatus: status }] } }] });
  assert.equal(pageWasRead(answer('URL_RETRIEVAL_STATUS_SUCCESS')), true);
  assert.equal(pageWasRead(answer('URL_RETRIEVAL_STATUS_ERROR')), false);
  assert.equal(pageWasRead({ candidates: [{}] }), false);
});

test('ordnet Fehler von Google ein', () => {
  assert.equal(classifyError(400, 'API key not valid.'), 'auth');
  assert.equal(classifyError(429, 'quota'), 'quota');
  assert.equal(classifyError(400, 'The input token count exceeds the maximum number of tokens allowed'), 'too_long');
  assert.equal(classifyError(503, 'overloaded'), 'transient');
});

test('liest JSON auch aus einem Codeblock und lehnt Antworten ohne Rezept ab', () => {
  assert.deepEqual(parseJsonLoose('Hier:\n```json\n{"a":1}\n```'), { a: 1 });
  assert.throws(() => toRecipe({ status: 'no_recipe', ingredients: [] }), { code: 'NO_RECIPE_FOUND' });
});

test('bereinigt fremde Daten aus Backups', () => {
  const r = cleanRecipe({ title: ' Suppe ', servings: '0', image_url: 'javascript:alert(1)', ingredients: [{ name: 'Salz', quantity: 'viel' }, null] });
  assert.equal(r.title, 'Suppe');
  assert.equal(r.servings, 1);
  assert.equal(r.image_url, '');
  assert.deepEqual(r.ingredients, [{ name: 'Salz', quantity: null, unit: null }]);
  assert.equal(cleanCategory({ name: 'X', icon: 'fa-x" onload="', color: 'red;' }).icon, 'fa-utensils');
});

test('findet Duplikate über Link oder Titel', () => {
  const rows = [{ id: 1, title: 'Lasagne', source_url: 'https://a.de/1' }];
  assert.equal(findDuplicate(rows, 'https://a.de/1', 'Anders').id, 1);
  assert.equal(findDuplicate(rows, '', ' lasagne ').id, 1);
  assert.equal(findDuplicate(rows, 'https://a.de/2', 'Neu'), null);
});

test('Zutatensuche kennt Einzahl und Mehrzahl', () => {
  const [hit] = matchRecipes([{ id: 1, title: 'Omelett', ingredients: [{ name: 'Eier' }, { name: 'Salz' }] }], ['Ei']);
  assert.equal(hit.missingCount, 0);
});
