// Ersetzt den Server der Docker-Version: beantwortet dieselben /api/-Aufrufe direkt im Browser.
// So bleibt app.js fast identisch und Verbesserungen lassen sich leicht übernehmen.

import * as db from './db.js';
import * as ai from './gemini.js';
import { matchRecipes, collectIngredientNames, PANTRY_STAPLES } from './ingredient-match.js';

const MAX_PDF_BYTES = 14 * 1024 * 1024;
const COVER_SIZE = 1280;
const OCR_SIZE = 2400;

const jobs = new Map();

class HttpError extends Error {
  constructor(status, message, extra = {}) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

const found = (value, message = 'Rezept nicht gefunden.') => {
  if (!value) throw new HttpError(404, message);
  return value;
};

const duplicate = r => new HttpError(409, 'Rezept existiert bereits', { id: r.id, title: r.title });

// Verkleinert ein Foto und dreht es richtig herum; null, wenn der Browser das Format nicht kennt
async function resizeImage(blob, maxSize) {
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85));
  } catch (e) {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function photoType(file) {
  if (/\.hei[cf]$/i.test(file.name || '')) return 'image/heic';
  return file.type || 'image/jpeg';
}

async function startImportJob({ url }) {
  const link = String(url || '').trim();
  if (!link) throw new HttpError(400, 'Bitte gib einen Link ein.');
  const existing = await db.getRecipeByUrlOrTitle(link, null);
  if (existing) throw duplicate(existing);

  const id = String(Date.now());
  const job = { id, status: 'running', step: 'Import wird gestartet …' };
  jobs.set(id, job);
  db.getAllCategories()
    .then(categories => ai.importFromUrl(link, { categories, onStep: step => { job.step = step; } }))
    .then(result => Object.assign(job, { status: 'done', result }))
    .catch(e => Object.assign(job, { status: 'error', error: e.message, errorCode: e.code }));
  return job;
}

function readImportJob(id) {
  const job = found(jobs.get(id), 'Import nicht gefunden.');
  if (job.status !== 'running') jobs.delete(id);
  return job;
}

async function readPhoto(form) {
  const file = form.get('photo');
  const type = photoType(file);
  const resized = await resizeImage(file, OCR_SIZE);
  const recipe = await ai.importFromFile(resized || file, resized ? 'image/jpeg' : type, { categories: await db.getAllCategories() });
  const cover = resized && await resizeImage(resized, COVER_SIZE);
  if (cover) recipe.image_url = await db.addImage(cover);
  return recipe;
}

async function readPdf(form) {
  const file = form.get('pdf');
  if (file.size > MAX_PDF_BYTES) throw new HttpError(400, 'Die Datei ist zu groß (maximal 14 MB).');
  return ai.importFromFile(file, 'application/pdf', { categories: await db.getAllCategories() });
}

async function storeImage(blob) {
  const cover = await resizeImage(blob, COVER_SIZE);
  if (!cover) throw new HttpError(400, 'Dieses Bildformat kann dein Browser nicht lesen. Bitte nutze JPG, PNG oder WebP.');
  return { imageUrl: await db.addImage(cover) };
}

async function matchPantry({ ingredients, assumeStaples }) {
  const items = (Array.isArray(ingredients) ? ingredients : []).map(i => String(i || '').trim()).filter(i => i && i.length <= 60).slice(0, 50);
  if (items.length === 0) throw new HttpError(400, 'Bitte gib mindestens ein Lebensmittel ein.');
  return { results: matchRecipes(await db.getAllRecipes(), items, assumeStaples !== false), staples: PANTRY_STAPLES };
}

async function createRecipe(body) {
  const existing = await db.getRecipeByUrlOrTitle(body.source_url, body.title);
  if (existing) throw duplicate(existing);
  return db.getRecipeById(await db.addRecipe(body));
}

const routes = [
  ['GET', /^recipes$/, () => db.getAllRecipes()],
  ['POST', /^recipes$/, (_, body) => createRecipe(body)],
  ['POST', /^recipes\/import-jobs$/, (_, body) => startImportJob(body)],
  ['GET', /^recipes\/import-jobs\/(\d+)$/, id => readImportJob(id)],
  ['POST', /^recipes\/parse-text$/, async (_, { text, source }) => {
    if (!text || text.trim().length < 10) throw new HttpError(400, 'Bitte gib einen Rezepttext mit Zutaten und Zubereitung ein.');
    return { ...await ai.importFromText(text, { categories: await db.getAllCategories() }), source_url: (source || '').trim() };
  }],
  ['POST', /^recipes\/upload-photo-ocr$/, (_, form) => readPhoto(form)],
  ['POST', /^recipes\/upload-pdf$/, (_, form) => readPdf(form)],
  ['POST', /^recipes\/upload-image$/, (_, form) => storeImage(form.get('image'))],
  ['POST', /^recipes\/generate-image$/, async (_, { title, ingredients }) => storeImage(await ai.generateImage(title, ingredients))],
  ['POST', /^recipes\/match-ingredients$/, (_, body) => matchPantry(body)],
  ['GET', /^ingredients$/, async () => collectIngredientNames(await db.getAllRecipes()).slice(0, 500)],
  ['GET', /^recipes\/(\d+)$/, async id => found(await db.getRecipeById(id))],
  ['PUT', /^recipes\/(\d+)$/, async (id, body) => found(await db.updateRecipe(id, body))],
  ['DELETE', /^recipes\/(\d+)$/, async id => ({ success: found(await db.deleteRecipe(id)) })],
  ['PATCH', /^recipes\/(\d+)\/toggle-favorite$/, async id => {
    const recipe = found(await db.toggleFavorite(id));
    return { success: true, is_favorite: recipe.is_favorite, recipe };
  }],
  ['PATCH', /^recipes\/(\d+)\/cooked-status$/, async (id, body) => {
    const recipe = found(await db.setCookedStatus(id, body.status !== undefined ? body.status : body.cooked_status));
    return { success: true, cooked_status: recipe.cooked_status, recipe };
  }],
  ['GET', /^categories$/, () => db.getAllCategories()],
  ['POST', /^categories$/, (_, body) => db.saveCategory(null, body)],
  ['PUT', /^categories\/(\d+)$/, (id, body) => db.saveCategory(Number(id), body)],
  ['DELETE', /^categories\/(\d+)$/, async (id, body) => ({ success: true, ...await db.deleteCategory(id, body.targetCategory) })],
  ['GET', /^weekly-plan$/, () => db.getWeeklyPlan()],
  ['POST', /^weekly-plan$/, async (_, b) => ({ ...b, id: await db.addWeeklyPlanEntry(b.day_of_week, b.recipe_id, b.custom_text) })],
  ['PUT', /^weekly-plan\/(\d+)$/, async (id, b) => ({ success: found(await db.updateWeeklyPlanText(id, b.custom_text), 'Eintrag nicht gefunden.') })],
  ['DELETE', /^weekly-plan\/(\d+)$/, async id => ({ success: await db.deleteWeeklyPlanEntry(id) })]
];

function respond(status, data) {
  return { ok: status < 400, status, json: async () => data };
}

// Gleiche Aufrufform wie fetch(), damit app.js nichts davon merkt
window.apiFetch = async function apiFetch(url, { method = 'GET', body } = {}) {
  const path = String(url).replace(/^\/api\//, '');
  for (const [m, pattern, handler] of routes) {
    const match = m === method && path.match(pattern);
    if (!match) continue;
    try {
      const input = typeof body === 'string' ? JSON.parse(body) : body || {};
      return respond(200, await handler(match[1], input));
    } catch (e) {
      console.error(`[${method} ${path}]`, e);
      return respond(e.status || (e.code === 'NO_RECIPE_FOUND' ? 422 : 500), { error: e.message || 'Unbekannter Fehler.', ...e.extra });
    }
  }
  return respond(404, { error: `Unbekannter Aufruf: ${method} ${path}` });
};
