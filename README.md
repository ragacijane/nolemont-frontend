# Nolemont frontend

Samostalna Next.js/React aplikacija za evidenciju artikala i opreme. Poslovni
backend još nije povezan: podaci se trenutno čuvaju u browser `localStorage`-u
iza tipizovanog API ugovora. UI zato ne zavisi direktno od mock podataka i
kasnije se može povezati sa HTTP endpointima zamenom adaptera.

## Funkcionalnosti

- pregled artikala sa pretragom, paginacijom i kombinovanim filterima;
- jedna forma za dodavanje i izmenu, sa readonly identifikacionim poljima pri izmeni;
- Makita/Hilti prefill ili potpuno ručni unos;
- raspodela količine jednog artikla na više lokacija;
- premeštaj količine između lokacija i istorija premeštaja;
- detaljan pregled artikla i lokacije;
- CRUD šifarnici korisnika, lokacija, poslovnih kategorija i brendova;
- odvojena tehnička klasifikacija: funkcionalne grupe, tipovi alata, izvori
  napajanja i režimi udara;
- lokalni credentials login preko NextAuth-a;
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

## Čuvanje podataka i premeštaji

Promene artikala, korisnika, lokacija, šifarnika, prefilla i premeštaja čuvaju
se u `localStorage`. Artikal sadrži listu `{ locationId, quantity }` raspodela;
ukupna količina se izvodi kao njihov zbir.

Premeštaj proverava lokacije, pozitivnu celobrojnu količinu i stanje izvora,
zatim menja obe raspodele i dodaje istorijski zapis. Mock adapter vraća
prethodno stanje inventara ako upis istorije ne uspe. Pravi backend ovo treba
da izvrši u jednoj transakciji baze podataka.

Brisanje korišćene poslovne kategorije ili lokacije nije dozvoljeno. Postojeći
lokalni podaci iz ranijeg modela sa jednom lokacijom automatski se prevode u
listu raspodela pri čitanju.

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

Aplikacija je dostupna na `http://localhost:3000` ako port nije drugačije
podešen. Minimalne promenljive za lokalni login su:

```dotenv
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=replace-with-a-long-random-value
APP_LOGIN_USERNAME=admin
APP_LOGIN_PASSWORD=change-me
APP_LOGIN_NAME=Nolemont Admin
```

`NEXT_PUBLIC_API_URL` trenutno nije potreban Nolemont modulu. Biće korišćen
kada se uključi HTTP adapter.

## Rute

| Ruta                        | Namena                                     |
| --------------------------- | ------------------------------------------ |
| `/nolemont`                 | Artikli, filteri i raspodela količina      |
| `/nolemont/tools/new`       | Dodavanje artikla                          |
| `/nolemont/tools/[id]`      | Pregled artikla i istorije                 |
| `/nolemont/tools/[id]/edit` | Izmena artikla                             |
| `/nolemont/transfers`       | Premeštaji i istorija                      |
| `/nolemont/locations`       | Lokacije                                   |
| `/nolemont/locations/[id]`  | Pregled lokacije i artikala                |
| `/nolemont/categories`      | Poslovni i tehnički šifarnici              |
| `/nolemont/users`           | Korisnici                                  |
| `/nolemont/settings`        | Direktno podešavanje Makita/Hilti prefilla |
| `/nolemont/tool-categories` | Redirect na `/nolemont/categories`         |
| `/signin`                   | Prijavljivanje                             |

Sve dashboard rute su zaštićene NextAuth middleware-om. Katalog prefilla nije
glavna sidebar stavka; dostupan je direktnom rutom dok se administrativni tok
ne definiše sa backendom i pravima pristupa.

## Struktura Nolemont modula

```text
app/nolemont/
├── api/
│   ├── contracts.ts        # ugovor koji koriste UI i data adapteri
│   ├── index.ts            # jedina API ulazna tačka za UI
│   └── mockNolemontApi.ts  # localStorage implementacija i migracije
├── components/             # tabele, filteri, dijalozi i zajedničke akcije
├── data/mockData.ts        # početni razvojni podaci
├── data/toolCatalog.ts     # statički Makita/Hilti prefill katalog
├── data/toolCatalogConfiguration.ts # tehnički šifarnici
├── types/                  # odvojeni tipovi po domenu
└── view/                   # React prikazi povezani sa API ugovorom
```

Stranice ne importuju mock podatke direktno. Koriste `nolemontApi` iz
`app/nolemont/api/index.ts`.

## Povezivanje budućeg backenda

1. Napraviti `httpNolemontApi.ts` koji implementira `NolemontApi` iz
   `api/contracts.ts`.
2. Mapirati inventar, premeštaje, korisnike, lokacije i šifarnike na stvarne
   endpoint-e.
3. U `api/index.ts` izabrati HTTP umesto mock adaptera.
4. Premeštaj i istoriju na backendu izvršiti u jednoj transakciji.

Primer dela adaptera:

```ts
export const httpNolemontApi: NolemontApi = {
  inventory: {
    list: query => http.get('/inventory', { params: query }).then(r => r.data),
    listAll: () => http.get('/inventory/all').then(r => r.data),
    get: id => http.get(`/inventory/${id}`).then(r => r.data),
    // create, update, remove, updateImage...
  },
  transfers: {
    list: query => http.get('/transfers', { params: query }).then(r => r.data),
    create: input => http.post('/transfers', input).then(r => r.data),
  },
  // users, locations, categories, brands, prefills, toolCatalogConfig...
};
```

Odgovor paginiranog inventara treba da odgovara tipu `InventoryPage` i sadrži
`items`, broj filtriranih stavki `total` i ukupan broj stavki `totalAll`.
Šifarnici i lokacije se vezuju stabilnim ID-jevima, pa promena prikaznog naziva
ne narušava postojeće artikle.

Prefill čuva `toolGroupId`, `toolTypeId`, `impactTypeId` i `powerSourceId`.
Slike su u `public/images/tool-catalog`, a `app/nolemont/data/toolCatalog.ts`
ih povezuje sa tipizovanim podacima. Aplikacija nema ZIP import niti upload
kompletnog kataloga.

## Provera i produkcioni build

```bash
npx tsc --noEmit
npm run lint
npm run test:ci
npm run build
```

Produkcioni Next.js build koristi `output: 'standalone'`. Docker deployment je
definisan u `docker-compose.prod.yml`, a vrednosti se prosleđuju kroz `.env`.

## Nasleđeni starter moduli

Repozitorijum sadrži stare API klijente i komponente za users, roles, products,
passports i actors module. Oni nisu deo aktivnog Nolemont toka. Novi poslovni
kod treba držati unutar `app/nolemont` i povezivati preko `NolemontApi` ugovora.
