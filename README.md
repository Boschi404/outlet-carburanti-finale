# Outlet Carburanti — sito finale

Sito Next.js 16 risultante dal mix delle 4 bozze. Piano completo in `PIANO-FINALE.md`.

## Struttura

- `/` → redirect a `/it/hub`
- `/it/hub`, `/en/hub` — **hub** con selettore lingua e scelta DISTRIBUTORE / DEPOSITO
- `/it`, `/en`, `/sl` — home del sito benzinaio (hero bozza 3 + font/animazioni bozza 4, tabellone prezzi, recensioni, punti di forza, mappe, banner fatturazione)
- `/it/contatti`, `/it/chi-siamo`, `/it/informazioni`, `/it/fatturazione`
- `/it/deposito` — one page del deposito carburante per aziende (testi da fornire)
- `/it/hub` — scelta distributore/deposito; il selettore lingua è nell'header (bandiere IT/GB/SI)
- `/admin` — pannello con tre sezioni: Prezzi, Recensioni, Eventi (password da `ADMIN_PASSWORD`)

Le pagine `/sl` sono **traduzioni automatiche da verificare**: viene mostrato un avviso in cima alla pagina.

## Prezzi

Fonte: **CSV open data MIMIT** (`prezzo_alle_8.csv`), impianti **52478** (Via Cervi, self) e **42723** (Via Umbria, servito). Fetch automatico ogni **15 minuti**. L'etichetta del totem mostra `Verificato il gg/mm alle HH:MM`, con bucket di **3 ore**: il timestamp avanza anche se il prezzo non cambia. `stale-while-error` con ultimo valore valido.

### Recensioni
Valori inseriti a mano in `/admin → Recensioni` (conteggio e media per ogni pompa). Nessun recupero automatico. Il sito mostra il totale e la media ponderata sotto il tabellone prezzi, più il dettaglio per sede.

### Eventi e cambi orario
`/admin → Eventi` permette di inserire intervalli, tipo di chiusura e messaggi per Via Umbria 14 (Cervi resta 24/7). La finestra mostrata è oggi → +30 giorni, in `Europe/Rome`. Gli utenti vedono una barra rossa sotto l'header e un popupcentrale una volta per sessione; entrano in tutte le pagine tranne `/admin`, privacy e cookie. La persistenza usa lo stesso KV dei prezzi: Upstash in produzione, file `.data/events.json` solo in sviluppo.

### Verifiche
```bash
npx tsc --noEmit
npm run lint
npm test
npm run build
```

## Avvio

```bash
npm run dev -- -p 3000
```

Oppure doppio clic su `AVVIA.bat`.

Variabili: copiare `.env.example` in `.env` e impostare `ADMIN_PASSWORD`, `RESEND_API_KEY` (opzionale), Upstash (opzionale).

## Verifiche

```bash
npx tsc --noEmit
npm run lint
npm run build
```

Fonte immagini: `ASSETS.md` (da creare a fine integrazione).
