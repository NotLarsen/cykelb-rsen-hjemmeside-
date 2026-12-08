# KITCLUB – Animationer, transitions og teknisk oversigt

Alle animationer er **ægte PowerPoint-animationer** skrevet direkte i filens XML (`<p:timing>`), og alle er **klikstyrede** (ingen automatisk afspilning, ingen lyd). Inden for ét klik kan flere elementer komme frem kort efter hinanden (forsinkelse 0,1–1,9 sek.), men intet starter uden et klik.

Overgange: **Morph** (PowerPoint 2019 / Microsoft 365) med automatisk fallback til *Fade* i ældre versioner. Morph-forbindelser er lavet med `!!`-navngivne objekter (`!!room`, `!!desktop`, `!!dbar`, `!!title`, `!!kicker`), som PowerPoint matcher på tværs af slides.

| # | Slide | Overgang ind | Klik | Hvad sker der |
|---|---|---|---|---|
| 1 | Fodboldhistorie. På bøjle. | Fade | 2 | Start: mørkt omklædningsrum, kun lampen lyser. **Klik 1:** lyset tændes (fade 1,6 s), KITCLUB-logoet zoomer diskret ind, tagline og spørgsmål toner frem. **Klik 2:** navn og eksamen. |
| 2 | Hvorfor KITCLUB? | **Morph** | 3 | Kameraet zoomer ind på Argentina-trøjen (samme billede, større og forskudt). **Klik 1:** købersiden (overskrift + 3 punkter, glider op én ad gangen). **Klik 2:** sælgersiden. **Klik 3:** de to interviewcitater. |
| 3 | Fra privat samling til webshop | Fade | 5 | **Klik 1–4:** de fire etiketter hænges op på messingstangen én ad gangen (wipe ned + fade). Etiket 4 viser det rigtige webshop-screenshot. **Klik 5:** EFU, indkøb og konkurrence. |
| 4 | En digital fodboldoplevelse (desktop) | **Morph** | 3 | Webshop-screenshottet fra etiket 4 vokser op til stor desktopvisning. **Klik 1–3:** nummererede markører på screenshottet + forklaring af lighed, nærhed og visuelt hierarki. |
| 5 | En digital fodboldoplevelse (mobil) | **Morph** | 2 | Desktopvisningen skrumper til venstre, og mobilen kommer frem (desktop → mobil). **Klik 1:** implementeret. **Klik 2:** identificerede forbedringer + Kaspers citat. |
| 6 | Teknologien bag | **Morph** | 3 | Webshoppen glider op i hjørnet som "butikken". **Klik 1:** frontend-lag (HTML, CSS, Liquid, JS) + kodeudsnit (wipe). **Klik 2:** Shopify-flowet Produkter › Lager › Kurv › Checkout › Ordrer, ét ad gangen. **Klik 3:** testordre #1001. |
| 7 | Kan det betale sig? | Fade | 5 | **Klik 1:** beregningen bygges linje for linje (819 → 210,97). **Klik 2:** 211 kr. **Klik 3:** 95 kr. **Klik 4:** 16.633 kr. **Klik 5:** følsomhed (66 / 95 / 105 kr./t) + forbehold. |
| 8 | Første fløjt | Fade | 5 | **Klik 1–3:** fase 1, 2 og 3. **Klik 4:** teori (IMAN, affordable loss, bootstrapping) + konklusion. **Klik 5:** omklædningsrummet tænder igen – "HISTORIEN FORTSÆTTER." + KITCLUB + klikbart link til webshoppen. |
| 9 | Bilagsarkiv (oversigt) | Fade | – | Klikbare kort til B1–B12. Nås ved at klikke videre efter slide 8 eller via "Arkiv ›" nederst til højre på afslutningsbilledet. |
| 10–21 | B1–B12 backup | Fade | – | **Skjulte slides** – springes over i diasshowet og åbnes kun via links. "‹ Arkiv" øverst til højre fører tilbage til oversigten. |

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
