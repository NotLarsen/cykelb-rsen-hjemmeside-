# Designsystem

Alle tokens er defineret ét sted: `src/app/globals.css` under `@theme`. Ingen komponent
bruger en rå hex-værdi. Ændrer du et token her, ændrer hele sitet sig konsistent.

---

## 1. Visuel retning

**Nordisk markedsplads.** Rummelig, redaktionel og tilbageholdende. Varerne skal bære
farven — grænsefladen skal holde sig ude af vejen.

| Vi gør | Vi gør ikke |
| --- | --- |
| Varm råhvid baggrund, ikke klinisk `#fff` | Gradienter og glasmorfisme |
| 1 px varm streg som primær afgrænsning | Tunge skygger og svævende kort |
| Store billeder, stram typografi | Farvede badges på hver eneste egenskab |
| Bevægelse under 350 ms, kun ved interaktion | Animationer der markerer sig selv |

---

## 2. Farver

Paletten er bevidst lille. Farve er et signal, ikke dekoration.

### Flader og streger

| Token | Værdi | Bruges til |
| --- | --- | --- |
| `canvas` | `#faf9f7` | Sidens baggrund — varm råhvid |
| `surface` | `#ffffff` | Kort, paneler, skiftende sektionsbånd |
| `surface-sunken` | `#f2f0ec` | Billedpladser, hover, skeletter |
| `surface-inverse` | `#16191c` | Mørke sektioner (salg) |
| `line` | `#e6e2db` | Standardstreg |
| `line-strong` | `#d3cec5` | Inputfelter, kontroller |

### Tekst

Alle tre niveauer klarer 4,5:1 mod både `canvas` og `surface`. Tertiær tekst er
læsbar information, ikke pynt.

| Token | Værdi | Kontrast mod canvas |
| --- | --- | --- |
| `ink` | `#16191c` | 16,2:1 |
| `ink-muted` | `#5b6570` | 5,6:1 |
| `ink-subtle` | `#6b737e` | 4,6:1 |

### Brand og signaler

| Token | Værdi | Regel |
| --- | --- | --- |
| `brand` | `#134e3a` — dyb fyrregrøn | Primære handlinger, links, aktive tilstande |
| `accent` | `#a3491a` — terrakotta | **Kun** værdisignaler: prisnedsættelse, gode fund |
| `positive` | `#256b48` | **Kun** forhandlergaranti og bekræftelser |
| `caution` | `#8a5d0d` | Advarsler der ikke blokerer |
| `critical` | `#a32c22` | Fejl, fjern favorit |

Den dybe grønne er valgt bevidst: den signalerer troværdighed og natur, og den adskiller
Cykelbørsen fra det blå og røde som alle andre danske markedspladser bruger.

**Badge-reglen:** de fleste badges er neutrale. At farvelægge hver egenskab er præcis
det, der får annoncesites til at se billige ud. Kun to ting får farve, fordi kun de to
ting ændrer en beslutning: forhandlergaranti (grøn) og nedsat pris (terrakotta).

---

## 3. Typografi

**Instrument Sans** til overskrifter, **Inter** til brødtekst og grænseflade. Begge
hentes kun i `latin`-subsettet — æ, ø og å ligger i Latin-1.

Skalaen er flydende via `clamp()`, og linjehøjde, knibning og vægt følger med
størrelsen. En overskrift kan derfor ikke sættes forkert ved et uheld.

| Token | Størrelse | Bruges til |
| --- | --- | --- |
| `text-display` | 44 → 72 px | Kun hero og `/saelg` |
| `text-h1` | 32 → 48 px | Sidens overskrift, én pr. side |
| `text-h2` | 24 → 34 px | Sektionsoverskrifter |
| `text-h3` | 19 → 22 px | Kortoverskrifter, undersektioner |
| `text-h4` | 17 px | Kompakte kortoverskrifter, felt-labels |
| `text-body-lg` | 17 px | Manchetter, artikeltekst |
| `text-body` | 15 px | Standard |
| `text-small` | 13 px | Metadata, hjælpetekst |
| `text-label` | 11 px, versaler, 0,09 em | Øjenbryn, kolonneoverskrifter |
| `text-price` | 22 px | Priser på kort |

Alt der viser tal — priser, antal, afstande, specifikationer — får `data-numeric`,
som slår tabulære cifre til så tallene ikke hopper mellem tilstande.

---

## 4. Spacing, radius og skygge

Spacing følger Tailwinds 4 px-skala. Sektioner bruger `--spacing-section`
(`clamp(3.5rem, 2rem + 6vw, 6.5rem)`), så rytmen skalerer med viewporten i stedet for at
skifte i trin.

| Radius | Værdi | Bruges til |
| --- | --- | --- |
| `xs` | 6 px | Badges, fokusringe |
| `sm` | 8 px | Chips, små kontroller |
| `md` | 12 px | Knapper, inputfelter |
| `lg` | 16 px | Paneler, mindre kort |
| `xl` | 22 px | Annoncekort |
| `2xl` | 28 px | Store flader, herobilledet |

Skygger er svage med vilje. Dybden kommer fra den varme 1 px-streg, ikke fra glød.
`shadow-card` bruges kun ved hover; `shadow-overlay` kun til dialoger.

---

## 5. Komponenter

| Komponent | Fil | Noter |
| --- | --- | --- |
| Button / ButtonLink / IconButton | `ui/button.tsx` | Fem varianter, fire størrelser. `icon` er 44 px uden vandret padding. |
| Input / Select / CheckboxRow / ChoiceCard | `ui/field.tsx` | Alle med label, alle med synlig fokusring |
| Badge | `ui/badge.tsx` | Seks toner, neutral er standard |
| Modal / Sheet | `ui/dialog.tsx` | Bygget på `<dialog>` |
| Skeleton | `ui/skeleton.tsx` | Matcher kortets layout præcist, så intet hopper |
| EmptyState | `ui/empty-state.tsx` | Har altid mindst én vej videre |
| Breadcrumbs | `ui/breadcrumbs.tsx` | Genererer også strukturdata |
| BicycleCard | `bike/bicycle-card.tsx` | `default` · `compact` · `featured` |
| BikeImage | `bike/bike-image.tsx` | Parametrisk tegning, fire beskæringer |
| DealerCard | `dealer/dealer-card.tsx` | Monogram, by, lager, garanti |
| FilterPanel | `marketplace/filter-panel.tsx` | Progressiv visning + optimistisk tilstand |

### BicycleCard — hierarkiet er fastlåst

1. **Billede** — det eneste der reelt afgør et klik
2. **Hvad det er** — mærke og model
3. **Hvad det koster** — pris, med tidligere pris hvis den er sat ned
4. **Kategori · størrelse · stand**
5. **Sted · sælgertype · garanti · alder**

Alt andet hører hjemme på annoncesiden. Hvert felt på et kort skal fortjene sin plads
ved at hjælpe brugeren med at beslutte, om annoncen er værd at åbne.

---

## 6. Bevægelse

| Interaktion | Varighed |
| --- | --- |
| Billedzoom på kort | 500 ms |
| Farve- og kantskift | 150 ms |
| Bundark ind | 280 ms |
| Favorit-puls | 340 ms |
| Sidefade ved filtrering | 200 ms |

Alt bruger `--ease-out-soft`. Under `prefers-reduced-motion: reduce` sættes samtlige
animationer og overgange til 0,001 ms. Sitet skal føles hurtigt, ikke animeret.

---

## 7. Tilgængelighed — de faste regler

- Én `<h1>` pr. side; overskrifter springer aldrig et niveau over
- Alle trykflader mindst 44 × 44 px
- Fokusring: 2 px `--color-focus`, 2 px offset, aldrig fjernet — kun skjult for mus via `:focus-visible`
- Ikoner er altid dekorative; det tilgængelige navn ligger på kontrollen
- Dialoger bruger `<dialog>` + `showModal()` — fokusfælde og Escape kommer fra platformen
- Vælg-tilstand meldes med `aria-pressed`, ikke med en skiftende etiket
- Resultatantal er `aria-live="polite"`, så filtrering annonceres
- Alle formularfelter har en rigtig `<label>`, også når den er visuelt skjult

---

## 8. Progressiv visning af filtre

Grundfiltre vises altid: pris, cykeltype, mærke, stelstørrelse, stand, sted, sælger.

Ekstra filtre optræder først når kategorien er snæver nok til at de betyder noget —
én valgt kategori giver hele dens sæt, to valgte giver fællesmængden.

| Kategori | Ekstra filtre |
| --- | --- |
| Elcykel | Motorplacering, motormærke, batteri, gearsystem, bremser |
| Racercykel | Gruppesæt, stelmateriale, bremser, vægt |
| Gravel | Gruppesæt, stelmateriale, dækbredde, bremser, vægt |
| Mountainbike | Affjedring, hjulstørrelse, gearsystem, bremser, stelmateriale, vægt |
| Citybike | Gearsystem, bremser, tilbehør |
| Ladcykel | Antal hjul, børnesæder, motor, batteri, bremser |
| Børnecykel | Hjulstørrelse, bremser, gearsystem |
