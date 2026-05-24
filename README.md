# 🍺 Tallinnan valloitus 2026 — Reissupeli

Moninpeli Tallinna-reissulle. Pisteitä kertyy suorituksista ja juoduista oluista. Tulokset synkronoituvat reaaliajassa kaikkien puhelimille Firebase-yhteyden kautta.

---

## Käyttöönotto — 4 vaihetta

### 1. GitHub-repositorio

1. Luo uusi repo osoitteessa [github.com/new](https://github.com/new)
   - Nimi: `tallinna-peli`
   - Visibility: **Public**
2. Lataa tämä zip, pura ja pushaa:
   ```bash
   cd tallinna-peli
   git init
   git add .
   git commit -m "init"
   git branch -M main
   git remote add origin https://github.com/SINUN-KÄYTTÄJÄNIMI/tallinna-peli.git
   git push -u origin main
   ```

---

### 2. Firebase-projekti

1. Mene osoitteeseen [console.firebase.google.com](https://console.firebase.google.com)
2. **Add project** → anna nimi (esim. `tallinna-peli`) → luo projekti
3. Vasemmalta: **Build → Realtime Database → Create database**
   - Valitse sijainti: `europe-west1`
   - Aloita **test mode** -säännöillä (muuta myöhemmin jos tarvii)
4. Vasemmalta: **Project settings** (hammasratas) → **Your apps → Add app → Web (`</>`)**
   - Anna nimi, klikkaa **Register**
   - Kopioi `firebaseConfig`-objekti

5. Avaa tiedosto `src/firebaseConfig.js` ja **korvaa PASTE_HERE-kohdat** kopioimillasi arvoilla:
   ```js
   const firebaseConfig = {
     apiKey:            "AIza...",
     authDomain:        "tallinna-peli.firebaseapp.com",
     databaseURL:       "https://tallinna-peli-default-rtdb.europe-west1.firebasedatabase.app",
     projectId:         "tallinna-peli",
     storageBucket:     "tallinna-peli.appspot.com",
     messagingSenderId: "123456789",
     appId:             "1:123...",
   };
   ```
   > ⚠️ `databaseURL` on tärkein — löytyy Realtime Database -sivulta

6. Commitoi ja pushaa muutos:
   ```bash
   git add src/firebaseConfig.js
   git commit -m "add firebase config"
   git push
   ```

---

### 3. GitHub Pages käyttöön

1. Mene GitHub-reposi **Settings → Pages**
2. Source: **GitHub Actions**
3. Push käynnistää buildin automaattisesti — odota ~1 min
4. Sivusto on osoitteessa:
   ```
   https://SINUN-KÄYTTÄJÄNIMI.github.io/tallinna-peli/
   ```

---

### 4. Jaa linkki porukalle

Lähetä URL WhatsAppiin — jokainen avaa sen omalla puhelimellaan, valitsee nimensä ja alkaa kerätä pisteitä. Tulokset näkyvät reaaliajassa kaikille.

---

## Paikallinen kehitys

```bash
npm install
npm run dev
```

Avautuu osoitteeseen `http://localhost:5173`

---

## Projektirakenne

```
tallinna-peli/
├── src/
│   ├── App.jsx           # Peli
│   ├── firebaseConfig.js # 🔧 Täytä tänne Firebase-tunnukset
│   └── main.jsx
├── .github/
│   └── workflows/
│       └── deploy.yml    # Automaattinen deploy GitHubiin
├── index.html
├── package.json
└── vite.config.js
```
