# WebSocket demo

Aplikacija prenosi video s kamere iz jednog preglednika u drugi pomoću WebRTC-a. Laravel Reverb preko WebSocketa razmjenjuje signale potrebne za uspostavljanje video veze.

## Prvo pokretanje na Windowsu

Komande pokreni u PowerShellu iz foldera projekta. Potrebni su PHP 8.4, Composer, Node.js i npm.

Na novoj kopiji projekta pokreni:

```powershell
composer install
Copy-Item .env.example .env
php artisan key:generate
if (-not (Test-Path database/database.sqlite)) { New-Item -ItemType File database/database.sqlite }
php artisan migrate
npm.cmd ci
```

U `.env` postavi sljedeće vrijednosti. Zamijeni postojeće linije za iste varijable i zadrži postojeće Reverb pristupne podatke ako su već postavljeni.

```dotenv
APP_URL=http://127.0.0.1:8000
BROADCAST_CONNECTION=reverb

REVERB_APP_ID=websocket-demo
REVERB_APP_KEY=websocket-demo-local-key
REVERB_APP_SECRET=websocket-demo-local-secret
REVERB_HOST=127.0.0.1
REVERB_SERVER_PORT=8081
REVERB_PORT=8081
REVERB_SCHEME=http

VITE_REVERB_APP_KEY="${REVERB_APP_KEY}"
VITE_REVERB_HOST="${REVERB_HOST}"
VITE_REVERB_PORT="${REVERB_PORT}"
VITE_REVERB_SCHEME="${REVERB_SCHEME}"
```

## Test na jednom laptopu

U prvom terminalu pokreni Laravel i Vite:

```powershell
composer run dev
```

U drugom terminalu pokreni Reverb:

```powershell
php artisan reverb:start --host=127.0.0.1 --port=8081
```

Otvori [http://127.0.0.1:8000](http://127.0.0.1:8000) i klikni **Otvori sobu**. Klikni **Gledaj video** i pričekaj poruku **Receiver je spreman**. U kartici sa sobom klikni **Šalji video**, pa **Pokreni video**. Dozvoli pristup kameri kad preglednik zatraži dozvolu.

## Test na dva laptopa preko Wi-Fija

Spoji oba laptopa na isti Wi-Fi. Laravel i Reverb pokreni samo na prvom laptopu, koji će u ovom primjeru slati video sa svoje kamere.

### Zašto koristimo dvije IP adrese?

- `127.0.0.1` je lokalna adresa uređaja. Kad je otvoriš na drugom laptopu, preglednik traži aplikaciju na tom laptopu.
- `192.168.0.10` je Wi-Fi adresa prvog laptopa u ovom primjeru. Drugi laptop preko nje pristupa stranici na portu `8000` i WebSocket serveru na portu `8081`.

Na prvom laptopu pokreni `ipconfig` i pod **Wireless LAN adapter Wi-Fi** pronađi **IPv4 Address**. Ako je adresa drugačija, koristi je svuda gdje u primjeru piše `192.168.0.10`.

### Pokretanje servera

1. Zaustavi `composer run dev` i Reverb ako već rade. U `.env` promijeni sljedeće linije:

   ```dotenv
   APP_URL=http://192.168.0.10:8000
   VITE_REVERB_HOST=192.168.0.10
   ```

   `VITE_REVERB_HOST` je adresa koju koriste preglednici. Laravel šalje signale Reverb serveru na istom računaru preko `REVERB_HOST=127.0.0.1`.

2. U prvom terminalu izgradi frontend i pokreni Laravel:

   ```powershell
   php artisan config:clear
   npm.cmd run build
   php artisan serve --host=0.0.0.0 --port=8000
   ```

   Ponovi `npm.cmd run build` nakon promjene `VITE_REVERB_HOST` jer se ta vrijednost ugrađuje u JavaScript.

3. U drugom terminalu pokreni Reverb:

   ```powershell
   php artisan reverb:start --host=0.0.0.0 --port=8081
   ```

   Parametar `--host=0.0.0.0` omogućava da serveri primaju veze i preko Wi-Fi mreže.

### Povezivanje u istoj sobi

1. Na prvom laptopu otvori [http://127.0.0.1:8000](http://127.0.0.1:8000) i klikni **Otvori sobu**.
2. Na drugom laptopu otvori kopiranu adresu sobe s Wi-Fi adresom prvog laptopa. Na primjer, `http://127.0.0.1:8000/room/abc123` postaje `http://192.168.0.10:8000/room/abc123`. Zadrži isti dio iza `/room/`.
3. Na drugom laptopu klikni **Gledaj video** i pričekaj poruku **Receiver je spreman**.
4. Na prvom laptopu klikni **Šalji video**, pa **Pokreni video** i dozvoli pristup kameri. Preglednik dopušta pristup kameri na lokalnoj adresi `127.0.0.1` preko HTTP-a. Za slanje videa sa stranice otvorene preko Wi-Fi adrese koristi HTTPS. [Pravila preglednika za pristup kameri](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)

### Ako drugi laptop ne može uspostaviti vezu

- **Stranica se ne otvara.** Provjeri Wi-Fi adresu, jesu li laptopi na istoj mreži i dopušta li Windows Firewall dolazni TCP promet na portu `8000` na privatnoj mreži.
- **Stranica se otvara, ali receiver nije spreman.** Provjeri radi li Reverb na portu `8081`, dopušta li firewall dolazni TCP promet na tom portu i je li frontend ponovo izgrađen nakon promjene `VITE_REVERB_HOST`.
- **Receiver je spreman, ali nema slike.** Provjeri koriste li oba laptopa istu sobu, je li kamera dozvoljena i je li receiver bio spreman prije klika na **Pokreni video**. Ako je video već pokrenut, prekini prijenos i pokreni ga ponovo.
