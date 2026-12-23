# Nolemont frontend

Samostalna Next.js/React aplikacija za evidenciju artikala i opreme. Lokacije
(centralni magacin i gradilišta) dolaze sa backenda (`/api/v1/locations`); ostali
podaci se za sada čuvaju u browser `localStorage`-u iza tipizovanog API ugovora.
UI zato ne zavisi direktno od mock podataka i ostali resursi se mogu povezati sa
HTTP endpointima zamenom adaptera.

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

Lokacije se čuvaju u bazi i čitaju preko `httpLocations`
(`app/nolemont/api/httpNolemontApi.ts`); početne lokacije pravi backend seed
(`prisma/seed/seed_locations.ts`). Promene artikala, korisnika, šifarnika,
prefilla i premeštaja i dalje se čuvaju u `localStorage`. Artikal sadrži listu
`{ locationId, quantity }` raspodela, gde je `locationId` UUID backend lokacije;
ukupna količina se izvodi kao njihov zbir. Mock artikli su početno raspoređeni
na centralni magacin (`CENTRAL_WAREHOUSE_LOCATION_ID` u
`app/nolemont/constants.ts`).

Premeštaj proverava lokacije, pozitivnu celobrojnu količinu i stanje izvora,
zatim menja obe raspodele i dodaje istorijski zapis. Mock adapter vraća
prethodno stanje inventara ako upis istorije ne uspe. Pravi backend ovo treba
da izvrši u jednoj transakciji baze podataka.

Brisanje korišćene poslovne kategorije ili lokacije nije dozvoljeno. Za
lokaciju se prvo proverava da li neki mock artikal još ima raspodelu na njoj
(`api/index.ts`), a backend vraća `409` ako je lokacija vezana za stanje,
serijske brojeve, premeštaje ili prefill. Ključevi `nolemont.inventory.v2` i
`nolemont.transfers.v2` zamenili su v1, pa se stari lokalni podaci sa `loc-*`
lokacijama više ne čitaju.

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
│   ├── httpNolemontApi.ts  # HTTP adapter (za sada samo lokacije)
│   ├── index.ts            # jedina API ulazna tačka za UI
│   └── mockNolemontApi.ts  # localStorage implementacija ostalih resursa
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

1. Osvežiti tipove sa backenda: `npm run api:nolemont:types` (čita
   `OPENAPI_SCHEMA_URL`, podrazumevano `http://localhost:3005/api/docs-json`, i
   piše `core/api-types/nolemont-openapi.json` i `nolemont.generated.ts`).
2. U `api/httpNolemontApi.ts` dodati resurs po uzoru na `httpLocations`
   (tipovi iz `components['schemas']`, mapiranje na FE tip).
3. U `api/index.ts` zameniti mock resurs HTTP resursom.
4. Premeštaj i istoriju na backendu izvršiti u jednoj transakciji.

Lokacije su već prebačene; inventar, premeštaji, korisnici i šifarnici su
sledeći.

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

## Docker deployment na produkcioni server

Trenutna lokalna konfiguracija koristi port `3020` i lokalni backend:

```dotenv
PORT=3020
APP_ENVIRONMENT=local
NEXT_PUBLIC_API_URL=/api/v1
API_INTERNAL_URL=http://nolemont-api:3005
NEXT_PUBLIC_URL=http://localhost:3020
OPENAPI_SCHEMA_URL=http://localhost:3005/api/docs-json
DOCKER_IMAGE=nolemont-frontend:prod
```

`NEXTAUTH_SECRET`, `APP_LOGIN_PASSWORD` i ostale tajne ostaju samo u `.env` i
ne upisuju se u dokumentaciju niti commit-uju u Git.

Za server `142.93.167.59` prvo napravi produkcioni image lokalno. Vrednost
`NEXT_PUBLIC_API_URL` mora biti adresa backend-a dostupna iz browsera; ne sme
ostati `localhost` ako backend nije na računaru korisnika:

```bash
cd /Users/zentrix/Projects/nolemont-frontend

docker build \
  --build-arg NEXT_PUBLIC_API_URL="https://API-DOMEN/api/v1" \
  --build-arg NEXT_PUBLIC_URL="http://142.93.167.59:3020" \
  -t nolemont-frontend:prod .

docker save nolemont-frontend:prod -o nolemont-frontend.tar
```

Pošto `.env` već postoji na serveru, kopiraj samo image i Compose fajl:

```bash
scp nolemont-frontend.tar docker-compose.prod.yml \
  root@142.93.167.59:/root/apps/nolemont-deploy/
```

Pre pokretanja proveri da postojeći serverski `.env` sadrži produkcione
vrednosti i da `DOCKER_IMAGE` nema razmak na kraju:

```dotenv
PORT=3020
APP_ENVIRONMENT=production
DOCKER_IMAGE=nolemont-frontend:prod
NEXTAUTH_URL=http://142.93.167.59:3020
NEXTAUTH_SECRET=<dugacak-produkcioni-secret>
APP_LOGIN_USERNAME=admin
APP_LOGIN_PASSWORD=<produkcijska-lozinka>
NEXT_PUBLIC_API_URL=https://API-DOMEN/api/v1
NEXT_PUBLIC_URL=http://142.93.167.59:3020
API_URL=https://API-DOMEN/api/v1
OPENAPI_SCHEMA_URL=https://API-DOMEN/api/v1-json
```

Učitavanje image-a i pokretanje aplikacije:

```bash
ssh root@142.93.167.59
cd /root/apps/nolemont-deploy

docker load -i nolemont-frontend.tar
docker compose --env-file .env -f docker-compose.prod.yml up -d --force-recreate

docker compose -f docker-compose.prod.yml ps
docker logs -f nolemont-frontend-app
```

Aplikacija je dostupna na `http://142.93.167.59:3020`. Posle svake promene
`NEXT_PUBLIC_*` vrednosti moraš ponovo uraditi `docker build` i `docker save`,
jer se te vrednosti ugrađuju tokom Next.js builda.

## Nasleđeni starter moduli

Repozitorijum sadrži stare API klijente i komponente za users, roles, products,
passports i actors module. Oni nisu deo aktivnog Nolemont toka. Novi poslovni
kod treba držati unutar `app/nolemont` i povezivati preko `NolemontApi` ugovora.
