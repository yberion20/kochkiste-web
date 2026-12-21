// Alles, was es nur in der Web-App gibt: KI-Schlüssel, Backup-Datei, Offline-Betrieb.
// Nutzt navigateTo, showToast, loadCategories und loadRecipes aus app.js.

import * as db from './db.js';
import { getApiKey, setApiKey, checkApiKey } from './gemini.js';

const $ = id => document.getElementById(id);

// ==================== KI-Schlüssel ====================

function renderKeyState() {
  const hasKey = !!getApiKey();
  $('ai-key-notice').classList.toggle('hidden', hasKey);
  $('btn-ai-key-remove').classList.toggle('hidden', !hasKey);
  $('ai-key-status').textContent = hasKey ? 'Schlüssel ist hinterlegt' : 'Noch kein Schlüssel';
  $('ai-key-status').classList.toggle('is-ok', hasKey);
  $('ai-key-input').placeholder = hasKey ? 'Neuen Schlüssel einfügen' : 'Schlüssel einfügen';
}

$('ai-key-form').addEventListener('submit', async e => {
  e.preventDefault();
  const input = $('ai-key-input');
  const key = input.value.trim();
  if (!key) return showToast('Bitte füge zuerst deinen Schlüssel ein.', 'info');
  if (!/^[\x21-\x7e]+$/.test(key)) return showToast('Der Schlüssel enthält ungültige Zeichen. Bitte kopiere ihn noch einmal.', 'error');
  const button = e.submitter || $('ai-key-form').querySelector('[type="submit"]');
  button.disabled = true;
  try {
    await checkApiKey(key);
    setApiKey(key);
    input.value = '';
    renderKeyState();
    showToast('Schlüssel geprüft und gespeichert.', 'success');
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    button.disabled = false;
  }
});

$('btn-ai-key-remove').addEventListener('click', () => {
  if (!confirm('Schlüssel von diesem Gerät entfernen?')) return;
  setApiKey('');
  renderKeyState();
});

$('btn-open-key-settings').addEventListener('click', () => {
  navigateTo('settings');
  $('ai-key-input').focus();
});

// ==================== Backup ====================

async function downloadBackup() {
  try {
    const data = await db.exportBackup();
    const file = new File([JSON.stringify(data)], `kochkiste-backup-${new Date().toLocaleDateString('sv')}.json`, { type: 'application/json' });
    const url = URL.createObjectURL(file);
    const a = Object.assign(document.createElement('a'), { href: url, download: file.name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch (err) {
    showToast(`Backup fehlgeschlagen: ${err.message}`, 'error');
  }
}

$('btn-backup').addEventListener('click', downloadBackup);
$('btn-backup-export').addEventListener('click', downloadBackup);
$('btn-backup-import').addEventListener('click', () => $('backup-file-input').click());
$('backup-file-input').addEventListener('change', async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    let data;
    try {
      data = JSON.parse(await file.text());
    } catch (err) {
      throw new Error('Die Datei ist kein gültiges Backup.');
    }
    const { added, skipped } = await db.importBackup(data);
    await loadCategories();
    await loadRecipes();
    showToast(`${added} Rezept${added === 1 ? '' : 'e'} eingespielt.${skipped ? ` ${skipped} waren schon vorhanden.` : ''}`, 'success');
  } catch (err) {
    showToast(err.message, 'error');
  }
});

// ==================== Start ====================

renderKeyState();
db.cleanupOrphanImages().catch(err => console.warn('Aufräumen fehlgeschlagen:', err));

// Bittet den Browser, die Rezepte nicht von sich aus zu löschen
navigator.storage?.persist?.().catch(() => {});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(err => console.warn('Offline-Betrieb nicht verfügbar:', err));
}
