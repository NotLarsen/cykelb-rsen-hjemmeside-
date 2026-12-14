# KITCLUB – Animationer, transitions og teknisk oversigt

Alle animationer er **ægte PowerPoint-animationer** skrevet direkte i filens XML (`<p:timing>`), og alle er **klikstyrede** (ingen automatisk afspilning, ingen lyd). Inden for ét klik kan flere elementer komme frem kort efter hinanden (forsinkelse 0,1–1,9 sek.), men intet starter uden et klik.

Overgange: **Morph** (PowerPoint 2019 / Microsoft 365) med automatisk fallback til *Fade* i ældre versioner. Morph-forbindelser er lavet med `!!`-navngivne objekter (`!!room`, `!!desktop`, `!!dbar`, `!!title`, `!!kicker`), som PowerPoint matcher på tværs af slides.

| # | Slide | Overgang ind | Klik | Hvad sker der |
|---|---|---|---|---|
| 1 | Fodboldhistorie. På bøjle. | Fade | 2 | Start: mørkt omklædningsrum, kun lampen lyser. **Klik 1:** lyset tændes (fade 1,6 s), KITCLUB-logoet zoomer diskret ind, tagline og spørgsmål toner frem. **Klik 2:** navn og eksamen. |
| 2 | Problemet er tillid – ikke udvalg | **Morph** | 3 | Kameraet zoomer ind på Argentina-trøjen. **Klik 1:** købersiden + Peters citat. **Klik 2:** sælgersiden + Sørens citat. **Klik 3:** "DERFOR …"-konklusionen. |
| 3 | Eget lager – ikke en markedsplads | Fade | 2 | **Klik 1:** de fire etiketter hænges op på stangen efter hinanden (wipe ned + fade). **Klik 2:** Hvorfor (EFU) · Afvejning · Position. |
| 4 | Trøjerne skal sælge stemningen (desktop) | **Morph** | 1 | Webshop-screenshottet fra etiket 4 vokser op til stor desktopvisning. **Klik 1:** markør og forklaring for lighed, nærhed og hierarki kommer frem efter hinanden. |
| 5 | Trøjerne skal sælge stemningen (mobil) | **Morph** | 2 | Desktop skrumper, mobilen kommer frem. **Klik 1:** refleksionen fra brugertesten + "virker". **Klik 2:** næste skridt. |
| 6 | Shopify – så min tid går til trøjerne | Fade | 3 | **Klik 1:** hvorfor Shopify + afvejning. **Klik 2:** egen kode (frontend-lag, Shopify-flow, kodeudsnit). **Klik 3:** testordre #1001 + næste skridt. |
| 7 | Kan det betale sig? | Fade | 3 | **Klik 1:** beregningen bygges linje for linje (819 → 210,97). **Klik 2:** 211 kr. → 95 kr. → 16.633 kr. tændes efter hinanden på scoreboardet. **Klik 3:** følsomhed + "DERFOR er samlekøb min strategi". |
| 8 | Første fløjt – hvorfor jeg starter småt | Fade | 4 | **Klik 1:** de tre faser efter hinanden. **Klik 2:** teori + perspektiv. **Klik 3:** konklusion. **Klik 4:** omklædningsrummet tænder igen – "HISTORIEN FORTSÆTTER." + KITCLUB + klikbart link til webshoppen. |
| 9 | Bilagsarkiv (oversigt) | Fade | – | Klikbare kort til B1–B12. Nås ved at klikke videre efter slide 8 eller via "Arkiv ›" nederst til højre på afslutningsbilledet. |
| 10–21 | B1–B12 backup | Fade | – | **Skjulte slides** – springes over i diasshowet og åbnes kun via links. "‹ Arkiv" øverst til højre fører tilbage til oversigten. |

I alt 20 klik i oplægget (før 30).

Slide 4 og 5 er ét emne (slide "04 / 07") delt i to trin, så Morph kan transformere desktop til mobil. Der er derfor 7 primære emner fordelt på 8 fysiske slides.

## Effekttyper brugt
- **Fade** (presetID 10) – overskrifter, citater, etiketter.
- **Fade + glid op** (Ascend, presetID 42, 3 % bevægelse) – punkter og tekstblokke.
- **Diskret zoom** (presetID 53, fra 85 % til 100 % + fade) – logo, markører, nøgletal, testordre.
- **Wipe** (presetID 22) – etiketter fra stangen og beregningslinjer.

Ingen hoppende, roterende eller flyvende effekter. Varigheder 0,3–1,6 sek.

## Teknisk kontrol udført
- Filen består OOXML-skemavalidering (`validate.py`: All validations PASSED).
- Åbnet og renderet i LibreOffice og python-pptx; alle slides gennemgået visuelt for overlap og læsbarhed.
- Skjulte slides bekræftet: diasshowet viser 9 slides, arkivets 12 slides vises kun via links.
- Alle billeder er indlejret i filen – ingen eksterne links (bortset fra det bevidste link til webshoppen).
- **Ikke testet her:** selve afspilningen af Morph og animationer i Microsoft PowerPoint (findes ikke i dette miljø). Kør diasshowet én gang igennem i PowerPoint før eksamen. Hvis din PowerPoint er ældre end 2019, vises Morph-overgangene automatisk som Fade.

## Skrifttyper
Cambria (overskrifter), Calibri (brødtekst), Courier New (kode) – alle følger med Microsoft Office, så layoutet holder på eksamenscomputeren.

## Billedkilder
- `room.jpg` / `room_dark.jpg`: beskæring og farvekorrektion af rapportens forsidebillede – **AI-genereret stemningsbillede** (OpenAI, 2026a). Mærket på slides.
- `wordmark.png`: KITCLUB-logoet udtrukket fra rapportens forside.
- `desktop.jpg`, `mobile.jpg`: faktiske screenshots af webshoppen (rapporten s. 21, bilag 5). Stemningsbilledet i webshoppens hero er AI-genereret og mærket på siden.
- `order_crop.jpg`: faktisk screenshot af testordre #1001 i Shopify Admin (bilag 4).
- `code_liquid.jpg`, `code_css.jpg`: kodeudsnit fra bilag 5.
- `bg_*.jpg`, `grad_*.png`: programmatisk genererede teksturer og toninger (ingen AI, ingen fotos).

## Genbygning
`kildekode/prep.py` (billeder) → `kildekode/build.js` (pptxgenjs) → `kildekode/post.py` (animationer, Morph, skjulte slides).
