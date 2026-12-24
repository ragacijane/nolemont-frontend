# Nolemont frontend

Samostalna Next.js/React aplikacija za evidenciju alata i opreme. Svi podaci
dolaze sa backenda (`/api/v1`); početne podatke pravi backend seed, a frontend
nema probne podatke. Na ekranu se koristi reč "alat", a u kodu, API-ju i bazi
isti pojam je `article`.

## Funkcionalnosti

- pregled alata sa pretragom, paginacijom i kombinovanim filterima;
- forma za dodavanje i izmenu; ako brend i model već postoje, dodaju se samo
  novi komadi;
- Makita/Hilti prefill ili potpuno ručni unos;
- praćenje svakog komada po serijskom broju, ili samo količine;
- premeštaj tačno izabranih komada i istorija premeštaja;
- otpremnice: grupisanje premeštaja, pregled i štampa;
- CRUD šifarnici korisnika, lokacija, poslovnih kategorija i brendova;
- odvojena tehnička klasifikacija: funkcionalne grupe, tipovi alata, izvori
  napajanja i režimi udara;
- prijava preko backenda;
- responsive dashboard, tabele, forme i sidebar navigacija.

## Model klasifikacije

Poslovna i tehnička klasifikacija namerno nisu isti pojam:

| Pojam               | Namena                       | Primer                       |
| ------------------- | ---------------------------- | ---------------------------- |
| Poslovna kategorija | Šira podela celog inventara  | Pogonski alati, merna oprema |
| Funkcionalna grupa  | Osnovna namena alata         | Bušenje i zavrtanje          |
| Tip alata           | Konkretna vrsta unutar grupe | Bušilica-odvijač             |
| Izvor napajanja     | Tehnička osobina             | Akumulatorski                |
| Režim udara         | Tehnička osobina             | Bez udara                    |
| Brend               | Proizvođač                   | Makita                       |

Na primer, Makita DDF482 može pripadati poslovnoj kategoriji `Pogonski alati`,
funkcionalnoj grupi `Bušenje i zavrtanje` i tipu `Bušilica-odvijač`, sa izvorom
napajanja `Akumulatorski` i režimom `Bez udara`.

## Alati, komadi, premeštaji i otpremnice

- **Alat** je model, npr. Makita DDF482. Dve iste bušilice sa različitim
  serijskim brojevima su jedan alat sa dva **komada**. Komadu pripadaju serijski
  broj, mesto, stanje i napomena.
- Za alate bez serijskih brojeva (`serialTracked: false`) vodi se količina.
- Novi komadi uvek ulaze u centralni magacin (`CENTRAL_WAREHOUSE_LOCATION_ID` u
  `app/nolemont/constants.ts`). Na gradilište idu samo kroz premeštaj.
- Status "U upotrebi" se ne čuva: to je ispravan komad van centralnog magacina.
- Premeštaj bira tačne komade, a otpremnica grupiše premeštaje sa istim polaznim
  i odredišnim mestom. Kada izbor sadrži više relacija, pravi se po jedna
  otpremnica za svaku.
- Gradilište se zatvara tek kada na njemu nema alata i kada svi njegovi
  premeštaji imaju otpremnicu. Zatvoreno gradilište se ne nudi za premeštaj, a
  može se ponovo otvoriti. Brisanje je samo za gradilišta bez istorije.

Stavke koje se koriste ili imaju istoriju ne mogu biti obrisane; backend tada
vraća `409`, a poruke za korisnika su u HTTP adapterima.

## Tehnologije

- Next.js 14 App Router i React 18
- TypeScript
- Material UI i Tailwind CSS
- NextAuth
- Jest
- Docker

## Pokretanje

```bash
npm install
cp .env.example .env
npm run dev
```

Login ide preko backenda (`POST /api/v1/auth/signin`), koji postavlja httpOnly
`access_token` i `refresh_token` kolačiće. Browser zove `/api/v1/*` na adresi
frontenda, a Next.js (`rewrites` u `next.config.js`) to prosleđuje na
`API_INTERNAL_URL`, pa su kolačići first-party i nema CORS-a.

```dotenv
NEXT_PUBLIC_API_URL=/api/v1
API_INTERNAL_URL=http://localhost:3005   # u Dockeru: http://nolemont-api:3005
OPENAPI_SCHEMA_URL=http://localhost:3005/api/docs-json
```

### Docker (lokalno, zajedno sa backendom)

Backend compose pravi mrežu `nolemont-net`, pa njega pokreni prvi:

```bash
cd ../nolemont-backend && docker compose up -d --build
cd ../nolemont-frontend && docker compose up -d --build
```

Frontend je na `http://localhost:3020`, a superadmin nalog je iz backend
`.env` (`SUPERADMIN_EMAIL` / `SUPERADMIN_PASSWORD`).

## Rute

| Ruta                   | Namena                                     |
| ---------------------- | ------------------------------------------ |
| `/`                    | Kontrolna tabla (dashboard)                |
| `/tools`               | Alati, filteri i raspodela količina        |
| `/tools/new`           | Dodavanje alata                            |
| `/tools/[id]`          | Pregled alata, komada i istorije           |
| `/tools/[id]/edit`     | Izmena alata                               |
| `/transfers`           | Premeštaji i pravljenje otpremnica         |
| `/delivery-notes`      | Otpremnice                                 |
| `/delivery-notes/[id]` | Pregled i štampa otpremnice                |
| `/locations`           | Gradilišta i centralni magacin             |
| `/locations/[id]`      | Pregled gradilišta i alata                 |
| `/categories`          | Poslovni i tehnički šifarnici              |
| `/users`               | Korisnici                                  |
| `/settings`            | Direktno podešavanje Makita/Hilti prefilla |
| `/nolemont/*`          | Redirect na istu rutu bez prefiksa         |
| `/signin`              | Prijavljivanje                             |

Sve dashboard rute su zaštićene NextAuth middleware-om. Katalog prefilla nije
glavna sidebar stavka; dostupan je direktnom rutom dok se administrativni tok
ne definiše sa backendom i pravima pristupa.

## Struktura Nolemont modula

```text
app/nolemont/
├── api/
│   ├── contracts.ts          # ugovor koji koristi UI
│   ├── httpRequest.ts        # zajednički HTTP poziv i poruke grešaka
│   ├── httpAdministration.ts # gradilišta, korisnici i uloge
│   ├── httpCatalog.ts        # šifarnici i prefill
│   ├── httpInventory.ts      # alati, premeštaji i otpremnice
│   └── index.ts              # jedina API ulazna tačka za UI
├── components/               # tabele, filteri, dijalozi i zajedničke akcije
├── testing/                  # podaci za testove
├── types/                    # odvojeni tipovi po domenu
├── utils/                    # logika bez UI-ja
└── view/                     # React prikazi povezani sa API ugovorom
```

Posle promene API-ja osvežiti tipove sa backenda: `npm run api:nolemont:types`
(čita `OPENAPI_SCHEMA_URL`, piše `core/api-types/nolemont-openapi.json` i
`nolemont.generated.ts`), zatim prilagoditi adapter u `api/`.

Kataloške slike su u `public/images/tool-catalog`, a putanje do njih čuva
backend. Slike koje korisnik otpremi čuvaju se na backendu.

## Provera i produkcioni build

```bash
npx tsc --noEmit
npm run lint
npm run test:ci
npm run build
```

## Deployment

Push na `development` pokreće `.github/workflows/deploy.yml`, koji pravi image i
pokreće aplikaciju na dropletu. Prvo treba deploy-ovati backend.

U GitHub repozitorijum se unose secrets `DROPLET_HOST`, `DROPLET_USER`,
`DROPLET_SSH_PRIVATE_KEY` i, ako SSH nije na portu 22, `DROPLET_PORT`.

Aplikacija je dostupna na `http://IP_DROPLETA:3000`. `.env` na serveru nije
potreban. Ako je port 3000 zauzet, u `~/apps/nolemont-frontend/.env` upiši
`PORT=3020` (ili drugi slobodan port) i isti port stavi u `CORS_ALLOWED_ORIGINS`
na backendu.

Browser zove `/api/v1` na adresi frontenda, a Next.js prosleđuje pozive na
backend kroz Docker mrežu `nolemont-net`. Ta adresa (`API_INTERNAL_URL`) se
ugrađuje tokom Next.js builda.

## Nasleđeni starter moduli

Repozitorijum sadrži stare API klijente i komponente za users, roles, products,
passports i actors module. Oni nisu deo aktivnog Nolemont toka. Novi poslovni
kod treba držati unutar `app/nolemont` i povezivati preko `NolemontApi` ugovora.
