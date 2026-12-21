// Matching of available food items ("Was habe ich da?") against recipe ingredients.
// Works on free-text German ingredient names like "rote Zwiebel (gehackt)" or "Eier".

// Basic items most kitchens always have; optionally treated as available
const PANTRY_STAPLES = ['salz', 'pfeffer', 'wasser', 'öl', 'zucker'];

// Irregular plurals / variants that simple suffix stripping cannot handle
const IRREGULAR_STEMS = {
  eier: 'ei'
};

const STEM_SUFFIXES = ['innen', 'en', 'er', 'es', 'e', 'n', 's'];

function normalizeWord(word) {
  // Umlauts are folded so that "Nüsse" ↔ "Nuss" and "Äpfel" ↔ "Apfel" match
  return word
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/[^a-z0-9]/g, '');
}

// Very small German stemmer: strips one common plural/inflection ending
function stem(word) {
  let w = normalizeWord(word);
  if (!w) return '';
  // Map irregular plurals onto their singular, then stem like any other word
  if (IRREGULAR_STEMS[w]) w = IRREGULAR_STEMS[w];
  for (const suffix of STEM_SUFFIXES) {
    // keep double-s words like "Nuss" intact
    if (suffix === 's' && w.endsWith('ss')) continue;
    if (w.endsWith(suffix) && w.length - suffix.length >= 3) {
      return w.slice(0, -suffix.length);
    }
  }
  return w;
}

// "rote Zwiebel (gehackt)" → [["rote", "rot"], ["zwiebel"]]: each word with its plain and stemmed form.
// Text in brackets is preparation info and ignored.
function ingredientStems(name) {
  const withoutBrackets = String(name || '').replace(/\([^)]*\)/g, ' ');
  return withoutBrackets
    .split(/[\s,/;+&-]+/)
    .map(word => [...new Set([normalizeWord(word), stem(word)])].filter(f => f.length >= 2))
    .filter(forms => forms.length > 0);
}

function wordsMatch(formsA, formsB) {
  return formsA.some(a => formsB.some(b => stemsMatch(a, b)));
}

// True if one stem stands for the other, incl. German compounds ("Olivenöl" ↔ "Öl", "Cherrytomaten" ↔ "Tomate")
function stemsMatch(a, b) {
  if (a === b) return true;
  const [shorter, longer] = a.length <= b.length ? [a, b] : [b, a];
  if (shorter.length >= 3 && longer.endsWith(shorter)) return true;
  if (shorter === 'ol' && longer.endsWith('ol')) return true; // "Öl" ↔ "Olivenöl", "Rapsöl"
  if (shorter.length >= 4 && longer.startsWith(shorter)) return true;
  return false;
}

function ingredientMatchesItem(ingredientName, itemStems) {
  const words = ingredientStems(ingredientName);
  return itemStems.some(itemWords =>
    // every word the user typed ("rote Paprika") has to appear in the ingredient
    itemWords.length > 0 && itemWords.every(iw => words.some(w => wordsMatch(w, iw)))
  );
}

function isPantryStaple(ingredientName) {
  const words = ingredientStems(ingredientName);
  return PANTRY_STAPLES.some(staple => words.some(w => wordsMatch(w, [stem(staple)])));
}

/**
 * Ranks recipes by how many of their ingredients are available.
 * @param {Array} recipes   recipes with parsed `ingredients` arrays
 * @param {string[]} items  food items the user has, e.g. ["Eier", "Zwiebel", "Paprika"]
 * @param {boolean} assumeStaples  treat salt, pepper, water, oil, sugar as available
 */
function matchRecipes(recipes, items, assumeStaples = true) {
  const itemStems = items
    .map(item => ingredientStems(item))
    .filter(words => words.length > 0);
  if (itemStems.length === 0) return [];

  const results = [];
  for (const recipe of recipes) {
    const ingredients = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];
    const names = ingredients.map(i => (i && i.name ? String(i.name) : '')).filter(Boolean);
    if (names.length === 0) continue;

    const matched = [];
    const missing = [];
    const staples = [];
    for (const name of names) {
      if (ingredientMatchesItem(name, itemStems)) {
        matched.push(name);
      } else if (assumeStaples && isPantryStaple(name)) {
        staples.push(name);
      } else {
        missing.push(name);
      }
    }

    if (matched.length === 0) continue;

    const relevantTotal = matched.length + missing.length;
    results.push({
      id: recipe.id,
      title: recipe.title,
      image_url: recipe.image_url,
      category: recipe.category,
      servings: recipe.servings,
      calories: recipe.calories,
      cooked_status: recipe.cooked_status,
      is_favorite: recipe.is_favorite,
      matched,
      missing,
      staples,
      matchedCount: matched.length,
      missingCount: missing.length,
      coverage: relevantTotal > 0 ? matched.length / relevantTotal : 1
    });
  }

  // Fewest missing ingredients first, then highest coverage, then most matches
  results.sort((a, b) =>
    a.missingCount - b.missingCount ||
    b.coverage - a.coverage ||
    b.matchedCount - a.matchedCount ||
    String(a.title).localeCompare(String(b.title), 'de')
  );
  return results;
}

// Distinct, readable ingredient names for autocomplete (most frequent first)
function collectIngredientNames(recipes) {
  const counts = new Map();
  for (const recipe of recipes) {
    for (const ing of (Array.isArray(recipe.ingredients) ? recipe.ingredients : [])) {
      const clean = String(ing && ing.name ? ing.name : '').replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
      if (!clean || clean.length > 40) continue;
      const key = clean.toLowerCase();
      const entry = counts.get(key) || { name: clean, count: 0 };
      entry.count++;
      counts.set(key, entry);
    }
  }
  return [...counts.values()]
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'de'))
    .map(e => e.name);
}

export { matchRecipes, collectIngredientNames, PANTRY_STAPLES, stem };
