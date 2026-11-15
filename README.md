# Kabin ve Sağlık — Cabin & Health

A small offline web prototype for astronauts. When a crew member reports a symptom or an emergency, it shows the next suggested step. It also displays the cabin environment from a built-in simulator.

> **Prototype only.** This is a hackathon project. It is not a medical device, has not been medically reviewed, and has not been tested with real users. Cabin data is simulated, and personal measurements are typed in by hand.

## What it does

- **Cabin dashboard:** five simulated readings (cabin pressure, ppO₂, ppCO₂, humidity, temperature), the data-stream status, active alerts and their history.
- **Report a problem:** a short guided flow. It starts with four emergency checks, then lets the user pick symptoms (27 symptoms in 8 groups) and asks only the questions needed.
- **Urgent first:** when an urgent condition is met, the urgent steps appear immediately, before any other question or measurement.
- **One step at a time:** the result screen shows a single "Do now" step with *Done* / *Couldn't* buttons. Further steps, reasons and cabin context are in collapsible sections.
- **Personal measurements:** six manual readings (pulse, SpO₂, blood pressure, temperature, respiratory rate, blood glucose), entered on an on-screen keypad. A new reading can change the suggested steps.
- **Follow-up:** answers can be edited, each report keeps its history of evaluations, and reminders (for example a 15-minute glucose recheck) run on the simulation clock.
- **Turkish and English**, light and dark mode, and a phone-width layout.

All decisions come from fixed local rules. The app uses no AI and no network at runtime. AI tools were used during research and development.

## Quick start

Requirements: [Node.js](https://nodejs.org/) (any recent version). Nothing else needs to be installed; there are no dependencies and no `npm install`.

```bash
node serve.mjs
```

Open <http://localhost:8080>. Use the **TR | EN** button in the top bar to switch language.

The server serves the `app/` folder only and blocks all network connections from the page (`connect-src 'none'`). Reports are saved in the browser's `localStorage` on the same machine.

### Two-minute demo

1. Open the dashboard. Note the "simulation data" label.
2. Tap **Sorun bildir / Report a problem** → **No emergency** → **Dizziness** → answer the danger signs.
3. On the result screen, enter a blood glucose of **60 mg/dL** and confirm that the person is awake and can swallow. The step "Low blood sugar — first aid" (`G03`) appears.
4. Mark the first step **Done**. The 10- and 15-minute reminders start. At ×60 speed they arrive in seconds.
5. Answer "no improvement" to escalate (`G_NOIMP`), or change "can swallow" to **No** to see the oral steps switch off (`G04`).
6. Open the **Simulator** page and run **Pressure drop** to watch cabin alerts open and then close during recovery.

## How it works

```
sim.js ──► cabin.js ──► dashboard and cabin alerts
                │
                ▼  (snapshot attached when a report starts)
user answers + measurements ──► engine.js + rules.js ──► urgent steps, "Do now", measurements, reminders
                                                │
                                       store.js (localStorage)
```

- **`sim.js`** generates one cabin reading per second through a replaceable `CM_SOURCE` interface. The scenario name is never used by any rule.
- **`cabin.js`** evaluates the cabin: pressure range, inspired oxygen (PᵢO₂), the one-hour CO₂ average, comfort ranges, and stale data.
- **`engine.js`** evaluates a report with fixed rules from **`rules.js`**. Answering "Not sure" is never treated as "No", and a missing value is never treated as zero or normal. After a low glucose reading, food and drink steps stay marked "condition not verified" until alertness and safe swallowing are confirmed.
- **`app.js`** renders the screens. **`store.js`** saves every change and shows an error instead of claiming success when saving fails.

## Where the rules come from

| Area | Source used |
|---|---|
| Symptom cards and steps | Project research spreadsheet `Astronot_Sagligi_Cevrimdisi_Eylem_Kartlari1.xlsx` (first aid guidance from AHA, NHS, CDC, Red Cross, ERC and others) |
| Which personal measurement to ask for | `Astronot_Sagligi_Olcum_Haritasi.xlsx` |
| Possible links between a symptom and cabin conditions (shown as context only, not as a cause) | `Astronot_Sagligi_Belirti_Olcum.xlsx` |
| Personal measurement thresholds | `Kisisel_Olcumler_Referans_ve_Kurallar.xlsx` (AHA, NIDDK, ADA, MedlinePlus, FDA, NHS) |
| Cabin pressure `34.5 < P ≤ 103 kPa`, PᵢO₂ limits, CO₂ ≤ 3 mmHg (1-hour average), comfort 20–25 °C / 30–60 %RH | NASA-STD-3001 Vol. 2 Rev. F (excerpts in `data/sources/`) |

Every rule in `rules.js` carries an internal `src` quote, and the tests check that each quote appears word for word in its source. Choices that are not in any source, such as question order, the 95 % data-coverage threshold, simulator scenarios, and the 5-second stale-data timeout, are marked as team design decisions. The full source table is in [`APP_DOCUMENTATION.md`](APP_DOCUMENTATION.md) §6.

## Tests

```bash
node tools/test.mjs
```

Last run (15 Nov 2026, rules `rules-2026-11-15.4`): **19,863 assertions passed, 0 failed**. These are assertions, not medical cases. The tests cover source quotes, exact thresholds, "not sure" handling, missing data, multiple symptoms, CO₂/PᵢO₂ averaging, the simulator, and English coverage. The simulator test deliberately feeds a broken state, so a printed `TypeError` stack trace is expected.

Other tools:

| Command | Purpose |
|---|---|
| `python3 -I tools/extract.py .` | Regenerates `data/reference.json` and `app/js/data/reference.js` from the Excel files |
| `node tools/gen-questions.mjs > docs/Soru_Listesi.md` | Question list for review |
| `node tools/gen-plain.mjs > docs/Sadelestirme_Listesi.md` | Before/after list of the simplified Turkish wording |

## Known limitations

- Cabin data is simulated; no real sensors are connected.
- Medical thresholds come mostly from ground-based first aid and medicine, not from approved spaceflight protocols. Microgravity techniques (for example CPR) are not covered.
- The medical content and the translations have not been reviewed by a specialist.
- Not implemented: the full combined temperature/humidity comfort zone, time limits for high-oxygen exposure, and notifications while the app is closed.
- Reminders use the simulation clock so the demo runs quickly; a real deployment would use real time.

## Project layout

```
app/                    the web app (index.html, css/, js/)
  js/data/rules.js      questions, rules and source quotes
  js/data/reference.js  data extracted from the Excel files
  js/i18n/              Turkish and English text
data/reference.json     the same reference data as JSON, with file/sheet/row and SHA-256 per source
data/sources/           verbatim NASA-STD-3001 excerpts used by the rules
docs/                   status report, question list, wording list (Arabic / Turkish)
tools/                  extraction, tests, document generators
*.xlsx, Kabin_Olcumleri_ve_Simulasyon.md   research source files
APP_DOCUMENTATION.md    full documentation (Arabic)
Project_Report_AR.md    project report draft (Arabic)
serve.mjs               zero-dependency local server
```

Development notes (Arabic): `CLAUDE_BUILD_REFERENCE.md` is the build specification, `Claude_Corrections_Research_AR.md` is the research review, and `CORRECTIONS_RESULT.md` records the corrections that were applied.
