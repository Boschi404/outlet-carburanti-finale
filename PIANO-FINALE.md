# PIANO — Sito finale Outlet Carburanti (mix delle 4 bozze)

Data: 21/11/2026. Documento di piano. **Nessun codice applicativo scritto in questa fase.**

---

## 0. Decisioni prese

| Tema | Decisione |
|---|---|
| Dove | **Nuova cartella Desktop**: `C:\Users\leob3\Desktop\Outlet Carburanti\outlet-carburanti-finale` (nessuna modifica alle 4 bozze né al repo git) |
| Ingresso | **Hub iniziale** con selettore **DISTRIBUTORE / DEPOSITO** e **selettore lingua IT/EN** |
| Sito benzinaio | È il sito vero e proprio: **come le bozze, con tutte le modifiche indicate** |
| Sito magazzino/deposito | **Differito**: per ora solo la card nell'hub e un link segnaletico dalle pagine benzinaio. Lo progettiamo dopo |
| Visualizzatore prezzi | **Solo bozza 3** (`PriceTotem` + relativo motore prezzi) |

---

## 1. Stack (allineato alle bozze, scelta la versione più recente)

Next.js **16.2.6** (App Router, `src/`), React **19.2.6**, TypeScript **5.9**, Tailwind CSS **v4**, next-intl **4**, `motion` **14** (fonts/animazioni da bozza 4), `lucide-react`, `zod` + `react-hook-form`, Resend, Upstash Redis (solo prezzi), Vitest.

i18n `it`/`en` con prefisso sempre presente nelle pagine del benzinaio (`/it`, `/en`); `proxy.ts` (Next 16 ha deprecato `middleware.ts`); `localeDetection: false` (default italiano). Niente database clienti.

---

## 2. Albero del sito

URL effettive implementate (nota tecnica: il root layout Next deve vivere sotto `[locale]`,
quindi l'hub è una route localizzata e `/` fa redirect):

```
/                          → redirect 307 a /it/hub
/it/hub , /en/hub          → HUB  [NUOVO]
                             • selettore lingua IT / EN (rimane nell'hub)
                             • card "DISTRIBUTORE"  → /it  oppure  /en
                             • card "DEPOSITO"      → /it/deposito  oppure  /en/deposito

/it  ,  /en                → HOME DEL SITO BENZINAIO  (come le bozze + modifiche)
/it/contatti   /en/contacts
/it/chi-siamo  /en/about
/it/informazioni /en/info
/it/fatturazione /en/invoicing
/it/privacy-policy · /it/cookie-policy
/admin                     → prezzi auto/manuale (noindex)

/it/deposito , /en/deposito → PLACEHOLDER "Magazzino — da definire col cliente"
                              (solo link di ritorno all'hub; contenuti dopo)

/api/prices · /api/admin/* · /api/fatturazione/* · /api/health
```

### Come funziona l'hub
- Pagina **`app/page.tsx`** (senza prefisso lingua): grafica minima, due card grandi, **select IT/EN** in alto.
- La lingua scelta sull'hub viene salvata nel cookie `NEXT_LOCALE` e determina dove portano le due card. La selezione lingua **non fa uscire dall'hub**: cambia solo i testi dell'hub.
- Dall'hub si entra nel sito benzinaio `/it` (o `/en`): da lì in poi il sito ha header/footer/navigazione come le bozze, con le modifiche richieste.
- Il ritorno all'hub è disponibile via logo/header (`/`) in ogni pagina.

### Elementi trasversali del sito benzinaio
- `SiteHeader` — bianco, striscia giallo/verde, **logo ingrandito 64px**, link "Hub" per tornare alla scelta.
- `SiteFooter` — struttura bozza 1 ma **chiaro** (non nero) + social bozza 2 + badge **Servito / Self**.
- **Link al deposito** (per ora solo segnaletico): voce in header/footer + CTA discreta in home e contatti → `/deposito/{locale}`. I contenuti informativi completi del magazzino arrivano nella fase differita.

---

## 3. Mappa requisiti → sorgente → azione

| # | Richiesta del cliente | Bozza sorgente | Cosa si fa nel finale |
|---|---|---|---|
| 1 | Hub: selettore benzinaio/deposito + lingua | — | `app/page.tsx` nuovo, IT/EN + due card |
| 2 | Sito magazzino/deposito a sé | — | **Differito**: solo placeholder `/deposito/{locale}` e link |
| 3 | Deposito con info + mappa come benzinaio | bozza 3 | Differito (riutilizzeremo `StationMapCard`) |
| 4 | Home con info e mappa del deposito | bozza 3 | Differito |
| 5 | Link al deposito nelle pagine benzinaio | — | Voce header/footer + CTA in home/contatti (solo link) |
| 6 | Info deposito su tutto il sito | — | Per ora solo link/segnalazione; contenuti nella fase differita |
| 7 | Poche info pompe nel sito deposito | — | Differito |
| 8 | Prezzo manuale: orario aggiornato ogni 15 min | bozza 1/3 (override) | **Vedi §4** — timestamp di verifica rolling 15 min |
| 9 | Prezzo auto: controllo ogni 15 min da MIMIT | — | **Nuovo `MimitPriceProvider`**, cache `revalidate: 900` |
| 10 | Controlli campi fatturazione | bozza 1 (form) + bozza 4 (check) | Validazione zod doppia (client/server), P.IVA/CF/SDI/PEC/CAP, file, honeypot |
| 11 | Hero: titolo bozza 4 + prova logo | bozza 4 | `AnimatedTitle` con "Fai un pieno di risparmio." + variante con logo nell'hero (A/B) |
| 12 | Visualizzatore prezzi bozza 3 | **bozza 3** | `PriceTotem` + `lib/prices/*` da buono-3, riconnesso a MIMIT |
| 13 | Hero con foto sfondo | bozza 3 | `cervi-pensilina-insegna.jpg`, velo `asphalt/65` |
| 14 | Header bianco con striscia, logo grande | bozza 1 | Strisce green `#007A33` + gold `#E2BD08`, logo 48 → **64px** |
| 15 | "I nostri punti di forza" sezione | **bozza 1** | Sezione con 4 voci + icone + bordi verde/oro, copiata com'è |
| 16 | Mappe bozza 1 con foto pompa sfondo | **bozza 3** (già pronto) | `StationMapCard`: `<Image fill object-cover>` + Google Maps su click |
| 17 | Stesso prezzo anche per il servito | MIMIT (verificato) | Un solo prezzo per carburante + badge "Servito e Self — stesso prezzo" |
| 18 | Banner fatturazione con immagine bozza 3 | **bozza 3** | `umbria-sera.jpg` con velo `asphalt/75` |
| 19 | Footer bozza 1 non nero + social bozza 2 + servito/self | bozza 1 + bozza 2 | Struttura bozza 1 su fondo chiaro; icone FB/IG inline di bozza 2; badge served/self |
| 20 | Chi siamo bozza 2, stile bozza 1 | bozza 2 + bozza 1 | 3 `<details>` + galleria 5 foto (bozza2); token green/gold + font Plus Jakarta/IBM Plex (bozza1) |
| 21 | Informazioni bozza 4 | **bozza 4** | Pagina copiata (orari, pagamenti, tessera, fatturazione, FAQ) |
| 22 | Contatti bozza 3 + numeri a entrambe le pompe | **bozza 3** | Blocco tel/email ridisegnato; Umbria `02 2160 371`, Cervi `02 2160 3723`, urgenze `335 6499 203` |
| 23 | Fatturazione bozza 1 | **bozza 1** | Form nuovo/esistente copiati + controlli rafforzati |
| 24 | Hero base bozza 3 + font/animazioni bozza 4 | bozza 3 + bozza 4 | Base foto/velo/layout di bozza3; Bricolage Grotesque + Figtree, `AnimatedTitle`/`Fade`/`Reveal`/`WordHighlight` da bozza4 |

**Nota sui font:** il punto 24 chiede font/animazioni della bozza 4, quindi il display resta **Bricolage Grotesque** e il corpo **Figtree**; i font di bozza 1 (Plus Jakarta/IBM Plex) restano solo nello stile della pagina Chi siamo (punto 20), come richiesto.

---

## 4. Sistema prezzi — dettaglio tecnico

### Fonte MIMIT (verificata il 21/11/2026)
- CSV: `https://www.mimit.gov.it/images/exportCSV/prezzo_alle_8.csv` — separatore **`|`** dal 10/02/2026.
- Header: `idImpianto|descCarburante|prezzo|isSelf|dtComu`. `isSelf`: **0 = servito, 1 = self**.
- Impianti del cliente: **52478** Via Fratelli Cervi (self) e **42723** Via Umbria (servito).
- Rilevazione del 20/11/2026: entrambi **Benzina 1,738 €/l — Gasolio 2,099 €/l** → il requisito "stesso prezzo anche per il servito" è **vero nei dati MIMIT**.
- Il Ministero pubblica i prezzi in vigore alle 8:00 del giorno precedente: il controllo gira ogni 15 min, ma il valore cambia tipicamente una volta al giorno. **Da dichiarare in pagina senza promettere "tempo reale"** (il vecchio alVolante riportava gasolio 2,148: il cambio fonte cambia il numero mostrato).

### Logica
- `MimitPriceProvider` implementa l'interfaccia `PriceProvider` di buono-3: filtra i due ID, valida range 0,90–3,50 €/l, converte `dtComu` (dd/mm/yyyy hh:mm:ss, Europe/Rome) in ISO, preferisce il self e verifica l'uguaglianza con il servito → un solo prezzo + badge.
- Cache server `revalidate: 900` (15 min) + override admin con "Aggiorna ora" (bypass). `stale-while-error`: se MIMIT non risponde, ultimo valore valido + stato `stale` visibile in admin.
- Persistenza: Upstash Redis → fallback in memoria (nessun dato cliente).
- **Modalità manuale**: il gestore imposta il prezzo; l'etichetta "Verificato alle HH:MM" continua ad aggiornarsi ogni 15 min (timer server + clientside), distinta da "Impostato dal gestore alle HH:MM". *(Se preferisci mostrare solo il secondo orario, lo cambiamo.)*

---

## 5. Asset da copiare (nessuna immagine va generata)

Da **bozza 1**: `logo-outlet.png` e 6 foto `stations/*.jpg`.
Da **bozza 3**: `logo-outlet-carburanti.png`, `og-outlet-carburanti.jpg`, 6 foto `stations/*.jpg` (hero, mappe, banner serale).
Da **bozza 4**: 7 foto in `public/images/` (hero canopy, chi siamo, totem).
Da **bozza 2**: icone social FB/IG (SVG inline) e `brand/logo.png` (uguale alle altre).
Tutti in `public/images/` del nuovo progetto, con nomi univoci e un file `ASSETS.md` che riporta la provenienza.

---

## 6. Fatturazione

Base: form bozza 1 (nuovo cliente / già registrato). Aggiunte:
- Validazione zod condivisa client+server: P.IVA 11 cifre + checksum, CF 16 caratteri, SDI 7 alnum **oppure** PEC, CAP 5 cifre, provincia 2 lettere, targa+alimentazione abbinate, privacy obbligatoria.
- Controlli bozza 4: barra di avanzamento, errori per campo con `role="alert"`/`aria-invalid`, autocomplete, messaggi tradotti IT/EN.
- Anti-spam: honeypot, time-trap, rate limit, Turnstile (disattivato se manca la chiave), upload ≤3,8 MB totali con compressione lato client.
- Invio via Resend, **nessun dato cliente salvato su DB**.

---

## 7. Fasi di lavoro

| Fase | Contenuto | Verifica d'uscita |
|---|---|---|
| **F0 — Setup** | Creazione progetto Next 16, dipendenze, copia asset, token CSS, font | `npm run build` verde |
| **F1 — Hub + fondamenta** | Hub con IT/EN e due card; layout/i18n; header bianco+striscia+logo 64; footer chiaro+social; link deposito segnaletico | Hub → `/it` e `/en`; cambio lingua senza uscire dall'hub |
| **F2 — Prezzi** | `MimitPriceProvider`, cache 15 min, stale-while-error, `PriceTotem` bozza3, admin, badge servito=self | test parser CSV su dati reali; override → prezzo visibile; `/api/prices` |
| **F3 — Home benzinaio** | Hero ibrido (foto bozza3 + animazioni bozza4 + titolo bozza4 + prova logo), punti di forza bozza1, mappe con foto bozza3, banner fatturazione | screenshot desktop/mobile, 0 errori console |
| **F4 — Pagine benzinaio** | Contatti (bozza3 + numeri), chi siamo (bozza2 stile bozza1), informazioni (bozza4), fatturazione (bozza1+check) | test HTTP tutte le pagine IT/EN, form valido e invalido |
| **F5 — Finiture** | SEO/sitemap/robots/OG/JSON-LD, privacy/cookie, test, README con `.env.example` | `tsc`, `eslint`, `vitest`, `build`, checklist §8 |

**Fase differita (non ora):** progettazione e realizzazione del sito magazzino/deposito (`/deposito/{locale}`), con info, mappa e mini-blocco pompe. Per ora resta solo il placeholder raggiungibile dall'hub.

---

## 8. Verifica finale (checklist della parte benzinaio)

- [ ] `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build` — tutti verdi
- [ ] Hub: selettore IT/EN funzionante, due card, navigazione verso `/it`, `/en` e `/deposito/*`
- [ ] `/` → hub; `/it` → home benzinaio; ritorno all'hub da ogni pagina
- [ ] Link al deposito presente in header/footer/home/contatti (contenuti deposito ancora da definire)
- [ ] Header bianco con striscia e logo 64px; footer chiaro con FB/IG e badge Servito/Self
- [ ] Prezzi: MIMIT 1,738 / 2,099 con badge "stesso prezzo servito"; source MIMIT dichiarata
- [ ] Override manuale: prezzo e orario si aggiornano; ritorno ad auto ripristina MIMIT
- [ ] Mappa con foto della pompa + carico su click (privacy)
- [ ] Form fatturazione: campi obbligati, formati errati bloccati, upload, invio (dry-run senza API key)
- [ ] Nessun errore console; responsive 390 / 768 / 1440; `prefers-reduced-motion` rispettato

---

## 9. Punti aperti

1. **Orario in modalità manuale** — interpretazione del punto 8 (timestamp rolling 15 min) da confermare.
2. **Tempo di "verifica"** — dichiarare "prezzi comunicati dal gestore al MIMIT, aggiornamento giornaliero" invece di "tempo reale".
3. **Testo deposito** — per ora solo placeholder: il contenuto del magazzino si definisce nella fase differita.
4. **Numeri pompe** — Umbria `02 2160 371`, Cervi `02 2160 3723`, urgenze `335 6499 203` (dai contatti bozza 2/3); confermare l'accoppiamento.
5. **Variante logo nell'hero** — rimossa (variante ridondante, 27/11).

---

## 10. Aggiornamento 07/12/2026 — seconda tornata

| Tema | Stato |
|---|---|
| Prezzi | MIMIT confermato; totem ora dice `Verificato il gg/mm alle HH:MM`, bucket di verifica 3 ore; fetch automatico resta 15 min |
| Sedi | Via Umbria **sempre servito**, lun-ven 7:00-19:30, sab 8:00-13:30, domenica chiuso; Via Cervi **self 24/7 non presidiato**, anche domenica |
| Fatturazione | GPL rimosso: solo Benzina e Gasolio |
| Recensioni | Campi admin per 2 sedi, nessun pull automatico; totale e media ponderata sotto il totem |
| Deposito | One page al posto del placeholder; email `ordini@outletcarburanti.it`; testi `[DA FORNIRE DAL CLIENTE]` |
| Lingue | `it`, `en`, `sl`; selettore a bandiere SVG in header (rimosso dall'hub); traduzioni slovene automatiche segnalate come bozza |
| UI | Footer con foto + gradiente verde→giallo, menu glassmorphic, hero mobile con totem in alto, scroll-to-top globale |
| Eventi | Stesso KV dei prezzi, calendario admin, popup alertdialog una volta per sessione, barra rossa condizionata su tutto il sito tranne admin/privacy/cookie |
| Dominio | Register.it invariato; migrazione DNS rimandata fino a verifica account Vercel e disaccoppiamento abbonamento dominio/hosting |

I numeri di recensioni dei due link Google non sono stati recuperati (pagine non leggibili): i campi restano `[DA FORNIRE DAL CLIENTE]`.
