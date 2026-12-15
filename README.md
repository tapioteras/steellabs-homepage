# Steel Labs — kotisivut

Steel Labsin kotisivu (steellabs.io). React + TypeScript + Vite, ei taustavarastoa.

## Ajaminen paikallisesti

```bash
npm install
npm run dev
```

Avaa selaimessa osoite, jonka `npm run dev` tulostaa (oletuksena http://localhost:5173).

## Kielet ja hakukonenäkyvyys

- Suomi on juuressa (`/`), englanti polussa `/en/`. Kieli päätellään osoitteesta, ja kielivalitsin on tavallinen linkki.
- `npm run build` esirenderöi kummankin kielen valmiiksi HTML:ksi (`scripts/prerender.mjs` + `src/entry-server.tsx`), joten hakukoneet ja linkkiesikatselut näkevät koko sisällön ilman JavaScriptiä.
- Otsikot, kuvaukset, canonical, hreflang, Open Graph ja JSON-LD syntyvät `src/i18n/content.ts`:n sisällöstä (`head()` tiedostossa `src/entry-server.tsx`). Build kirjoittaa myös `sitemap.xml`:n.
- Jakokuvat ovat `public/og-fi.png` ja `public/og-en.png` (1200×630).

## Tuotantoversion kääntäminen

```bash
npm run build
```

Lopputulos syntyy `dist/`-kansioon. Voit esikatsella sitä komennolla `npm run preview`.

## Julkaisu GitHub Pagesiin

1. Varmista, että repo on pushattu GitHubiin ja että sinulla on kirjoitusoikeus siihen.
2. Aja:

   ```bash
   npm run deploy
   ```

   Tämä kääntää sivuston ja julkaisee `dist/`-kansion sisällön `gh-pages`-haaraan (käyttää `gh-pages`-pakettia).
3. Mene GitHubissa repon **Settings → Pages** -välilehdelle ja valitse lähteeksi `gh-pages`-haara (juurihakemisto `/`).
4. Custom-domain on jo valmiiksi asetettu `public/CNAME`-tiedostossa (`steellabs.io`) — GitHub täyttää domain-kentän automaattisesti ensimmäisen julkaisun jälkeen. Muista vielä osoittaa DNS (A/ALIAS-tietueet GitHub Pagesin IP-osoitteisiin tai CNAME `<käyttäjä>.github.io`) domainin rekisterinpitäjän puolella.

## Blogi

- Sivut: `/blog/` (fi) ja `/en/blog/` (en), postaukset omissa poluissaan. Kaikki reitit ovat `src/routes.ts`:ssä, ja `npm run build` esirenderöi jokaisen omaksi HTML:kseen.
- Uusi postaus: lisää merkintä `src/blog/posts.ts`:ään (slug, otsikko, kuvaus ja luvut kummallekin kielelle) ja tekstikomponentti `src/blog/`-kansioon (ks. `EnergyPost.tsx`). Lukujen `id`:t vastaavat tekstin `<h2 id>`-otsikoita.
- Jakokuva (WhatsApp, LinkedIn jne.): 1200×630 PNG kansioon `public/blog/`, alle ~300 kt. Postaussivu saa omat `og:`-tagit, `article:`-tagit ja BlogPosting-JSON-LD:n.

### Blogitekstin muokkaus

- Postausten teksti on Markdownina kansiossa `src/blog/content/` (`<id>.fi.md`, `<id>.en.md`). Muoto on kuvattu tiedoston `src/blog/markdown.tsx` alussa: `> ingressi`, `## Otsikko {#ankkuri | Lyhyt nimi}`, `- lista`, `**lihavointi**`, `::diagram kuvateksti`, `::shot tiedosto.webp 1600x600 kuvateksti`.
- Muokkaus suoraan sivulla: `npm run dev`, avaa postaus ja paina lukunäkymän yläpalkista **Muokkaa**. Otsikkoa, kuvausta ja tekstiä voi muokata paikallaan (Ctrl+B lihavoi), ja **Tallenna** (tai Ctrl+S) kirjoittaa muutokset Markdown-tiedostoon. Kuvatekstit ja kuvat muokataan tiedostossa.
- Muokkaustila on vain kehityspalvelimessa: julkaistulla sivulla ei ole muokkausnappeja eikä tallennusrajapintaa.
