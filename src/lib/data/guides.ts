import type { Guide } from "@/lib/types";

/**
 * Buying guides. These exist to answer the questions that actually stop people
 * from buying — not to pad the site with content.
 */
export const guides: Guide[] = [
  {
    slug: "hvilken-cykeltype-passer-til-dig",
    title: "Hvilken cykeltype passer til dig?",
    excerpt:
      "Fem minutters læsning der sparer dig for at købe den forkerte cykel. Vi tager udgangspunkt i hvad du skal bruge den til — ikke i hvad den hedder.",
    minutes: 5,
    topic: "Kom i gang",
    related: ["citybikes", "gravelcykler", "elcykler"],
    body: [
      {
        heading: "Start med afstanden, ikke kategorien",
        paragraphs: [
          "Den mest almindelige fejl er at vælge cykeltype først. Start i stedet med tre tal: hvor langt du kører på en typisk tur, hvor mange gange om ugen, og hvor meget du skal have med.",
          "Under 5 km et par gange om ugen? Så er en enkel bycykel med navgear næsten altid det rigtige. Over 15 km hver vej? Så begynder en elcykel eller en let hybrid at give mening — ikke fordi du ikke kan, men fordi du ellers holder op med at gøre det.",
        ],
      },
      {
        heading: "De fem typer, kort fortalt",
        paragraphs: [
          "Kategorierne på markedspladsen dækker over reelle forskelle i geometri, dæk og udstyr:",
        ],
        list: [
          "Citybike — opret siddestilling, skærme, lys og typisk navgear. Til hverdagen.",
          "Elcykel — som ovenstående, men med motor. Gør bakker og modvind irrelevante.",
          "Gravelcykel — racerstyr, brede dæk. Den mest alsidige cykel du kan eje.",
          "Racercykel — bygget til fart på asfalt. Hurtig, men uden plads til bagage.",
          "Mountainbike — affjedring og knoldede dæk. Kun værd at købe hvis du kører i skoven.",
        ],
      },
      {
        heading: "Køb ikke mere cykel end du bruger",
        paragraphs: [
          "En fuldaffjedret mountainbike til 25.000 kr. er ikke bedre end en hardtail til 8.000 kr., hvis du kører på grusstier. Den er tungere, dyrere at vedligeholde og langsommere.",
          "Den samme regel gælder gruppesæt: Shimano 105 skifter fint. At gå op i Ultegra giver mindre i hverdagen end at bruge de samme penge på gode dæk og et ordentligt bikefit.",
        ],
      },
      {
        heading: "Hvis du er i tvivl",
        paragraphs: [
          "Vælg det mest alsidige. En gravelcykel eller en let hybrid kan bruges til pendling, weekendture og lidt grus. Det er sværere at fortryde end en specialiseret cykel.",
        ],
      },
    ],
  },
  {
    slug: "saadan-finder-du-den-rigtige-stelstoerrelse",
    title: "Sådan finder du den rigtige stelstørrelse",
    excerpt:
      "Størrelsen er det eneste ved en brugt cykel du ikke kan ændre bagefter. Her er hvordan du rammer rigtigt uden at kunne prøve den.",
    minutes: 4,
    topic: "Størrelse",
    body: [
      {
        heading: "Højde er et udgangspunkt, ikke et facit",
        paragraphs: [
          "De fleste cykler sælges efter rytterhøjde, og det er et fornuftigt sted at starte. Men to personer på 178 cm kan have 8 cm forskel i benlængde, og det er benlængden der bestemmer sadelhøjden.",
          "Mål din skridtlængde: stå med ryggen mod en væg uden sko, klem en bog op mellem benene som en sadel, og mål fra gulv til bogens overkant.",
        ],
      },
      {
        heading: "Vejledende størrelser",
        paragraphs: [
          "Racer- og gravelcykler måles i centimeter, mountainbikes typisk i S/M/L, og børnecykler i hjulstørrelse. Som tommelfingerregel:",
        ],
        list: [
          "165–172 cm → 52 cm racer / S mountainbike",
          "170–177 cm → 54 cm racer / M mountainbike",
          "175–182 cm → 56 cm racer / M–L mountainbike",
          "180–187 cm → 58 cm racer / L mountainbike",
          "Børn: 16\" til 4–6 år, 20\" til 5–8 år, 24\" til 8–11 år",
        ],
      },
      {
        heading: "Er du imellem to størrelser?",
        paragraphs: [
          "Vælg den mindste hvis du vil sidde sportsligt og har kort overkrop, og den største hvis du vil sidde opret og har lange arme. Frempind og sadelpind kan justere et par centimeter — et stel kan ikke justeres.",
          "På elcykler og ladcykler betyder stelstørrelse mindre, fordi siddestillingen er opret. Her betyder indstigningshøjden ofte mere.",
        ],
      },
      {
        heading: "Spørg altid sælgeren",
        paragraphs: [
          "Bed om sadelhøjden målt fra kranken til sadeltoppen, og om rytterens højde. Det er to tal der fortæller mere end stelstørrelsen alene.",
        ],
      },
    ],
  },
  {
    slug: "tjekliste-koeb-af-brugt-cykel",
    title: "Hvad skal du tjekke, når du køber brugt cykel?",
    excerpt:
      "Ti minutters gennemgang inden du betaler. Det meste kan du se med det blotte øje — hvis du ved hvor du skal kigge.",
    minutes: 6,
    topic: "Brugtkøb",
    body: [
      {
        heading: "Start med stellet",
        paragraphs: [
          "Stellet er det eneste der ikke kan skiftes. Kig efter buler ved overrøret, revner omkring svejsninger og rust indefra ved kranken på stålstel.",
          "På kulfiberstel: tryk let langs underrøret og lyt efter en hul, knasende lyd. Se efter fine revner i lakken, især efter et styrt. Er du i tvivl, så vælg en anden cykel.",
        ],
      },
      {
        heading: "Løft baghjulet og drej pedalerne",
        paragraphs: [
          "Skift gennem alle gear. Kæden skal falde roligt på plads uden at hoppe. Hopper den i de mindste tandhjul, er kassetten typisk slidt — regn med 600–1.200 kr. i dele.",
          "Tag fat i pedalarmen og vrik sidelæns. Er der slør, er kranklejet på vej ud.",
        ],
      },
      {
        heading: "Hjul, bremser og dæk",
        paragraphs: [
          "Løft hjulet og drej det. Det skal løbe lige og lydløst. Vrik i hjulet sidelæns for at mærke efter slør i navet.",
          "På skivebremser: er skiven under 1,5 mm tyk, skal den skiftes. På fælgbremser: er der en synlig rille i fælgen, er fælgen slidt op.",
        ],
      },
      {
        heading: "Elcykler kræver en ekstra kontrol",
        paragraphs: [
          "Bed om at se batteriets ladecyklusser og sundhedsstatus i motorens app eller display, hvis systemet understøtter det. Et batteri der har mere end 500 cyklusser bag sig, har typisk mistet 20–30 % kapacitet.",
          "Et nyt batteri koster 4.000–8.000 kr., så det er ikke en detalje. Tag altid en prøvetur hvor motoren når op i fart.",
        ],
      },
      {
        heading: "Tjek at cyklen ikke er stjålet",
        paragraphs: [
          "Bed om stelnummeret inden du kører ud, og slå det op i Politiets register over stjålne cykler. En sælger med rent mel i posen har intet problem med at give dig nummeret på forhånd.",
          "Køb aldrig en cykel hvor stelnummeret er filet væk. Bed om kvittering med navn, dato, stelnummer og pris — også ved private handler.",
        ],
      },
    ],
  },
  {
    slug: "elcykel-hvilken-motor-skal-du-vaelge",
    title: "Elcykel: hvilken motor skal du vælge?",
    excerpt:
      "Midtermotor, forhjul eller baghjul — og hvor meget batteri du reelt har brug for.",
    minutes: 5,
    topic: "Elcykler",
    related: ["elcykler"],
    body: [
      {
        heading: "Motorens placering betyder mest",
        paragraphs: [
          "Midtermotoren sidder ved kranken og trækker gennem cyklens gear. Det giver den mest naturlige kørsel, den bedste vægtfordeling og markant bedre ydeevne op ad bakke. Det er også den dyreste løsning.",
          "Forhjulsmotorer er billigst og gør enhver cykel til en elcykel, men trækket føles kunstigt og forhjulet kan spinne på vådt underlag. Baghjulsmotorer skubber i stedet for at trække og føles bedre, men gør baghjulsskift besværligt.",
        ],
      },
      {
        heading: "Wattimer, ikke kilometer",
        paragraphs: [
          "Producenternes rækkeviddeangivelser er målt under ideelle forhold. Regn i stedet med 10–25 km pr. 100 Wh afhængigt af terræn, vægt, dæktryk og hvor meget du selv træder med.",
          "Et 500 Wh batteri rækker altså realistisk til 50–125 km. Kører du 15 km hver vej til arbejde, kan du lade to gange om ugen — ikke hver dag.",
        ],
      },
      {
        heading: "Hvad betyder Nm?",
        paragraphs: [
          "Newtonmeter beskriver motorens trækkraft. 40–50 Nm er rigeligt til flad by. 65–85 Nm mærkes tydeligt på bakker og er det du vil have på en ladcykel med børn i.",
        ],
      },
      {
        heading: "Regler i Danmark",
        paragraphs: [
          "En almindelig elcykel må hjælpe op til 25 km/t og have en motor på maks. 250 W. Der er ikke krav om hjelm, forsikring eller nummerplade. Speed pedelecs, der hjælper op til 45 km/t, er noget helt andet — de kræver knallertkørekort, hjelm og nummerplade.",
        ],
      },
    ],
  },
  {
    slug: "gravel-eller-racercykel",
    title: "Gravel eller racercykel?",
    excerpt:
      "De ligner hinanden på billeder. Til gengæld er de ret forskellige at eje.",
    minutes: 4,
    topic: "Sammenligning",
    related: ["gravelcykler", "racercykler"],
    body: [
      {
        heading: "Den korte version",
        paragraphs: [
          "Kører du udelukkende på asfalt, og betyder tempo noget for dig? Racercykel. Skal cyklen også kunne pendling, grusveje og en enkelt tur med tasker? Gravelcykel.",
          "Forskellen i fart på asfalt er mindre end folk tror — typisk 1–2 km/t ved samme indsats. Forskellen i alsidighed er til gengæld enorm.",
        ],
      },
      {
        heading: "Geometri og siddestilling",
        paragraphs: [
          "Gravelcyklen har højere kranklejefald, længere kædestræber og et kortere frempind. Det giver en mere stabil cykel der er nemmere at holde ved hastighed på løst underlag, men også en der er lidt mindre kvik i svingene.",
          "Racercyklen sætter dig lavere og længere fremme. Det er hurtigere og mindre behageligt — begge dele på én gang.",
        ],
      },
      {
        heading: "Dæk gør størstedelen af forskellen",
        paragraphs: [
          "En gravelcykel med 32 mm slick-dæk er tæt på at være en racercykel. En racercykel med plads til 32 mm dæk kan klare grusveje. Kig derfor efter dækclearance, ikke kategorinavnet.",
          "Kan stellet tage 45 mm dæk, har du reelt to cykler i én — bare skift hjulsæt.",
        ],
      },
      {
        heading: "Hvad med gruppesættet?",
        paragraphs: [
          "Gravelgruppesæt som Shimano GRX har lavere udveksling, så du kan komme op ad stejle grusbakker med tasker på. På flad landevej mister du lidt i toppen. Det er en reel afvejning — ikke marketing.",
        ],
      },
    ],
  },
];

export const guideBySlug = new Map(guides.map((g) => [g.slug, g]));
