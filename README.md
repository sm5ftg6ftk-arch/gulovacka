# Gulovačka 3D – vlastný server

3D gulovačka pre 2 tímy (najviac 5 proti 5). Hráč otvorí link, napíše meno, vyberie tím a hrá.

## Čo je v priečinku

- `server.js` – malý server (Node.js + Socket.IO), ktorý len posiela správy medzi hráčmi
- `public/index.html` – celá hra (3D cez three.js)
- `package.json` – zoznam knižníc, ktoré server potrebuje
- `render.yaml` – nastavenie pre bezplatný hosting Render

## Nahratie na internet zadarmo (Render)

1. **Účet na GitHube:** ak ho nemáš, založ si ho na https://github.com.
2. **Nový repozitár:** vpravo hore klikni na **+ → New repository**, nazvi ho `gulovacka`, nechaj ho **Public** a klikni na **Create repository**.
3. **Nahraj súbory:** na stránke repozitára klikni na **uploading an existing file** a pretiahni tam **všetko z tohto priečinka** (`server.js`, `package.json`, `package-lock.json`, `render.yaml`, `README.md`, `.gitignore` a celý priečinok `public`). Dole klikni na **Commit changes**.
4. **Účet na Render:** založ si ho na https://render.com cez **Sign in with GitHub**.
5. **Nová služba:** v Render klikni na **+ New → Web Service** a vyber repozitár `gulovacka` (Render si od teba vypýta povolenie čítať GitHub).
6. **Nastavenia:**
   - Language: **Node**
   - Build Command: `npm install`
   - Start Command: `node server.js`
   - Instance Type: **Free**
7. **Spusti:** klikni na **Deploy Web Service**. Po 1–3 minútach dostaneš adresu, napríklad `https://gulovacka-abcd.onrender.com`. To je link, ktorý pošleš kamarátom.

Keď neskôr na GitHube zmeníš súbory, Render hru sám nahrá nanovo.

## Dobré vedieť

- Bezplatný server po **15 minútach bez hráčov zaspí**. Prvé otvorenie potom trvá asi pol minúty až minútu, kým sa zobudí. Počas hry nezaspí.
- Server si nič neukladá. Skóre platí len počas kola.
- Na jednom serveri môže naraz bežať viac hier (Hra č. 1, 2, …). Každá má najviac 10 hráčov.

## Spustenie na vlastnom počítači (nepovinné)

Treba mať nainštalovaný Node.js 18 alebo novší (https://nodejs.org). Potom v tomto priečinku spusti:

```
npm install
npm start
```

a otvor http://localhost:3000. Ostatní na tej istej Wi-Fi sa pripoja cez IP adresu tvojho počítača, napríklad `http://192.168.1.20:3000`.
