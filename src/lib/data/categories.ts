import type { Category, CategorySlug, FilterKey, UseCase } from "@/lib/types";

/** Filters every category shows, in the order they appear in the sidebar. */
export const baseFilters: FilterKey[] = [
  "pris",
  "kategori",
  "maerke",
  "stelstoerrelse",
  "stand",
  "sted",
  "saelger",
];

/**
 * The seven indexable categories. `filters` lists the *extra* controls a
 * category unlocks — this is what drives progressive disclosure in the
 * marketplace sidebar.
 */
export const categories: Category[] = [
  {
    slug: "elcykler",
    name: "Elcykler",
    singular: "elcykel",
    tagline: "Når afstanden ikke skal bestemme",
    description: "Pendling, indkøb og bakker uden at ankomme forpustet.",
    intro:
      "Elcykler dækker over alt fra en almindelig bycykel med lidt hjælp til fuldt udstyrede pendlercykler med 700 Wh batteri. Det vigtigste valg er motorplaceringen: en midtermotor giver den mest naturlige kørsel og holder bedst på lange ture, mens en for- eller baghjulsmotor typisk er billigere. Batteriets kapacitet i wattimer siger mest om rækkevidden — regn med 10-25 km pr. 100 Wh afhængigt af terræn og hvor meget du selv træder med.",
    filters: ["motorplacering", "motormaerke", "batteri", "gearsystem", "bremser", "tilbehoer"],
  },
  {
    slug: "gravelcykler",
    name: "Gravelcykler",
    singular: "gravelcykel",
    tagline: "Asfalt, grus og alt derimellem",
    description: "Én cykel til pendling om ugen og grusveje i weekenden.",
    intro:
      "Gravelcyklen er blevet den mest alsidige cykel man kan eje: racergeometri der er blødt op, plads til brede dæk og monteringshuller til tasker og skærme. Dækbredden afgør karakteren — 35-40 mm er hurtigt og fint til grusveje, mens 45 mm og opefter giver markant mere komfort på ujævnt underlag. Kig efter clearance i stellet hvis du vil kunne skifte.",
    filters: ["gruppesaet", "stelmateriale", "daekbredde", "bremser", "vaegt"],
  },
  {
    slug: "racercykler",
    name: "Racercykler",
    singular: "racercykel",
    tagline: "Bygget til fart",
    description: "Landevej, træning og hurtige ture med klubben.",
    intro:
      "På en racercykel betyder gruppesættet mest for oplevelsen i hverdagen — det er dét du rører ved hver gang du skifter. Shimano 105, SRAM Rival og Campagnolo Centaur er alle solide udgangspunkter. Kulfiberstel er lettere og mere komfortable end aluminium, men et godt aluminiumsstel med et bedre gruppesæt er ofte den klogere handel når budgettet er stramt.",
    filters: ["gruppesaet", "stelmateriale", "vaegt", "bremser"],
  },
  {
    slug: "mountainbikes",
    name: "Mountainbikes",
    singular: "mountainbike",
    tagline: "Rødder, sten og spor",
    description: "Fra skovtur til teknisk singletrack.",
    intro:
      "Valget står først og fremmest mellem hardtail med affjedret forgaffel og fuldaffjedret. Hardtails er lettere, billigere og kræver mindre vedligehold — rigeligt til de fleste danske spor. Fuld affjedring giver mere kontrol i teknisk terræn. Hjulstørrelsen betyder også noget: 29\" ruller lettere over forhindringer, 27,5\" er mere legende at styre.",
    filters: ["affjedring", "hjulstoerrelse", "gearsystem", "bremser", "stelmateriale", "vaegt"],
  },
  {
    slug: "citybikes",
    name: "Citybikes",
    singular: "citybike",
    tagline: "Hverdagens cykel",
    description: "Til indkøb, arbejde og turen til stationen.",
    intro:
      "En god bycykel er den du ikke tænker over. Navgear kræver stort set ingen vedligeholdelse og kan skiftes mens du holder stille — det er guld i bytrafik. Remtræk i stedet for kæde betyder ingen olie på bukserne. Se efter skærme, lukket kædeskjul og fast lys, og tjek at der er monteret en ordentlig lås eller plads til én.",
    filters: ["gearsystem", "bremser", "tilbehoer"],
  },
  {
    slug: "ladcykler",
    name: "Ladcykler",
    singular: "ladcykel",
    tagline: "Familiens anden bil",
    description: "Børn, indkøb og alt hvad der ikke kan være i en kurv.",
    intro:
      "Tohjulede ladcykler kører lettere og er hurtigere, men kræver lidt tilvænning. Trehjulede står selv op og er tryggere at læsse, især med små børn. Elmotor er nærmest standard efterhånden, og med god grund — en fyldt ladcykel vejer let 80 kg. Tjek altid bremser og lad grundigt ved brugtkøb; det er dyre dele at skifte.",
    filters: ["hjulantal", "boernesaeder", "motorplacering", "batteri", "bremser"],
  },
  {
    slug: "bornecykler",
    name: "Børnecykler",
    singular: "børnecykel",
    tagline: "Den rigtige størrelse betyder alt",
    description: "Fra løbecykel til den første rigtige gearcykel.",
    intro:
      "Børnecykler måles i hjulstørrelse, ikke stelstørrelse. Tommelfingerreglen: 12-14\" til 2-4 år, 16\" til 4-6 år, 20\" til 5-8 år og 24\" til 8-11 år. Køb ikke for stort — en cykel barnet ikke kan nå jorden på, bliver ikke brugt. Vægten betyder mere end på voksencykler; en cykel der vejer det halve af barnet er svær at styre.",
    filters: ["hjulstoerrelse", "bremser", "gearsystem"],
  },
];

export const categoryBySlug = new Map<CategorySlug, Category>(
  categories.map((c) => [c.slug, c]),
);

export function categoryName(slug: CategorySlug): string {
  return categoryBySlug.get(slug)?.name ?? slug;
}

/** Singular, capitalised — for badges on cards: "Gravelcykel". */
export function categoryLabel(slug: CategorySlug): string {
  const singular = categoryBySlug.get(slug)?.singular ?? slug;
  return singular.charAt(0).toUpperCase() + singular.slice(1);
}

/**
 * Use cases speak the user's language ("til arbejdet") instead of the
 * industry's ("hybrid/trekking"). Each maps onto real category filters.
 */
export const useCases: UseCase[] = [
  {
    slug: "til-byen",
    title: "Til byen",
    description: "Bycykler og praktiske hverdagscykler",
    href: "/cykler?kategori=citybikes",
    categories: ["citybikes"],
    accent: "#3E6B7C",
  },
  {
    slug: "til-arbejdet",
    title: "Til arbejdet",
    description: "Pendlercykler og elcykler til de længere ture",
    href: "/cykler?kategori=elcykler&kategori=citybikes",
    categories: ["elcykler", "citybikes"],
    accent: "#2F6D53",
  },
  {
    slug: "til-eventyr",
    title: "Til eventyr",
    description: "Gravel og turcykler til grus og lange dage",
    href: "/cykler?kategori=gravelcykler",
    categories: ["gravelcykler"],
    accent: "#8A6A33",
  },
  {
    slug: "til-fart",
    title: "Til fart",
    description: "Racercykler til landevej og træning",
    href: "/cykler?kategori=racercykler",
    categories: ["racercykler"],
    accent: "#8C3B33",
  },
  {
    slug: "til-skoven",
    title: "Til skoven",
    description: "Mountainbikes til spor og teknisk terræn",
    href: "/cykler?kategori=mountainbikes",
    categories: ["mountainbikes"],
    accent: "#3F5B34",
  },
  {
    slug: "til-familien",
    title: "Til familien",
    description: "Ladcykler og børnecykler",
    href: "/cykler?kategori=ladcykler&kategori=bornecykler",
    categories: ["ladcykler", "bornecykler"],
    accent: "#7A4E63",
  },
];
