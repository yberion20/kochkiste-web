# Kochkiste

<img src="public/logo.svg" alt="Kochkiste Logo" width="96">

Eine private Rezeptsammlung als Web-App, ohne Server und ohne Konto. Du öffnest sie im Browser oder legst sie auf den Home-Bildschirm. Deine Rezepte bleiben auf deinem Gerät.

**App öffnen:** https://yberion20.github.io/kochkiste-web/

## Funktionen

- Rezepte einlesen aus Webseiten, YouTube-Videos, Fotos, PDFs und kopiertem Text, mit Umrechnung in metrische Einheiten und geschätzten Nährwerten
- Portionen umrechnen, Kochmodus Schritt für Schritt (der Bildschirm bleibt an)
- „Was koche ich?“: passende Rezepte zu den Lebensmitteln, die du da hast
- Eigene Kategorien, Favoriten, Kochstatus und Notizen
- Eigene Rezeptfotos oder ein Bild per KI
- Einkaufsliste in die Zwischenablage kopieren
- Backup als Datei, läuft auch offline (außer Einlesen und KI-Bild)

## Loslegen

1. App öffnen. Auf dem iPhone in Safari: **Teilen › Zum Home-Bildschirm**.
2. Fürs automatische Einlesen einen kostenlosen Schlüssel im [Google AI Studio](https://aistudio.google.com/apikey) erstellen und unter **Einstellungen** eintragen. Rezepte von Hand anlegen geht auch ohne.

## Was du wissen solltest

- **Backup:** Rezepte liegen nur in deinem Browser. Löschst du die Browserdaten, sind sie weg. Lade ab und zu unter **Einstellungen › Backup** eine Sicherung herunter. Damit ziehst du auch auf ein anderes Gerät um.
- **Datenschutz:** Was du einliest, geht zur Auswertung an Google Gemini. Beim KI-Bild kann der Rezepttitel an den Dienst Pollinations gehen, wenn Gemini kein Bild liefert. Der Schlüssel bleibt in deinem Browser und ist nicht im Backup enthalten.
- **Webseiten:** Google ruft die Seite ab. Manche Seiten sperren das, dann den Rezepttext kopieren und einfügen.
- **Instagram, TikTok, Facebook:** lassen sich nicht per Link einlesen. Beschreibung kopieren oder einen Screenshot als Foto hochladen.

## Entwickeln

Die App besteht aus einfachen HTML-, CSS- und JavaScript-Dateien, ohne Build-Schritt.

```bash
npm start    # http://localhost:8080 (braucht Python 3)
npm test     # Tests (braucht Node.js)
```

| Datei | Aufgabe |
|---|---|
| `public/app.js` | Oberfläche |
| `public/js/api.js` | beantwortet die `/api/`-Aufrufe der Oberfläche im Browser |
| `public/js/db.js` | Datenbank (IndexedDB) und Backup |
| `public/js/gemini.js` | Einlesen per KI |
| `public/js/web.js` | Schlüssel, Backup-Knöpfe, Offline-Betrieb |
| `public/sw.js` | Offline-Speicher; neue Dateien dort in `FILES` eintragen |

## Veröffentlichen

Jeder Push auf `main` veröffentlicht die App über GitHub Pages. Einmalig nötig: **Settings › Pages › Source: GitHub Actions**.

Schriften (SIL Open Font License) und Font Awesome Free liegen mit ihren Lizenzen unter `public/vendor/`.
