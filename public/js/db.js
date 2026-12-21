// Lokale Datenbank (IndexedDB). Ersetzt die SQLite-Datenbank der Server-Version.
// Bilder liegen als Blobs in einem eigenen Speicher; Rezepte verweisen darauf mit "local:<id>".

const DB_NAME = 'kochkiste';
const PREFERRED_DEFAULT_CATEGORY = 'Hauptspeise';
const ORPHAN_IMAGE_GRACE_MS = 24 * 60 * 60 * 1000;

const DEFAULT_CATEGORIES = [
  ['Vorspeise', 'fa-leaf', '#10b981', 1],
  ['Hauptspeise', 'fa-bowl-food', '#f97316', 2],
  ['Nachspeise', 'fa-ice-cream', '#ec4899', 3],
  ['Backen süß', 'fa-cake-candles', '#ec4899', 4],
  ['Backen herzhaft', 'fa-bread-slice', '#d97706', 5],
  ['Baby-Rezepte', 'fa-baby', '#06b6d4', 6]
];

let dbPromise = null;

function open() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        db.createObjectStore('recipes', { keyPath: 'id', autoIncrement: true });
        db.createObjectStore('weekly_plan', { keyPath: 'id', autoIncrement: true });
        db.createObjectStore('images', { keyPath: 'id' });
        const cats = db.createObjectStore('categories', { keyPath: 'id', autoIncrement: true });
        cats.createIndex('name', 'name', { unique: true });
        // Nur beim allerersten Start, damit gelöschte Kategorien gelöscht bleiben
        DEFAULT_CATEGORIES.forEach(([name, icon, color, sort_order]) => cats.add({ name, plural_name: name, icon, color, sort_order }));
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(new Error('Der lokale Speicher ist nicht verfügbar (z. B. im privaten Modus).'));
    });
    dbPromise.catch(() => { dbPromise = null; });
  }
  return dbPromise;
}

// Führt fn(stores) in einer Transaktion aus; das Ergebnis gilt erst, wenn alles geschrieben ist
async function tx(names, mode, fn) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const t = db.transaction(names, mode);
    let result;
    let failure = null;
    t.oncomplete = () => resolve(result);
    t.onabort = () => {
      const err = failure || t.error;
      reject(err && err.name === 'QuotaExceededError' ? new Error('Der Speicherplatz des Browsers ist voll.') : err || new Error('Speichern fehlgeschlagen.'));
    };
    const stores = Object.fromEntries([].concat(names).map(n => [n, t.objectStore(n)]));
    Promise.resolve(fn(stores)).then(r => { result = r; }, e => {
      failure = e;
      try { t.abort(); } catch (abortError) { reject(e); }
    });
  });
}

const wait = req => new Promise((resolve, reject) => {
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});

// ==================== Bilder ====================

const urlById = new Map();
const idByUrl = new Map();

// "local:<id>" → anzeigbare blob:-Adresse
async function toDisplayUrl(ref) {
  if (!ref || !ref.startsWith('local:')) return ref || '';
  const id = ref.slice(6);
  if (!urlById.has(id)) {
    const row = await tx('images', 'readonly', s => wait(s.images.get(id)));
    if (!row) return '';
    if (!urlById.has(id)) {
      const url = URL.createObjectURL(row.blob);
      urlById.set(id, url);
      idByUrl.set(url, id);
    }
  }
  return urlById.get(id);
}

// Umkehrung beim Speichern. Andere Adressen als Webbilder und eigene Bilder werden verworfen.
function toStoredUrl(url) {
  const u = String(url || '').trim();
  if (idByUrl.has(u)) return `local:${idByUrl.get(u)}`;
  return /^https?:\/\//i.test(u) || /^local:[\w-]+$/.test(u) ? u : '';
}

function newImageId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function addImage(blob) {
  const id = newImageId();
  await tx('images', 'readwrite', s => wait(s.images.add({ id, blob, created: Date.now() })));
  return toDisplayUrl(`local:${id}`);
}

async function removeImageIfUnused(ref) {
  if (!ref || !ref.startsWith('local:')) return;
  await tx(['recipes', 'images'], 'readwrite', async s => {
    const all = await wait(s.recipes.getAll());
    if (!all.some(r => r.image_url === ref)) s.images.delete(ref.slice(6));
  });
}

// Bilder, die hochgeladen oder erzeugt, aber nie mit einem Rezept gespeichert wurden
export async function cleanupOrphanImages() {
  await tx(['recipes', 'images'], 'readwrite', async s => {
    const used = new Set((await wait(s.recipes.getAll())).map(r => r.image_url));
    for (const img of await wait(s.images.getAll())) {
      if (!used.has(`local:${img.id}`) && Date.now() - img.created > ORPHAN_IMAGE_GRACE_MS) s.images.delete(img.id);
    }
  });
}

// ==================== Rezepte ====================

const num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);
const str = v => (typeof v === 'string' ? v : '');

// Bringt Rezepte aus Formular, KI und Backup in eine einheitliche, sichere Form
export function cleanRecipe(r) {
  return {
    title: str(r.title).trim() || 'Unbenanntes Rezept',
    source_url: str(r.source_url).trim(),
    servings: Math.max(1, Math.round(num(r.servings)) || 1),
    calories: Math.round(num(r.calories)),
    protein: num(r.protein),
    carbs: num(r.carbs),
    fat: num(r.fat),
    ingredients: (Array.isArray(r.ingredients) ? r.ingredients : [])
      .filter(i => i && i.name)
      .map(i => ({
        name: String(i.name),
        quantity: typeof i.quantity === 'number' && Number.isFinite(i.quantity) ? i.quantity : null,
        unit: i.unit ? String(i.unit) : null
      })),
    instructions: (Array.isArray(r.instructions) ? r.instructions : []).map(String),
    image_url: toStoredUrl(r.image_url),
    category: str(r.category).trim(),
    notes: str(r.notes),
    cooked_status: r.cooked_status === 'cooked' ? 'cooked' : 'new',
    is_favorite: r.is_favorite ? 1 : 0
  };
}

async function forDisplay(recipe) {
  return { ...recipe, image_url: await toDisplayUrl(recipe.image_url) };
}

const allRaw = store => tx(store, 'readonly', s => wait(s[store].getAll()));

export async function getAllRecipes() {
  const rows = await allRaw('recipes');
  return Promise.all(rows.reverse().map(forDisplay));
}

async function getRawRecipe(id) {
  return tx('recipes', 'readonly', s => wait(s.recipes.get(Number(id))));
}

export async function getRecipeById(id) {
  const row = await getRawRecipe(id);
  return row ? forDisplay(row) : null;
}

export function findDuplicate(rows, sourceUrl, title) {
  const url = str(sourceUrl).trim();
  const name = str(title).trim().toLowerCase();
  return (/^https?:\/\//i.test(url) && rows.find(r => r.source_url === url))
    || (name && rows.find(r => r.title.trim().toLowerCase() === name))
    || null;
}

export async function getRecipeByUrlOrTitle(sourceUrl, title) {
  return findDuplicate(await allRaw('recipes'), sourceUrl, title);
}

function defaultCategoryName(cats, exclude = null) {
  const rest = cats.filter(c => c.name !== exclude);
  return rest.some(c => c.name === PREFERRED_DEFAULT_CATEGORY) ? PREFERRED_DEFAULT_CATEGORY : rest[0]?.name || PREFERRED_DEFAULT_CATEGORY;
}

function resolveCategory(cats, name) {
  const wanted = str(name).trim().toLowerCase();
  return cats.find(c => c.name.toLowerCase() === wanted)?.name || defaultCategoryName(cats);
}

export async function addRecipe(recipe) {
  const cats = await getAllCategories();
  const row = { ...cleanRecipe(recipe), created_at: new Date().toISOString() };
  row.category = resolveCategory(cats, row.category);
  return tx('recipes', 'readwrite', s => wait(s.recipes.add(row)));
}

// Ändert ein Rezept über change(alt) → neu; liefert null, wenn es das Rezept nicht gibt
async function changeRecipe(id, change) {
  return tx('recipes', 'readwrite', async s => {
    const before = await wait(s.recipes.get(Number(id)));
    if (!before) return null;
    const after = { ...before, ...change(before) };
    s.recipes.put(after);
    return { before, after };
  });
}

export async function updateRecipe(id, recipe) {
  const cats = await getAllCategories();
  const result = await changeRecipe(id, before => {
    const next = cleanRecipe({ cooked_status: before.cooked_status, is_favorite: before.is_favorite, ...recipe });
    next.category = resolveCategory(cats, next.category);
    return next;
  });
  if (!result) return null;
  if (result.before.image_url !== result.after.image_url) await removeImageIfUnused(result.before.image_url);
  return forDisplay(result.after);
}

export async function toggleFavorite(id) {
  const result = await changeRecipe(id, r => ({ is_favorite: r.is_favorite ? 0 : 1 }));
  return result && forDisplay(result.after);
}

export async function setCookedStatus(id, status) {
  const result = await changeRecipe(id, () => ({ cooked_status: status === 'cooked' ? 'cooked' : 'new' }));
  return result && forDisplay(result.after);
}

export async function deleteRecipe(id) {
  const row = await getRawRecipe(id);
  if (!row) return false;
  await tx(['recipes', 'weekly_plan'], 'readwrite', async s => {
    s.recipes.delete(row.id);
    for (const entry of await wait(s.weekly_plan.getAll())) {
      if (entry.recipe_id === row.id) s.weekly_plan.delete(entry.id);
    }
  });
  await removeImageIfUnused(row.image_url);
  return true;
}

// ==================== Wochenplan ====================

export async function getWeeklyPlan() {
  const [plan, recipes] = await Promise.all([allRaw('weekly_plan'), getAllRecipes()]);
  return plan.map(p => {
    const r = recipes.find(x => x.id === p.recipe_id);
    return { ...p, title: r?.title || null, image_url: r?.image_url || null, category: r?.category || null };
  });
}

export async function addWeeklyPlanEntry(day, recipeId, text) {
  const entry = { day_of_week: Number(day), recipe_id: recipeId ? Number(recipeId) : null, custom_text: text ? String(text) : null };
  return tx('weekly_plan', 'readwrite', s => wait(s.weekly_plan.add(entry)));
}

export async function updateWeeklyPlanText(id, text) {
  return tx('weekly_plan', 'readwrite', async s => {
    const entry = await wait(s.weekly_plan.get(Number(id)));
    if (!entry) return false;
    s.weekly_plan.put({ ...entry, custom_text: String(text) });
    return true;
  });
}

export async function deleteWeeklyPlanEntry(id) {
  await tx('weekly_plan', 'readwrite', s => wait(s.weekly_plan.delete(Number(id))));
  return true;
}

// ==================== Kategorien ====================

export async function getAllCategories() {
  return (await allRaw('categories')).sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
}

export function cleanCategory(c) {
  const name = str(c.name).trim();
  if (!name) throw new Error('Der Kategoriename ist erforderlich.');
  return {
    name,
    plural_name: str(c.plural_name).trim() || name,
    icon: /^fa-[a-z0-9-]+$/.test(c.icon) ? c.icon : 'fa-utensils',
    color: /^#[0-9a-f]{6}$/i.test(c.color) ? c.color : '#10b981',
    sort_order: Number.isInteger(Number(c.sort_order)) ? Number(c.sort_order) : 0
  };
}

export async function saveCategory(id, data) {
  const next = cleanCategory(data);
  return tx(['categories', 'recipes'], 'readwrite', async s => {
    const cats = await wait(s.categories.getAll());
    if (cats.some(c => c.name === next.name && c.id !== id)) throw new Error(`Eine Kategorie namens "${next.name}" existiert bereits.`);
    if (id === null) return { id: await wait(s.categories.add(next)), ...next };

    const before = cats.find(c => c.id === id);
    if (!before) throw new Error('Kategorie nicht gefunden.');
    s.categories.put({ id, ...next });
    if (before.name !== next.name) await moveRecipes(s, before.name, next.name);
    return { id, ...next };
  });
}

async function moveRecipes(s, from, to) {
  for (const r of await wait(s.recipes.getAll())) {
    if (r.category === from) s.recipes.put({ ...r, category: to });
  }
}

export async function deleteCategory(id, target) {
  return tx(['categories', 'recipes'], 'readwrite', async s => {
    const cats = await wait(s.categories.getAll());
    const cat = cats.find(c => c.id === Number(id));
    if (!cat) throw new Error('Kategorie nicht gefunden.');
    const wanted = str(target).trim();
    const fallback = wanted && wanted !== cat.name ? wanted : defaultCategoryName(cats, cat.name);
    s.categories.delete(cat.id);
    await moveRecipes(s, cat.name, fallback);
    return { deletedId: cat.id, deletedName: cat.name, reassignedTo: fallback };
  });
}

// ==================== Backup ====================

const BACKUP_FORMAT = 'kochkiste-web';

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function dataUrlToBlob(dataUrl) {
  const m = /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl));
  if (!m) return null;
  return new Blob([Uint8Array.from(atob(m[2]), c => c.charCodeAt(0))], { type: m[1] });
}

// Enthält bewusst nicht den KI-Schlüssel, damit man ein Backup gefahrlos weitergeben kann
export async function exportBackup() {
  const [recipes, categories, weekly_plan, images] = await Promise.all(['recipes', 'categories', 'weekly_plan', 'images'].map(allRaw));
  const encoded = {};
  for (const img of images) encoded[img.id] = await blobToDataUrl(img.blob);
  return { format: BACKUP_FORMAT, version: 1, created: new Date().toISOString(), categories, recipes, weekly_plan, images: encoded };
}

// Ergänzt vorhandene Daten: bereits vorhandene Rezepte (gleicher Link oder Titel) werden übersprungen.
// Alles läuft in einer Transaktion – schlägt etwas fehl, bleibt der alte Stand erhalten.
export async function importBackup(data) {
  if (!data || data.format !== BACKUP_FORMAT || !Array.isArray(data.recipes)) {
    throw new Error('Das ist keine Backup-Datei der Kochkiste-Web-App.');
  }
  if (data.version !== 1) throw new Error('Das Backup stammt aus einer neueren Version der App. Bitte lade die App neu.');

  const blobs = new Map();
  for (const [id, dataUrl] of Object.entries(data.images || {})) {
    const blob = dataUrlToBlob(dataUrl);
    if (blob) blobs.set(id, blob);
  }

  return tx(['recipes', 'categories', 'weekly_plan', 'images'], 'readwrite', async s => {
    const cats = await wait(s.categories.getAll());
    for (const c of Array.isArray(data.categories) ? data.categories : []) {
      const clean = cleanCategory(c || {});
      if (cats.some(x => x.name === clean.name)) continue;
      cats.push({ ...clean, id: await wait(s.categories.add(clean)) });
    }

    const rows = await wait(s.recipes.getAll());
    const idMap = new Map();
    let added = 0;
    let skipped = 0;
    for (const r of data.recipes) {
      if (!r || typeof r !== 'object') continue;
      const clean = cleanRecipe(r);
      const existing = findDuplicate(rows, clean.source_url, clean.title);
      if (existing) {
        idMap.set(r.id, existing.id);
        skipped++;
        continue;
      }
      if (clean.image_url.startsWith('local:')) {
        const blob = blobs.get(clean.image_url.slice(6));
        clean.image_url = '';
        if (blob) {
          const id = newImageId();
          s.images.add({ id, blob, created: Date.now() });
          clean.image_url = `local:${id}`;
        }
      }
      clean.category = resolveCategory(cats, clean.category);
      clean.created_at = str(r.created_at) || new Date().toISOString();
      const id = await wait(s.recipes.add(clean));
      rows.push({ ...clean, id });
      idMap.set(r.id, id);
      added++;
    }

    if ((await wait(s.weekly_plan.count())) === 0) {
      for (const p of Array.isArray(data.weekly_plan) ? data.weekly_plan : []) {
        const day = Number(p?.day_of_week);
        const recipe_id = idMap.get(p?.recipe_id) || null;
        const custom_text = p?.custom_text ? String(p.custom_text) : null;
        if (day >= 0 && day <= 6 && (recipe_id || custom_text)) s.weekly_plan.add({ day_of_week: day, recipe_id, custom_text });
      }
    }
    return { added, skipped };
  });
}
