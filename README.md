# Cykelbørsen — designkoncept

Et gennemarbejdet redesign af **Cykelbørsen.dk**, bygget som en fungerende prototype
frem for en mockup. Alle sider virker: søgning, filtrering, cykelguide, favoritter,
gemte søgninger og annonceoprettelse.

> **Hvad er det her ikke?** Det er ikke en tilretning af det nuværende site. Det er et
> forslag til hvad Cykelbørsen kunne være: en markedsplads der også hjælper med valget.

---

## Kom i gang

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run lint
```

Ingen miljøvariabler, ingen backend, ingen eksterne kald. Prototypen kører offline.

---

## Dokumentation

| Dokument | Indhold |
| --- | --- |
| [`docs/AUDIT.md`](docs/AUDIT.md) | Analyse af det nuværende site, problemer, produktkoncept og informationsarkitektur |
| [`docs/DESIGN.md`](docs/DESIGN.md) | Designsystem: farver, typografi, spacing, komponenter og de regler der styrer dem |

---

## Sider

| Rute | Hvad den gør |
| --- | --- |
| `/` | Discovery-forside — søgning, cykelguide, brugsscenarier, udvalgte, nær dig, nyt, gode fund, tryghed, forhandlere, salg, guider |
| `/find-cykel` | Cykelguiden: fire spørgsmål → konkrete annoncer med begrundelse |
| `/cykler` | Markedsplads med fuld filtrering, URL-synkroniseret |
| `/cykler/[kategori]` | Syv indekserbare kategorisider med redaktionel tekst |
| `/cykel/[slug]` | Annoncedetalje med galleri, specifikationer, størrelsesvejledning og sælger |
| `/forhandlere` · `/forhandlere/[slug]` | Forhandleroversigt og butiksprofil |
| `/saelg` · `/saelg/opret` | Salgsflow i tre trin |
| `/guide` · `/guide/[slug]` | Købsguider |
| `/favoritter` | Favoritter, gemte søgninger og «set for nylig» |

---

## Sådan er det bygget

**Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4.** Ingen andre
runtime-afhængigheder — ikke ét UI-bibliotek, ikke én ikonpakke.

### Arkitekturens tre principper

**1. Filtertilstand bor i URL'en, ikke i React.**
`src/lib/url-query.ts` oversætter begge veje mellem `?kategori=gravelcykler&maxpris=20000`
og et `BikeQuery`-objekt. Det gør enhver visning delbar, bogmærkbar og korrekt ved
tilbage-knappen — og «gem denne søgning» bliver til at gemme en query-streng.

**2. Resultaterne renderes på serveren, kun kontrollerne er klient-kode.**
Markedspladsen henter og facetterer på serveren for den aktuelle URL. Filterpanelet er
en klientkomponent der navigerer. Det holder JavaScript nede og gør hver filtreret
visning server-renderet. Afkrydsningsfelter bruger `useOptimistic`, så et flueben
registreres med det samme i stedet for at vente på serveren.

**3. Ét datalag som eneste grænseflade.**
Al inventar læses gennem `src/lib/repository.ts`. Mock-genereringen ligger i
`src/lib/data/` og kan udskiftes med et rigtigt API uden at røre en eneste komponent.

```
src/
  app/                     ruter (App Router)
  components/
    bike/                  BicycleCard, BikeImage, galleri, specifikationer, handlinger
    marketplace/           filterpanel, værktøjslinje, resultater
    home/ finder/ dealer/  sektionsspecifikke komponenter
    ui/                    designsystemets primitiver
    layout/                header, footer, navigation
  lib/
    types.ts               domænemodellen
    repository.ts          ENESTE grænseflade til data — udskift denne ved rigtig backend
    url-query.ts           URL ⇄ BikeQuery
    finder.ts              anbefalingslogikken bag cykelguiden
    storage.ts             favoritter, gemte søgninger, set for nylig
    data/                  mock-katalog, generator, forhandlere, guider, steder
```

---

## Data

96 annoncer genereres deterministisk fra et katalog over rigtige cykelmodeller med
realistiske danske priser (`src/lib/data/catalog.ts`). Samme inventar hver gang —
det betyder ens server- og klientrendering, og at en demo ser ens ud to gange i træk.

Forhandlere er opdigtede. Cykelmærker og modelnavne er rigtige, priserne er plausible.

**Billeder.** Prototypen har ikke et fotobibliotek, og en markedsplads uden billeder er
ikke en markedsplads. Hver annonce tegnes derfor som en parametrisk sideprofil:
rigtig geometri pr. kategori, sælgerens farve og kategorispecifikt udstyr — affjedring,
batteri, ladkasse, kædeskjul. Galleriet på annoncesiden beskærer den samme tegning fire
gange, så hver annonce får «flere fotos» uden et eneste ekstra aktiv.
Udskiftning med rigtige fotos er at erstatte `BikeImage` med `<Image>`; kort- og
galleri-API'et er det samme.

---

## Kvalitet

Målt på den byggede prototype, ikke på ambitioner.

**Tilgængelighed.** axe-core kører rent (WCAG 2.1 A + AA) på alle sider, inkl. åben
søgeoverlay, filterpanel som bundark og cykelguidens resultat. Overlays er bygget på
`<dialog>`, så fokusfælde, fokus-tilbagelevering og Escape kommer fra platformen.
Søgefeltet følger ARIA-combobox-mønsteret med piletaster og `aria-activedescendant`.
Alle tre tekstniveauer klarer 4,5:1. Alle trykflader er mindst 44 px.
`prefers-reduced-motion` slår al animation fra.

**Responsivt.** Ingen vandret overløb fra 320 px til 1440 px på nogen side.

**Performance** (produktionsbuild, forsiden): 74 kB HTML, 160 kB JS, 64 kB fonte
— CLS 0, LCP under 400 ms lokalt. Fontene bruger kun `latin`-subsettet (æ, ø og å
ligger i Latin-1), og hjulene defineres én gang pr. cykel og instansieres med `<use>`.

**SEO.** Én `h1` pr. side, Product/Offer-, Breadcrumb-, Organization- og FAQ-strukturdata,
sitemap og syv indekserbare kategorisider. Filterkombinationer er bevidst holdt ude af
indekset.

---

## Hvad der bevidst ikke påstås

Der er ingen køberbeskyttelse, betalingsgaranti eller «20 % under markedspris» nogen
steder på sitet. «Gode fund» bygger udelukkende på to målbare signaler: sælgeren har sat
prisen ned, eller prisen ligger under medianen for samme kategori og stand i datasættet
— og kortet fortæller hvilken af delene der gælder. Forhandlergaranti vises kun hvor
forhandleren faktisk har angivet en.

Baggrunden står i [`docs/AUDIT.md`](docs/AUDIT.md), afsnit 6.
