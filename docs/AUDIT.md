# Cykelbørsen — audit og strategi

Dette dokument er grundlaget for redesignet. Det beskriver hvad der findes i dag, hvor
problemerne er, og hvilke produktbeslutninger der er truffet.

---

## 0. Metode og forbehold

Sessionens netværk kan ikke tilgå `cykelbørsen.dk` (`xn--cykelbrsen-5cb.dk`) — domænet
afvises af egress-proxyen (`403 på CONNECT`). Auditten bygger derfor på:

- indeksdata og beskrivelser af sitet fra søgeresultater
- kendte mønstre fra danske markedspladser i samme kategori (DBA, Bilbasen, Guloggratis)
- generel analyse af klassificeret-annonce-UX

**Verificeret om det nuværende site:**

- Markedsplads for **nye og brugte cykler** i Danmark
- Sælgere er både **private** og **autoriserede forhandlere**
- Kategorier omfatter racercykler, mountainbikes, elcykler, seniorcykler og cykeltilbehør
- **Gratis at oprette annonce**
- Oprettelsesflow markedsføres som hurtigt (billeder → pris → publicér)
- Der tilbydes en form for **prisvurdering** af cyklen

Alt hvad der ikke kunne verificeres, er behandlet som ukendt og **ikke** brugt til at
påstå noget på sitet. Se afsnit 6 om påstande.

---

## 1. Hvad der er værd at bevare

| Styrke | Hvorfor den er værdifuld | Hvordan den bruges i redesignet |
| --- | --- | --- |
| Blandet marked: privat + forhandler | Giver både billige fund og tryghed/garanti i samme søgning | Sælgertype er et førsteklasses filter, badge og et helt afsnit på forsiden |
| Fokuseret vertikal (kun cykler) | Kan gå langt dybere i data end DBA nogensinde kan | Kategorispecifikke specs og filtre — motor/batteri, gruppesæt, affjedring |
| Gratis annonceoprettelse | Fjerner den største barriere for udbud | Fastholdt og gjort tydeligt i salgsflowet |
| Prisvurdering | Reelt differentierende — sælgere er usikre på pris | Løftet til sekundær CTA i salgssektionen: "Få hjælp til prisen" |
| Geografisk spredning | Cykler købes lokalt; man vil se og prøve dem | "Cykler nær dig" som eget forsideafsnit + radius-filter |
| Rig produktdata (stelstørrelse, stand, mærke) | Grundlaget for at kunne rådgive, ikke bare liste | Bruges til stelstørrelsesvejledning og cykelguiden |

---

## 2. Problemer i den nuværende oplevelse

Problemerne nedenfor er de klassiske fejl i klassificeret-annonce-UX, og de er dem
redesignet er bygget til at løse.

### 2.1 Filtre som forside
Markedspladser viser typisk hele filterapparatet med det samme. Det antager at brugeren
allerede ved hvad hun skal have. Data siger det modsatte: de fleste cykelkøbere kender
hverken kategori, stelstørrelse eller et realistisk prisniveau.

**Konsekvens:** høj bounce rate, brugere der "kigger lidt" og forsvinder.

### 2.2 Ingen hjælp til beslutningen
Sitet er en database, ikke en rådgiver. En bruger der skriver "cykel til pendling"
skal selv oversætte det til `Kategori: Citybike/Hybrid → Stelstørrelse: 54 →
Prisinterval: 3.000-8.000`. Det er produktets arbejde, ikke brugerens.

### 2.3 Svagt visuelt hierarki i listevisning
Klassiske annoncekort giver lige meget vægt til alt: pris, titel, by, dato, sælger,
kategori. Alt er ens stort → intet er vigtigt. Billedet — det eneste der reelt afgør
om brugeren klikker — er ofte for lille.

### 2.4 Alle filtre for alle kategorier
Batterikapacitet er meningsløs på en racercykel. Gruppesæt er meningsløst på en ladcykel.
Når alle filtre altid vises, drukner de relevante.

### 2.5 Blindgyder på annoncesiden
Detaljesiden slutter typisk ved "kontakt sælger". Hvis brugeren ikke er interesseret,
er sessionen slut. Der mangler "lignende cykler" og "flere i nærheden".

### 2.6 Ingen grund til at komme tilbage
Ingen favoritter, ingen gemte søgninger, ingen "nyt siden sidst". Markedspladser lever
af tilbagevendende brugere — udbuddet skifter hele tiden.

### 2.7 Utryghed ved brugtkøb
Brugtkøb af cykel er forbundet med tvivl: er stellet i orden, passer størrelsen, er den
stjålet, er prisen fair. Uadresseret tvivl = ingen henvendelse.

### 2.8 Forhandlere behandles som private
Forhandlere er den kommercielle motor i en markedsplads (abonnement, fremhævelse,
butiksprofil). Hvis de præsenteres præcis som private annoncer, er der intet produkt at
sælge dem.

---

## 3. Produktkonceptet

> **Markedsplads + købsassistent + discovery-platform** — ikke en søgbar database.

Hele redesignet hviler på ét princip: **to lag.**

| Lag | Side | Opgave | Mental tilstand |
| --- | --- | --- | --- |
| Discovery | `/` | Hjælpe brugeren med at finde ud af hvad hun skal have | "Jeg vil gerne have en cykel" |
| Præcision | `/cykler` | Give fuld kontrol til den der ved det | "Jeg skal have en 56 cm gravel under 20.000" |

Forsiden indeholder **ingen** avancerede filtre. Markedspladssiden indeholder **alle**.
Broen mellem dem er tre indgange: søgefeltet, brugsscenarie-kortene og cykelguiden.

### Beslutningsstøtte: "Hjælp mig med at vælge"
Den vigtigste tilføjelse. Fire spørgsmål — formål, prioritet, budget, højde — oversat til
en konkret markedspladssøgning med forklaring af *hvorfor*. Det er forskellen på et
katalog og et produkt.

---

## 4. Informationsarkitektur

```
/                          Discovery-forside
/find-cykel                Cykelguide (4 trin → resultat)
/cykler                    Markedsplads, fuld filtrering (URL-synkroniseret)
/cykler/[kategori]         SEO-landingssider
    elcykler · gravelcykler · racercykler · mountainbikes
    citybikes · ladcykler · bornecykler
/cykel/[id]                Annoncedetalje
/forhandlere               Forhandleroversigt
/forhandlere/[slug]        Forhandlerprofil
/saelg                     Sælg din cykel
/guide                     Købsguider (indeks)
/guide/[slug]              Enkelt guide
/favoritter                Favoritter · gemte søgninger · set for nylig
```

**Bevidst fravalgt:** indekserbare filterkombinationer ud over de syv kategorisider.
`/cykler?brand=Trek&size=56&color=sort` skaber tusindvis af tynde sider. Kategorisiderne
er de eneste indekserbare facetter; alt andet er `?query` bag samme canonical.

### Forsidens rækkefølge og begrundelse

| # | Sektion | Hvilket brugerbehov |
| --- | --- | --- |
| 1 | Hero + søgning | "Jeg ved hvad jeg søger" — direkte vej ud |
| 2 | Hjælp mig med at vælge | "Jeg ved det ikke" — placeret højt, fordi det er den største gruppe |
| 3 | Hvad skal cyklen bruges til | Samme behov, men uden at skulle igennem et flow |
| 4 | Udvalgte cykler | Bevis for at der *er* et marked her |
| 5 | Cykler nær dig | Cykler købes lokalt — man vil prøve dem |
| 6 | Lige kommet ind | Friskhed → grund til at vende tilbage |
| 7 | Gode fund | Værdi-discovery, konservativt defineret |
| 8 | Køb med ro i maven | Tryghed, placeret *efter* at brugeren har set varer |
| 9 | Forhandlere | Kommerciel motor + tryghedssignal |
| 10 | Sælg din cykel | Udbudssiden af markedspladsen |
| 11 | Bliv klogere | SEO, intern linking, købstryghed |

Tryghed ligger bevidst **efter** varerne. Tryghedsargumenter før nogen har set en cykel,
besvarer et spørgsmål brugeren ikke har stillet endnu.

---

## 5. Progressive filtre

Kun filtre der er meningsfulde for den valgte kategori, vises.

| Kategori | Ekstra filtre ud over pris/mærke/størrelse/stand/sted/sælger |
| --- | --- |
| Elcykel | Motorplacering, motormærke, batterikapacitet (Wh) |
| Racercykel | Gruppesæt, stelmateriale, vægt, bremsetype |
| Gravel | Gruppesæt, stelmateriale, dækbredde, bremsetype |
| Mountainbike | Affjedring, hjulstørrelse, gearsystem, bremsetype |
| Citybike | Gearsystem, antal gear, tilbehør (bagagebærer, skærme) |
| Ladcykel | Antal hjul, kassetype, elmotor, antal børn |
| Børnecykel | Hjulstørrelse (tommer), alder |

Grundfiltre (altid): pris, kategori, mærke, stelstørrelse, stand, sted + radius, sælgertype.

---

## 6. Regler for påstande

Markedspladser mister troværdighed på opfundne garantier. Derfor:

- **Ingen** påstande om køberbeskyttelse, betalingsgaranti eller forsikring — det er ikke
  verificeret at det findes.
- **Ingen** "20 % under markedspris". "Gode fund" er defineret som *målbare* fakta:
  prisen er sat ned på annoncen, eller prisen ligger under medianen for samme kategori og
  stelstørrelse i datasættet. Kortet fortæller hvilken af delene det er.
- Forhandlergaranti vises **kun** på annoncer hvor forhandleren faktisk har angivet den.
- Tryghedsafsnittet handler om hvad markedspladsen *strukturelt* gør: tydelig stand,
  fuld specifikation, synlig sælgeridentitet, og konkrete råd før købet. Ikke løfter.

---

## 7. Retention — uden dark patterns

| Funktion | Hvorfor den er nyttig, ikke manipulerende |
| --- | --- |
| Favoritter | Cykelkøb tager uger. Folk sammenligner. |
| Gemte søgninger | Udbuddet skifter dagligt; søgningen er brugerens intention |
| Set for nylig | Genoptag hvor du slap — særligt på mobil |
| Lignende cykler | Undgår blindgyder |
| Nyt siden sidst | Reel information, ikke kunstig knaphed |

Ingen nedtællinger, ingen "3 andre kigger lige nu", ingen falsk lagerstatus.

---

## 8. Succeskriterier

Redesignet skal måles på:

1. Andel af sessioner der når en annoncedetalje (discovery virker)
2. Gennemførelsesrate for cykelguiden (beslutningsstøtte virker)
3. Kontakt-rate pr. annoncevisning (kortene sætter forventningen rigtigt)
4. Andel tilbagevendende brugere med mindst én favorit eller gemt søgning
5. Antal oprettede annoncer pr. uge (udbudssiden)
6. Andel forhandlerannoncer af samlet udbud (kommerciel motor)
