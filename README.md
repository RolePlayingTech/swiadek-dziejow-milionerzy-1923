# Milionerzy bez Chleba: Gorączka 1923–1924 (`Świadek Dziejów`)

Interaktywne doświadczenie historyczne, śledztwo archiwalne i symulator siły nabywczej zintegrowany z marką **Świadek Dziejów** (`https://swiadek-dziejow.pl/milionerzy-1923`).

## Koncepcja i struktura doświadczenia

Projekt przenosi odbiorcę w sam środek warszawskiej hiperinflacji z jesieni 1923 roku (**35 715%** rocznego wzrostu kosztów utrzymania wg GUS) oraz suwerennej reformy skarbowo-walutowej premiera i ministra skarbu **Władysława Grabskiego** z wiosny 1924 roku (**1 złoty = 1 800 000 marek polskich = 0,2903 g czystego złota**).

1. **Gabinet Świadka Dziejów i Chronometr (Canvas 2D 60 fps)** — wybór jednej z czterech udokumentowanych ról zawodowych z października 1923 r. (*Ślusarz fabryczny z Woli*, *Nauczycielka szkoły powszechnej*, *Subiekt handlowy z Marszałkowskiej*, *Kolejarz Warszawskiej Dyrekcji Kolei Państwowych*) wraz z ich realnymi modyfikatorami ekonomicznymi.
2. **Test Intuicji Historycznej („You Draw It”) + Oś 1918–1924** — odręczne narysowanie przewidywanej ceny 1 kg żytniego chleba między majem 1923 r. (`3 128 mkp`) a styczniem 1924 r. (`716 000 mkp`) na skali liniowej (z przełącznikiem skali logarytmicznej po odkryciu prawdy) i zderzenie własnej intuicji z tabelami Głównego Urzędu Statystycznego.
3. **Akt I: Gorączka Ulicy (Październik – Grudzień 1923)** — cztery autentyczne dylematy (wypłata w półmilionówkach i pułapka książeczki PKO, żywy rachunek kelnerski w kawiarni *„Mała Ziemiańska”*, strajk powszechny z 6 XI 1923 r. oraz banknot `10 000 000 mkp` i pętla Olivery-Tanziego).
4. **Zatrzymana Sekunda (19 XII 1923) i Akt II: Gabinet Władysława Grabskiego** — wybór strategiczny między kuratelą finansową Ligi Narodów a suwerenną reformą wewnętrzną, uruchomienie trzech filarów reformy z oryginalnymi skanami PDF *Dziennika Ustaw RP* (Sejm ELI API), pokazanie zarówno efektów stabilizacyjnych, jak i kosztów społecznych, zakończone interaktywną **Menniczą Gilotyną `1 800 000 : 1`** (parytet złoty `9/31 g Au`).
5. **Epilog (1925 · 1989 · 2026), Lustro Portfela 2026 i Świadectwo Skarbowe PNG** — przeliczenie dzisiejszej pensji netto w PLN na godziny pracy potrzebne na zakup tego samego koszyka dóbr w `XI 1923`, `VI 1924` i `XI 2026`, żywa księga społeczności zapisywana po stronie serwera oraz generator imiennej karty PNG (`4:5` i `9:16`) z dynamicznym OpenGraph.

## Źródła pierwotne i metodologia

Wszystkie liczby w pliku [`src/data/warsaw1923Data.ts`](src/data/warsaw1923Data.ts) opierają się na pierwotnych publikacjach urzędowych II RP:
- **Główny Urząd Statystyczny RP**: *Wiadomości Statystyczne GUS* (R. I–II, 1923–1924), *Statystyka Pracy* (R. II, 1923), *Rocznik Statystyki Rzeczypospolitej Polskiej 1924*.
- **Dziennik Ustaw RP (1923–1924)**: m.in. `Dz.U. 1923 nr 94 poz. 746`, `Dz.U. 1923 nr 116 poz. 924`, `Dz.U. 1923 nr 117 poz. 937`, `Dz.U. 1923 nr 127 poz. 1044`, `Dz.U. 1924 nr 4 poz. 28`, `Dz.U. 1924 nr 7 poz. 65`, `Dz.U. 1924 nr 8 poz. 75`, `Dz.U. 1924 nr 12 poz. 104`, `Dz.U. 1924 nr 34 poz. 351`, `Dz.U. 1924 nr 42 poz. 441` (*Lex Zoll*).
- **Skany archiwalne (`public/archiwum/credits.json`)**: obiekty w Domenie Publicznej (art. 4 pkt 2 PrAut — urzędowe znaki pieniężne RP; fotografie Zdzisława Marcinkowskiego zm. 1944; Polona / Biblioteka Narodowa, sygn. F.1434/III) oraz reprodukcje numizmatyczne autorstwa `Janeczkas` na licencji `CC BY-SA 4.0`.

Interfejs wyraźnie rozgranicza udokumentowane dane źródłowe GUS/Dz.U., model symulacyjny decyzji ulicznych oraz współczesne rekonstrukcje wizualne i głosowe z udziałem postaci Świadka Dziejów.

## Architektura techniczna i bezpieczeństwo

- **Stack**: Next.js 16.4+ (`output: "standalone"`, `basePath: "/milionerzy-1923"`), React 19, TypeScript, Tailwind CSS v4, nagłówki bezpieczeństwa (`CSP`, `HSTS`, `X-Frame-Options`, `X-Content-Type-Options`), proceduralny silnik Web Audio API + nagrania lektorskie Świadka Dziejów (`-16 LUFS`).
- **Endpointy API**:
  - `GET /milionerzy-1923/api/health` — kontrola zdrowia procesu produkcyjnego.
  - `GET / POST /milionerzy-1923/api/stats` — atomowy zapis i odczyt zagregowanej księgi społeczności (`LEDGER_DATA_DIR/community-ledger.json`) ze ścisłą walidacją zakresów i limitem zapytań per IP (`X-Real-IP`).
  - `GET /milionerzy-1923/api/og` — dynamiczna karta OpenGraph (`1200×630`, cache `s-maxage=604800`) dla linków wyzwań społecznościowych.

## Uruchomienie lokalne i produkcyjne

```bash
npm install
npm run dev
```

Budowa produkcyjna (`standalone` na porcie `3006`):

```bash
npm run build
# Skopiuj public/ oraz .next/static do katalogu .next/standalone/ i uruchom:
PORT=3006 HOSTNAME=127.0.0.1 NODE_ENV=production node .next/standalone/server.js
```
