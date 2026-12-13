# Nutrivero – web (poznámky pro správu)

Statický web bez frameworku. Všechny texty se upravují v `_src/` a hotové stránky vygeneruje skript
`_src/build.py`. Web má tři cíle nasazení:

> **Stav od 30. 10. 2026:** ostrý web běží na https://nutrivero.cz/ (cíl `production`, v `config.json`
> nastavený jako výchozí `TARGET`; Netlify, web `nutrivero-nahled` s připojenou doménou). Aktuální stav
> nasazení, DNS, e-mailu a Search Console popisuje `README.md` v kořeni projektu – má přednost před
> staršími poznámkami o náhledech níže.

| Cíl | Kde běží | Adresa | Indexace | Kontaktní formulář |
|---|---|---|---|---|
| `netlify-nahled` | Netlify, web `nutrivero-nahled` (ID `0e049152-4ae2-4324-a1bf-d60fa1261180`), v kořeni | https://nutrivero-nahled.netlify.app/ | **ne** – `noindex,nofollow` | ano (Netlify Forms) |
| `preview` | GitHub Pages, veřejný repozitář `OndrejKamaryt/nutrivero-nahled` | https://ondrejkamaryt.github.io/nutrivero-nahled/ (podsložka `/nutrivero-nahled`) | **ne** – `noindex,nofollow` | **ne** – odeslání skončí chybou s odkazem na e-mail |
| `production` (výchozí) | Netlify, web `nutrivero-nahled` s vlastní doménou, v kořeni (ostrý od 30. 10. 2026) | https://nutrivero.cz/ | ano – `index,follow` | ano (Netlify Forms) |

Přepnutí mezi náhledem a ostrým webem je jen otázka buildu s jiným `--target` – zdrojové soubory
se nemění. Náhled na GitHub Pages zatím zůstává (nasazuje ho GitHub Actions), ale kontaktní formulář
na něm nefunguje – GitHub Pages neumí přijímat odeslané formuláře.

## Struktura složek

```
_src/                    zdroje – TADY se edituje
  config.json            hodnoty tokenů: společné + "targets" (netlify-nahled / preview / production)
  build.py               sestaví HTML, robots.txt a sitemap.xml (sitemap jen u ostrého webu)
  index.html             hlavní stránka (včetně kontaktního formuláře a formuláře na Vánoční survival guide)
  workshop.html          stránka workshopu /workshop/ (vlastní rozvržení, přihláška přes Netlify Forms)
  workshop-dekujeme.html děkovací stránka /workshop/dekujeme/ s odkazem na Google Meet (noindex, není v sitemap)
  page-template.html     společná šablona podstránek (hlavička, patička, <head>)
  404.html               stránka „nenalezeno“
  legal/*.html           obsah podstránek: právní texty (GDPR, cookies, obchodní podmínky, odstoupení)
                         a dekujeme.html (poděkování po odeslání formuláře bez JavaScriptu, noindex),
                         vanocni-guide.html (odkaz na guide po odeslání formuláře „guide“ bez JavaScriptu, noindex)
  robots.txt             robots.txt ostrého webu (povoleno + odkaz na sitemap)
  robots-preview.txt     robots.txt náhledu (Disallow: /)
  sitemap.xml            šablona sitemap s tokeny (jen ostrý web; náhled sitemap nemá)
site/                    statické soubory + výchozí výstup buildu (HTML v site/ needitujte, build ho přepíše)
  .nojekyll              GitHub Pages: nezpracovávat web Jekyllem (kopíruje se jen do cíle preview)
  _headers               HTTP hlavičky pro Netlify (CSP, HSTS, cache …) – jen cíle s NETLIFY true
  _redirects             301 přesměrování starých/krátkých adres (/gdpr, /vop …) – jen cíle s NETLIFY true
  site.webmanifest, favicon.ico, apple-touch-icon.png
  assets/css/            fonts.css (DM Sans, hostováno lokálně), site.css, consent.css,
                         workshop.css (jen stránka workshopu a její děkovací stránka)
  assets/js/             site.js, consent.js (cookie lišta, nastavení, Google Analytics a Meta pixel po souhlasu)
  assets/fonts/          DM Sans (woff2) + licence OFL
  assets/img/            fotky (webp/jpg), ikony, icons/, og-image-4.jpg (náhled pro sociální sítě,
                         1200×630; starší og-image-2.jpg a og-image.jpg smažte, až na ně nebude nic odkazovat)
nutrivero-web-hotov/     původní návrh (prototyp) – jen pro referenci, nenasazuje se
```

## Úprava textů

- Hlavní stránka a podstránky: upravte příslušný soubor v `_src/` (nikoli v `site/`).
- Právní texty a další podstránky: `_src/legal/<adresa>.html`. První řádek je komentář `<!--meta {...} -->`
  s titulkem, popisem pro vyhledávače, nadpisem H1 a úvodní větou – při změně zachovejte platný JSON.
  Volitelně:
  - `"robots": "noindex,nofollow"` – vlastní robots stránky (jinak platí `%%ROBOTS%%` cíle). Uplatní se jen
    u ostrého webu; náhledy mají vždy `noindex,nofollow`.
  - `"sitemap": false` – stránka nemá být v sitemap ostrého webu (např. `dekujeme.html`).

  Seznam adres v `_src/sitemap.xml` je psaný ručně. Build ho u ostrého webu porovná se stránkami:
  stránka se `"sitemap": false` nebo s `noindex` v sitemap = **chyba**, indexovatelná stránka, která
  v sitemap chybí, = upozornění. Novou indexovatelnou podstránku proto doplňte i do `_src/sitemap.xml`.
- Při podstatné změně obchodních podmínek nebo formuláře pro odstoupení změňte v `config.json` datum `UPDATED`
  (formát `30. 10. 2026`), při změně zásad zpracování osobních údajů nebo zásad cookies datum `ZASADY_UPDATED`. Data jsou zvlášť,
  aby změna zásad neposunula datum účinnosti obchodních podmínek.
  Při podstatné změně obsahu hlavní stránky nebo stránky workshopu změňte `HOME_UPDATED_ISO` (formát `2026-10-30`).
  Všechna tři data jsou `lastmod` v sitemap – měňte je jen při skutečné změně obsahu, ne při každém buildu.
- Hosting v právních textech uvádějte **jen tokeny** `%%HOSTING_NAME%%`, `%%HOSTING_SERVICE%%`,
  `%%HOSTING_ADDRESS%%`, `%%HOSTING_PRIVACY_URL%%` – náhled tak uvede GitHub, ostrý web Netlify.
- Odkazy a obrázky pište jako kořenové cesty (`/cookies/`, `/assets/img/…`). Build před ně u náhledu
  sám doplní `/nutrivero-nahled` (atributy `href`, `src`, `srcset`, `imagesrcset`, `poster`, `action`,
  `data-src`). Inline `style="…url(/…)"` nepoužívejte – v podsložce by nefungoval (build ho odmítne).
  V CSS používejte cesty relativní k CSS souboru (`url(../fonts/…)`).
- Česká typografie: za jednopísmennými předložkami a spojkami (k, s, v, z, o, u, i, a) a mezi číslem
  a jednotkou (3 900&nbsp;Kč, 30&nbsp;minut) používejte nezlomitelnou mezeru `&nbsp;`.
- Po každé změně spusťte build (viz níže) a zkontrolujte výsledek.

## Tokeny a config.json

V textech se píšou tokeny `%%NAZEV%%`, build je nahradí hodnotami z `_src/config.json`.
Kořen `config.json` obsahuje **společné** hodnoty, `targets.netlify-nahled`, `targets.preview`
a `targets.production` hodnoty **cíle**, které společné doplní nebo přepíšou. `TARGET` určuje výchozí
cíl (`"production"`). Klíče začínající `_` jsou komentáře.

| Token | Kde | Význam |
|---|---|---|
| `%%JMENO%%` | společné | jméno provozovatelky |
| `%%ICO%%` | společné | IČO |
| `%%ADRESA%%` | společné | místo podnikání |
| `%%EMAIL%%` | společné | kontaktní e-mail (i pro odkazy `mailto:`) |
| `%%TELEFON%%` | společné | telefon pro zobrazení, např. `+420 777 123 456` |
| `%%TELEFON_HREF%%` | společné | telefon pro odkaz `tel:`, bez mezer, např. `+420777123456` |
| `%%UPDATED%%` | společné | datum účinnosti obchodních podmínek a formuláře pro odstoupení (formát `26. 10. 2026`) |
| `%%ZASADY_UPDATED%%` | společné | datum účinnosti zásad zpracování osobních údajů a zásad používání cookies (stejný formát) |
| `%%HOME_UPDATED_ISO%%` | společné | datum poslední podstatné změny hlavní stránky a stránky workshopu, `RRRR-MM-DD` (`lastmod` v sitemap) |
| `%%REZERVACE_URL%%` | společné | rezervační stránka Google Kalendáře pro vložení (s `?gv=true`) |
| `%%REZERVACE_LINK%%` | společné | stejná adresa bez `gv` – odkaz „otevřít v novém okně“ |
| `%%GA_ID%%` | společné | Measurement ID služby Google Analytics 4 (`G-XXXXXXXXXX`); **prázdné = Google Analytics vypnuté** (kategorie Analytické se v liště nezobrazí). Viz [Měření se souhlasem](#měření-se-souhlasem-google-analytics-a-meta-pixel) |
| `%%META_PIXEL_ID%%` | společné | ID pixelu (datové sady) Meta, jen číslice (`2179144532809624`); prázdné = Meta pixel vypnutý |
| `%%SITE_URL%%` | cíl | adresa webu bez koncového lomítka, včetně podsložky (kanonické URL, sitemap, OG) |
| `%%BASE_PATH%%` | cíl | podsložka, ve které web běží: `/nutrivero-nahled` u náhledu na GitHub Pages, `""` na Netlify (náhled i ostrý web) |
| `PREVIEW` | cíl | `true` = náhled (noindex, `robots.txt` s `Disallow: /`, bez sitemap), `false` = ostrý web; není to token, řídí `%%ROBOTS%%` |
| `NETLIFY` | cíl | `true` = web běží na Netlify: build do výstupu zkopíruje `_headers` a `_redirects` (u náhledu do `_headers` připíše `X-Robots-Tag: noindex, nofollow`) a funguje kontaktní formulář; `false` = GitHub Pages (kopíruje se `.nojekyll`). Není to token |
| `%%HOSTING_NAME%%` | cíl | provozovatel hostingu (`Netlify, Inc.` / `GitHub, Inc.`) |
| `%%HOSTING_SERVICE%%` | cíl | název služby (`Netlify` / `GitHub Pages`) |
| `%%HOSTING_ADDRESS%%` | cíl | adresa provozovatele hostingu |
| `%%HOSTING_PRIVACY_URL%%` | cíl | odkaz na jeho zásady ochrany osobních údajů |
| `%%ROBOTS%%` | build | `noindex,nofollow` (náhled) / `index,follow` (ostrý web); u podstránky ho může přepsat `"robots"` v meta |
| `%%ROBOTS_404%%` | build | robots stránky 404: `noindex,nofollow` (náhled) / `noindex,follow` (ostrý web) |
| `%%UPDATED_ISO%%` | build | `UPDATED` ve tvaru `RRRR-MM-DD` (`lastmod` obchodních podmínek a odstoupení v sitemap) |
| `%%ZASADY_UPDATED_ISO%%` | build | `ZASADY_UPDATED` ve tvaru `RRRR-MM-DD` (`lastmod` zásad zpracování osobních údajů a stránky o cookies) |
| `%%BUILD_DATE%%` | build | datum buildu (`RRRR-MM-DD`); do sitemap se nepoužívá |

Cesta v `SITE_URL` musí odpovídat `BASE_PATH`, jinak build skončí chybou.

Build s `--strict` odmítne zástupné hodnoty začínající `[` (např. `[e-mail]`); používejte ho před ostrým spuštěním.

### Kontaktní formulář (Netlify Forms)

- Formulář v sekci `#kontakt` (`_src/index.html`) zpracovává **Netlify Forms**: Netlify ho při každém
  nasazení najde v hotovém HTML (atributy `data-netlify="true"` a `name="kontakt"`), zprávy ukládá
  a posílá upozornění e-mailem. Žádná další služba ani klíč v `config.json` není potřeba.
- S JavaScriptem odešle `site/assets/js/site.js` formulář AJAXem (`POST /`, `application/x-www-form-urlencoded`)
  a poděkování se ukáže přímo na stránce; při chybě nebo po 20 s bez odpovědi se zobrazí výzva napsat
  na e-mail. Bez JavaScriptu se formulář odešle klasicky na `/dekujeme/` (stránka `_src/legal/dekujeme.html`,
  `noindex`, není v sitemap).
- Názvy polí jsou klíče v Netlify – **neměňte je**: `jmeno` (titulek zprávy v Netlify, musí být první
  textové pole), `email` (nastaví Reply-To upozornění, takže stačí odpovědět), `telefon`, `zajem`,
  `zprava` (text zprávy). Skrytá pole: `form-name` (název formuláře, nutné pro AJAX), `subject`
  (předmět upozornění, `%{submissionId}` doplní Netlify) a `bot-field` (past na roboty, `netlify-honeypot`).
  Tlačítka „Rezervovat konzultaci“ v ceníku předvyplní `zajem` a `zprava` (atributy `data-kontakt-zajem`,
  `data-kontakt-zprava`).
- Spam filtruje Netlify (past `bot-field` a služba Akismet). Zprávy označené jako spam jsou v administraci
  zvlášť (Forms → kontakt, přepínač spamu) – občas je zkontrolujte.
- CSP (meta ve všech šablonách i `site/_headers`) povoluje pro odeslání formuláře jen vlastní web (`connect-src 'self'`;
  domény Googlu a Mety v CSP slouží jen měření se souhlasem)
  a `form-action 'self' mailto:`.
- Lokálně ani na GitHub Pages (cíl `preview`) formulář nefunguje – odeslání skončí chybovou hláškou
  s e-mailem. Vyzkoušejte ho na https://nutrivero-nahled.netlify.app/.
- Zásady GDPR popisují formulář v tabulce účelů (`#ucely`, řádek „Odpovědi na dotazy“) a mezi příjemci
  (`#prijemci`, „poskytovatel hostingu webu a kontaktního formuláře“) v `_src/legal/ochrana-osobnich-udaju.html`,
  službu Netlify Forms jmenovitě uvádějí zásady cookies (`_src/legal/cookies.html`); krátké upozornění
  je i pod tlačítkem „Odeslat zprávu“ – při změně služby upravte všechna tato místa.
- Odeslané zprávy zůstávají v Netlify, dokud je nesmažete. Mažte je podle lhůt uvedených v zásadách
  (v detailu zprávy v Forms → kontakt), případně je předtím exportujte do CSV.

**Jednorázové nastavení v Netlify** (u každého webu zvlášť – `nutrivero-nahled` i budoucí ostrý web):

1. Netlify → web → **Forms** → **Enable form detection**. Detekce probíhá při nasazení, takže po zapnutí
   web **znovu nasaďte** (viz níže); pak se v Forms objeví formulář `kontakt`.
2. Forms → **Form notifications** → **Add notification** → **Email notification** → formulář `kontakt`,
   adresa `info@nutrivero.cz`.
3. Odešlete zkušební zprávu a ověřte, že je v Netlify (Forms → kontakt) a že dorazil e-mail
   (zkontrolujte i složku se spamem ve schránce).

Odeslané zprávy najdete v administraci Netlify: web → **Forms** → **kontakt** (export do CSV tamtéž).

### Workshop (stránka /workshop/, formulář „workshop“)

Od 10. 11. 2026 má web stránku workshopu podle návrhu majitelky „Nutrivero workshop na webu“ (mobil 390 px,
počítač 1440 px). Vede na ni položka **Webináře** v menu (hlavní stránka, podstránky i stránka 404); pruh
nad hlavičkou hlavní stránky byl 18. 11. 2026 odstraněn.

- Zdroje: `_src/workshop.html` → `/workshop/` (indexovatelná, je v sitemap), `_src/workshop-dekujeme.html` →
  `/workshop/dekujeme/` (`noindex`, není v sitemap), styl `site/assets/css/workshop.css`, obsluha formuláře a pruhu
  v `site/assets/js/site.js`. Obě stránky jsou samostatné (seznam `STANDALONE_PAGES` v `build.py`), nepoužívají
  `page-template.html`. Fotka v úvodu je výřez `tereza-stul-detail-*` (stejná fotka jako na hlavní stránce).
- **Přihláška** je druhý formulář Netlify Forms, `name="workshop"`. Pole (neměňte názvy): `jmeno`, `email`,
  `telefon` (nepovinné), `souhlas-novinky` (nepovinný souhlas se zasíláním tipů a nabídek; hodnota `ano`, u přihlášky
  bez zaškrtnutí pole chybí), skrytá `form-name`, `subject`, `akce` (název a termín akce) a past `bot-field`.
  S JavaScriptem se odešle AJAXem na `/` a `site.js` pak přesměruje na `/workshop/dekujeme/`; bez JavaScriptu
  se odešle klasicky přímo tam. Při chybě se pod formulářem ukáže výzva napsat e-mail.
- **V Netlify:** formulář `workshop` se po nasazení 10. 11. 2026 objevil ve Forms. E-mailové upozornění bylo v tu chvíli
  jedno a bez omezení na formulář, mělo by tedy platit i pro přihlášky; ověřte to zkušební přihláškou
  (Forms → Form notifications).
  Odkaz na Google Meet den předem rozesílá majitelka sama (export přihlášek do CSV ve Forms → workshop).
  Souhlas se zasíláním tipů mají jen přihlášky s `souhlas-novinky = ano`; přihlášky mažte podle lhůt v zásadách.
- **Děkovací stránka** ukazuje odkaz na Google Meet a tlačítko „Přidat do Google Kalendáře“. Je statická, takže
  ji uvidí každý, kdo zná její adresu.
- **Měření:** úspěšná přihláška pošle signál `nv:registration` → se souhlasem GA `sign_up` a Meta
  `CompleteRegistration` (bez údajů z formuláře). Bez JavaScriptu se neměří.
- **Pruh na hlavní stránce** byl 18. 11. 2026 z `_src/index.html` odstraněn. Styl `.ws-pruh` v `site.css`
  a obsluha `data-skryt-po` v `site.js` zůstaly, pro další akci stačí vrátit `<aside class="ws-pruh">` nad hlavičku
  (předlohu najdete v historii gitu, commit f321359). Atribut `data-skryt-po` je konec akce (ISO 8601 s časovým
  pásmem); po něm pruh `site.js` skryje a build na prošlý termín upozorní.
- **Termín:** 2. 12. 2026 přesunut z 19. 11. 2026 na **neděli 24. 1. 2027 v 19:00** (45 minut, odkaz na Google Meet
  zůstal stejný). Přihlášky na oba termíny jsou v jednom formuláři `workshop`, rozliší je skryté pole `akce`.
- **Nový termín nebo jiná akce** – termín a název jsou v textu na více místech (hledejte `24.` a `neděl`):
  `_src/workshop.html` (title, description, og/twitter, JSON-LD `Event`, úvodní pás, karta Kdy / Kde / Jak dlouho,
  blok Přihláška, skryté pole `akce`), `_src/workshop-dekujeme.html` (termín, odkaz na Meet dvakrát, odkaz do
  Google Kalendáře), pruh v `_src/index.html` (text a `data-skryt-po`). Pak změňte `HOME_UPDATED_ISO` a zvyšte `?v=`.
- **Po akci** stránka sama nic nezmění (kromě pruhu): přihláška i odkaz na Meet zůstávají, dokud je neupravíte.
- Právní texty: zásady zpracování osobních údajů (řádek „Webináře, kurzy a další akce“, souhlas se zasíláním tipů)
  a zásady cookies (odstavec „Přihláška na webinář nebo jinou akci“, události v kapitolách 6 a 7).

### Vánoční survival guide (formulář „guide“, sezónní)

Od 2. 12. 2026 podle návrhu „Nutrivero web A vanocni guide“ z Claude Design: tlačítko **Vánoční survival guide zdarma**
v úvodu hlavní stránky (pod štítkem s dárkem, který je od té doby obrysový) a sekce `#vanocni-guide` před Častými
otázkami s obálkou (`guide-titulka-300/460.webp`, `guide-titulka-460.jpg`) a formulářem.

- **Formulář** je třetí formulář Netlify Forms, `name="guide"`. Pole (neměňte názvy): `email` (povinné), `jmeno`
  (nepovinné), `souhlas-novinky` (souhlas se zasíláním tipů a nabídek, od 9. 12. 2026 povinný; hodnota `ano`, jinak pole
  chybí), skrytá `form-name`, `subject`, `material` (o jaký materiál jde) a past `bot-field`.
- **Průběh:** s JavaScriptem `site.js` po odeslání hned otevře guide v nové záložce (adresa v `data-guide-url`
  formuláře), žádost uloží AJAXem na `/` a místo formuláře ukáže poděkování s odkazem na guide. Při chybě vyzve
  zkusit to znovu a nabídne odkaz na guide. Bez JavaScriptu se formulář odešle na `/vanocni-guide/`
  (`_src/legal/vanocni-guide.html`, `noindex`, mimo sitemap), kde je odkaz na guide.
- **Proti návrhu:** v návrhu tlačítko jen otevřelo PDF a e-mail nikam neodešlo. Web ho ukládá do Netlify Forms,
  jinak by povinný e-mail i souhlas se zasíláním tipů neměly smysl.
- **Povinný souhlas (od 9. 12. 2026, pokyn majitelky):** zaškrtávátko `souhlas-novinky` má atribut `required`,
  takže bez zaškrtnutí prohlížeč formulář neodešle a guide se neotevře (platí s JavaScriptem i bez něj). Počítají
  s tím čtyři místa: popisek zaškrtávátka („(povinné)“, od 13. 12. 2026, protože majitelka povinnost na webu
  neviděla), úvodní odstavec sekce („zaškrtněte odběr tipů“) a v zásadách zpracování osobních údajů řádek
  „Materiály zdarma ke stažení“ a kapitola 8. Kdyby se souhlas vrátil na nepovinný, upravte všechna čtyři.
- **PDF** leží na Disku Google (odkaz z návrhu) a musí zůstat sdílené „kdokoli s odkazem“. Při změně souboru změňte
  odkaz v `_src/index.html` (`data-guide-url`, odkaz v poděkování a v chybové hlášce) a v `_src/legal/vanocni-guide.html`.
- **Měření:** formulář žádnou konverzi (`nv:lead` apod.) neposílá. Kdyby se měla měřit, doplňte ji i do zásad cookies.
- **V Netlify:** formulář `guide` se objeví ve Forms po prvním nasazení. E-mailové upozornění platí pro všechny
  formuláře, takže každé vyžádání guide pošle e-mail (omezit jde ve Forms → Form notifications). Žádosti bez
  souhlasu (`souhlas-novinky` chybí – žádosti z doby před 9. 12. 2026, kdy byl souhlas nepovinný, a výjimečně
  odeslání ze starého prohlížeče bez kontroly polí) mažte do 3 měsíců, jak slibují zásady, a tipy na ně neposílejte.
- **Právní texty:** zásady zpracování osobních údajů (úvodní odstavec, V kostce, řádek „Materiály zdarma ke stažení“,
  kapitola 8) a zásady cookies (odstavec „Formulář na materiály zdarma“, výčet údajů v Google Analytics). Datum
  účinnosti obou zásad (`ZASADY_UPDATED`) bylo od té doby 2. 12. 2026, od zavedení povinného souhlasu je 9. 12. 2026.
- **Po svátcích** odstraňte tlačítko v úvodu, sekci `#vanocni-guide`, `_src/legal/vanocni-guide.html` a obsluhu
  v `site.js` (nebo je přepište pro další materiál), změňte `HOME_UPDATED_ISO` a zvyšte `?v=`.

### Menu a cenové karty (od 13. 12. 2026)

Podle pokynu majitelky (e-maily z 11. 12. 2026) a jejího návrhu v Claude Design „Nutrivero web A vanocni guide“:

- **Menu** (počítačové i mobilní, na hlavní stránce, podstránkách i stránce 404) nemá položku „Časté otázky“.
  Sekce `#otazky` na hlavní stránce zůstává a dál na ni vede seznam „Mohlo by vás zajímat“ na stránce 404.
  Položka „Webináře“ v návrhu není, na webu zůstává.
- **Cenové karty** mají odrážky podle návrhu: „Další recepty pro inspiraci: jídla do 30 minut“ (dříve „Sbírka
  jídel do 30 minut“) a u jednorázové konzultace navíc „Bonus: edukační materiály na míru“. Stejně mluví odpověď
  v Častých otázkách a popisy nabídek i otázek v JSON-LD – při další změně upravte všechna místa.
- **Záměrné odchylky od návrhu** v sekci Cena zůstávají: věta o třech měsíčních splátkách pod nadpisem (obchodní
  podmínky, čl. 5), „≈“ u měsíční ceny programu LIGHT (3 × 3 630 Kč není 10 900 Kč) a „místo tří“ u šesti hovorů
  programu FULL (pod „NAVÍC OPROTI LIGHT“ by se to jinak dalo číst jako šest hovorů navíc). Tlačítko „Objednat
  program“ je v návrhu skryté (`showObjednat` je vypnuté), web ho proto nemá.

## Build

Spouštějte z kořenové složky projektu:

```
python _src/build.py --target netlify-nahled --out _dist # náhled na Netlify (výchozí cíl) → _dist/
python _src/build.py --target preview                    # náhled na GitHub Pages → site/
python _src/build.py --target production --strict        # ostrý web → site/; zástupné hodnoty = chyba
python _src/build.py --target preview --out ../nutrivero-nahled
                                                          # kompletní web do jiné složky
```

- `--target netlify-nahled|preview|production` – cíl (výchozí podle `TARGET` v `config.json`,
  tj. `production`).
- `--out SLOŽKA` – výstup jinam než do `site/`. Do takové složky build zkopíruje i statické soubory
  ze `site/` (`assets/`, `favicon.ico`, `apple-touch-icon.png`, `site.webmanifest`; u cílů s `NETLIFY`
  `_headers` a `_redirects`, u GitHub Pages `.nojekyll`), takže vznikne kompletní web k nahrání.
  U náhledu na Netlify build do zkopírovaného `_headers` připíše pravidlo `/*` s `X-Robots-Tag: noindex, nofollow`
  – proto náhled na Netlify vždy buildujte s `--out` (zdrojový `site/_headers` se nemění; při buildu
  do `site/` build upozorní). `_dist/` je v `.gitignore`.
- `--strict` – zástupné hodnoty v `config.json` jsou chyba (vždy před ostrým nasazením).

Build selže a nic nezapíše, pokud ve výstupu zůstane `%%…%%` nebo `{{…}}`, JSON-LD není platný JSON,
náhled nemá `noindex`, `SITE_URL` neodpovídá `BASE_PATH`, `UPDATED` / `HOME_UPDATED_ISO` nejsou
platná data, v meta podstránky je neplatné `robots` / `sitemap`, stránka se `"sitemap": false` (nebo
`noindex`) je v `_src/sitemap.xml`, nebo formulář Netlify Forms nemá `name`, `method="POST"`, skryté
pole `form-name`, pole pasti z `netlify-honeypot` či stránku, na kterou míří jeho `action`.

Pozor: `site/` je zároveň zdroj statických souborů i výchozí výstup. HTML v `site/` odpovídá
poslednímu buildu – po buildu náhledu na GitHub Pages má cesty s `/nutrivero-nahled/…`, po buildu
pro Netlify (náhled i ostrý web) cesty od kořene.

### Lokální náhled

- Náhled na Netlify / ostrý web (běží v kořeni): `python _src/build.py --target netlify-nahled --out <dočasná složka>`
  (nebo `--target production`) a pak `python -m http.server 8080 --directory <dočasná složka>`
  → http://localhost:8080/ (kontaktní formulář lokálně skončí chybou – zprávy přijímá jen Netlify).
- Náhled na GitHub Pages (běží v podsložce): `python _src/build.py --target preview --out <dočasná složka>/nutrivero-nahled`,
  pak `python -m http.server 8080 --directory <dočasná složka>` → http://localhost:8080/nutrivero-nahled/

Hlavičky z `_headers` a přesměrování z `_redirects` lokálně ani na GitHub Pages nefungují
(jen na Netlify, případně přes `netlify dev`). Základní CSP je proto zapsaná i přímo v `<head>`
každé stránky (`<meta http-equiv="Content-Security-Policy">`) spolu s `<meta name="referrer">`.

## Náhled na Netlify (cíl netlify-nahled, výchozí)

Web `nutrivero-nahled` na Netlify (https://nutrivero-nahled.netlify.app/, ID
`0e049152-4ae2-4324-a1bf-d60fa1261180`) běží v kořeni domény, je `noindex` a kontaktní formulář
na něm funguje přes Netlify Forms. Nasazuje se ručně z počítače přes Netlify CLI.

Jednorázově: `npm install -g netlify-cli` a `netlify login`. Dále v administraci Netlify zapněte
detekci formulářů a upozornění e-mailem (viz [Kontaktní formulář](#kontaktní-formulář-netlify-forms)).

Každá aktualizace náhledu (z kořenové složky projektu):

```
python _src/build.py --target netlify-nahled --out _dist
netlify deploy --prod --dir _dist --site 0e049152-4ae2-4324-a1bf-d60fa1261180
```

- `--prod` zveřejní nasazení na adrese https://nutrivero-nahled.netlify.app/. **Každé produkční nasazení
  stojí 15 kreditů** z limitu účtu Netlify – nenasazujte kvůli každé drobnosti, změny sdružte
  a předem je zkontrolujte lokálně (viz Lokální náhled).
- Nasazuje se celá složka `_dist` včetně `_headers` a `_redirects`. CLI si stav ukládá do složky
  `.netlify/` (je v `.gitignore`).
- Náhled se neindexuje: `<meta name="robots" content="noindex,nofollow">` na každé stránce, hlavička
  `X-Robots-Tag: noindex, nofollow` (build ji připíše do `_dist/_headers`) a `robots.txt` s `Disallow: /`.
  Sitemap náhled nemá.
- Po nasazení ověřte formulář zkušební zprávou (Forms → kontakt).

## Náhled na GitHub Pages (repozitář nutrivero-nahled)

Původní náhled; zatím zůstává v provozu (o vypnutí GitHub Pages se rozhodne později).
**Kontaktní formulář na něm nefunguje** – GitHub Pages neumí přijímat odeslané formuláře (Netlify Forms
běží jen na Netlify), návštěvník po odeslání uvidí chybovou hlášku s odkazem na e-mail.

Celý projekt (`_src/`, `site/`) je ve veřejném repozitáři `OndrejKamaryt/nutrivero-nahled`.
GitHub Pages je nastavené na zdroj **GitHub Actions**: workflow `.github/workflows/pages.yml`
při každém pushi do `main` spustí `python _src/build.py --target preview --out _dist`
a složku `_dist` nasadí.

Každá aktualizace náhledu:

```
git add -A
git commit -m "Aktualizace náhledu"
git push
```

Po pár minutách je náhled na https://ondrejkamaryt.github.io/nutrivero-nahled/
(průběh: záložka Actions v repozitáři).

- Repozitář je veřejný (GitHub Pages zdarma to vyžaduje) – obsahuje zdroje i `config.json`;
  nedávejte do nich nic, co nemá být veřejné. Podklady z Claude Design (`nutrivero-web-hotov/`)
  jsou v `.gitignore`.
- `.nojekyll` vypíná zpracování Jekyllem (web se zveřejní přesně tak, jak je).
- Neznámé adresy GitHub Pages obslouží souborem `404.html` (se stavem 404); stránka 404 používá
  absolutní cesty s `/nutrivero-nahled/`, takže se zobrazí správně i v hlubší cestě.
- Do náhledu se **nekopírují** `_headers` ani `_redirects` (GitHub Pages je nepoužívá; řídí to
  `"NETLIFY": false` cíle `preview`). Pokud ve složce zůstaly z dřívějška, build upozorní – smažte je.
  Na GitHub Pages proto nefungují HSTS, `frame-ancestors`/`X-Frame-Options`, `Permissions-Policy`
  ani přesměrování `/gdpr`, `/vop` … Pro náhled to nevadí; Netlify je má z `_headers`.

### Náhled na GitHub Pages se neindexuje

- Každá stránka náhledu má `<meta name="robots" content="noindex,nofollow">` (build to kontroluje).
- `robots.txt` náhledu obsahuje `Disallow: /` a neodkazuje na sitemap. Vyhledávače ale čtou
  `robots.txt` jen z kořene domény (`ondrejkamaryt.github.io/robots.txt`), u webu v podsložce proto
  indexaci spolehlivě blokuje hlavně meta značka `noindex`.
- `canonical` a `og:url` náhledu ukazují na adresu náhledu (`SITE_URL` cíle preview).
- Náhled **nemá `sitemap.xml`** (seznam adres s `noindex` by si odporoval). Starou `sitemap.xml`
  z dřívějšího buildu ostrého webu build náhledu ve výstupní složce smaže.
- Ostrý build (`--target production`) přepne vše na `index,follow`, běžný `robots.txt` se sitemap
  a adresy `https://nutrivero.cz/…`.

## Ostrý web na Netlify (cíl production)

Ostrý web zatím nasazený není (rozhodne se později). Pokud poběží jako samostatný web na Netlify:
jednorázově `npm install -g netlify-cli`, pak `netlify login` a při prvním `netlify deploy` zvolte
„Create & configure a new site“ (nebo web založte v administraci a jeho ID předávejte přes `--site`).
U nového webu znovu zapněte detekci formulářů a upozornění e-mailem
(viz [Kontaktní formulář](#kontaktní-formulář-netlify-forms)) – nastavení se mezi weby nepřenáší.
Pokud se místo toho vlastní doména připojí k webu `nutrivero-nahled`, nasazujte na něj build
`--target production` (ne `netlify-nahled`, ten je `noindex`).

```
python _src/build.py --target production --strict --out ../nutrivero-produkce
netlify deploy --dir ../nutrivero-produkce --site <ID ostrého webu>          # náhledová verze (draft URL) ke kontrole
netlify deploy --prod --dir ../nutrivero-produkce --site <ID ostrého webu>   # ostrá verze (15 kreditů)
```

(Lze buildovat i přímo do `site/` – `python _src/build.py --target production --strict` – a nasadit
`site/`.) Alternativa bez CLI: v administraci Netlify → Deploys přetáhněte celou výstupní složku.
Nasazuje se vždy celá složka – včetně souborů `_headers` a `_redirects`.

Pokud ostrý web poběží jinde než na Netlify, upravte v `config.json` → `targets.production` hodnoty
`HOSTING_*` (promítnou se do právních textů) a nastavte hlavičky z `site/_headers` u nového hostingu.

Cache: obrázky a fonty mají cache na 1 rok (`immutable`). Když obrázek měníte, **uložte ho pod novým
názvem** (např. `og-image-4.jpg`) a upravte odkazy, jinak se návštěvníkům může zobrazovat starý.
CSS a JS mají cache 1 hodinu.

## Vlastní doména u Webglobe

1. Netlify → Site configuration → Domain management → **Add a domain** → zadejte `nutrivero.cz`
   (Netlify přidá i `www.nutrivero.cz`). Zvolte, která varianta je primární.
2. **Varianta A – DNS zůstává u Webglobe (doporučeno, pokud u Webglobe běží e-mail):**
   v administraci Webglobe → Domény → DNS záznamy nastavte
   - `A` záznam pro kořen domény (`@` / prázdný název) → `75.2.60.5` (load balancer Netlify),
   - `CNAME` pro `www` → `<nazev-webu>.netlify.app.` (název najdete v Netlify, např. `nutrivero.netlify.app`),
   - smažte staré `A`/`AAAA` záznamy pro `@` a `www`, které ukazují jinam (např. na parkovací stránku).
   MX a TXT záznamy (e-mail, SPF, DKIM) neměňte.
3. **Varianta B – Netlify DNS:** v Netlify zvolte „Set up Netlify DNS“, u Webglobe změňte nameservery
   na ty, které Netlify zobrazí. Předtím v Netlify DNS ručně založte všechny MX/TXT záznamy pro e-mail,
   jinak přestane chodit pošta.
4. Po propagaci DNS (minuty až hodiny) Netlify automaticky vystaví certifikát Let's Encrypt;
   v Domain management → HTTPS ověřte, že je certifikát aktivní.
5. Ověřte, že `SITE_URL` v `config.json` → `targets.production` je primární doména
   (`https://nutrivero.cz`, případně `https://www.nutrivero.cz`), spusťte build ostrého webu a znovu
   nasaďte – jinak budou kanonické adresy, sitemap a náhledy pro sítě ukazovat jinam.
6. Ověřte, že `https://<nazev-webu>.netlify.app` přesměrovává na vlastní doménu; pokud ne, přidejte na
   začátek `site/_redirects` řádek
   `https://<nazev-webu>.netlify.app/*  https://nutrivero.cz/:splat  301!`
7. Volitelně: Google Search Console → přidat doménu → odeslat `https://nutrivero.cz/sitemap.xml`.

Pozn.: hlavička HSTS v `_headers` obsahuje `includeSubDomains` – všechny subdomény `nutrivero.cz`
pak musí fungovat přes HTTPS.

## Měření se souhlasem (Google Analytics a Meta pixel)

Od 3. 11. 2026 web se souhlasem měří návštěvnost (Google Analytics 4) a výsledky reklam (Meta pixel).
Vše řídí `site/assets/js/consent.js` – žádné inline skripty, žádný `<noscript>` pixel, bez souhlasu se
k Googlu ani Metě nic neodešle.

**Nastavení v `config.json`** (společné hodnoty, build je zapíše do `<html data-ga-id="…" data-meta-pixel-id="…">`):

| Klíč | Hodnota | Když je prázdný |
|---|---|---|
| `GA_ID` | Measurement ID GA4, např. `G-ABC123XYZ9` (GA → Správce → Datové proudy → web) | Google Analytics se nikdy nenačte a kategorie **Analytické** se v liště ani v nastavení nezobrazí |
| `META_PIXEL_ID` | ID pixelu, jen číslice – teď `2179144532809624` | Meta pixel se nenačte, kategorie **Marketingové** se nezobrazí |

Build kontroluje tvar (`GA_ID` prázdné nebo `G-` + velká písmena a číslice, `META_PIXEL_ID` prázdné nebo
číslice; jinak chyba), upozorní, když stránka nemá atribut v `<html>` nebo když CSP neobsahuje domény
zapnutého nástroje, a upozorní i na rozdíl mezi CSP v `<meta>` a v `site/_headers`. Po doplnění `GA_ID`
stačí build a nasazení – lišta se pak všem zobrazí znovu (záznam souhlasu bez nové kategorie je neplatný),
CSP už domény Google Analytics obsahuje a texty v `legal/cookies.html` platí pro oba stavy. Změňte jen
`UPDATED`, pokud se tím mění právní texty.

**Kategorie souhlasu** (uloženo v `localStorage` `nv-consent`, verze záznamu `v: 2`, platnost 6 měsíců):

| Kategorie | Lišta / nastavení | Co se načte po souhlasu |
|---|---|---|
| `nezbytne` | Nezbytné – vždy zapnuté | nic, jen uložení volby |
| `externi` | Externí obsah | rezervační Kalendář Google (`[data-consent-embed="externi"]`) |
| `analytika` | Analytické – jen při vyplněném `GA_ID` | `gtag.js` z `www.googletagmanager.com`; `config` s `allow_google_signals: false` a `allow_ad_personalization_signals: false`, reklamní úložiště v Consent Mode `denied`; odešle `page_view` |
| `marketing` | Marketingové – jen při vyplněném `META_PIXEL_ID` | `fbevents.js` z `connect.facebook.net`; `fbq.disablePushState = true` před vložením fbevents.js (kotvy přes `history.replaceState` neposílají další PageView), `fbq('set', 'autoConfig', false, ID)` před `fbq('init', ID)` (bez údajů o uživateli), pak `PageView`. Text lišty i dialogu žádá výslovný souhlas (čl. 9 GDPR – Meta se dozví o návštěvě webu výživové poradkyně) |

- „Přijmout vše“, „Odmítnout vše“ a „Nastavení“ jsou v liště stejně velká tlačítka; „Odmítnout vše“ vypne
  všechny volitelné kategorie. Text lišty jmenuje jen zapnuté nástroje.
- **Konverze:** `site.js` posílá na `document` události `nv:lead` (úspěšně odeslaný kontaktní formulář),
  `nv:registration` (úspěšně odeslaná přihláška na workshop; GA `sign_up`, Meta `CompleteRegistration`)
  a `nv:booking` (klik na tlačítko vedoucí na `#rezervace`, na „Souhlasím, načíst kalendář“ nebo na „Otevřít
  rezervaci v novém okně“ včetně prostředního tlačítka; samotné načtení kalendáře se nepočítá a „Rezervovat
  konzultaci“ vede na `#kontakt`, takže také ne; jedna návštěva může poslat víc událostí). `consent.js` je předá jen nástrojům se
  souhlasem: GA `generate_lead` / `booking_open`, Meta `Lead` / `BookingOpen`. Dokončenou rezervaci uvnitř
  kalendáře Googlu web zjistit nemůže. Detail událostí se nečte – do GA ani Mety nikdy
  nejdou jména, e-maily, telefony, text zprávy ani jiné údaje z formulářů.
- **Odvolání souhlasu:** `consent.js` smaže cookies nástroje na aktuální doméně i nadřazené (`_ga`, `_ga_*`,
  `_gid` / `_fbp`, `_fbc`) a stránku jednou znovu načte, aby skripty zmizely. Odvolání v jiné záložce
  nástroj jen vypne (`ga-disable-<ID>` + `gtag('consent', 'update', {analytics_storage: 'denied'})`,
  `fbq('consent', 'revoke')`) bez reloadu. Bez souhlasu
  `consent.js` při každém načtení stránky smaže případné staré cookies těchto nástrojů.
- CSP (`site/_headers` i `<meta>` ve všech šablonách) povoluje `www.googletagmanager.com` (skripty
  i pomocný iframe gtag.js ve `frame-src`), `*.google-analytics.com`, `*.analytics.google.com`,
  `connect.facebook.net` a `www.facebook.com`.
  Při změně nástrojů upravte obě místa.

**Jednorázové nastavení u majitelky (mimo kód) – udělejte před nasazením / hned po doplnění ID:**

1. **Google Analytics:** Správce → Shromažďování a úprava dat → **Uchovávání dat** → událostní data
   **14 měsíců** (výchozí jsou 2 měsíce; zásady uvádějí 14 měsíců).
2. **Google Analytics:** Správce → Shromažďování a úprava dat → Shromažďování dat → **Google signály vypnuté**
   (kód je vypíná také, nastavení v administraci platí pro celou službu).
3. **Google Analytics:** nepoužívejte User-ID ani import údajů o uživatelích; s Google Ads GA nepropojujte
   bez úpravy zásad. Správce → Nastavení účtu: přijmout **Podmínky zpracování dat** a v Nastavení sdílení
   dat vše vypnout (jinak Google není jen zpracovatel, jak uvádějí zásady). Správce → Shromažďování dat →
   **Shromažďování údajů poskytnutých uživateli: vypnuto** (jinak by GA mohl číst e-mail a telefon
   z formuláře).
3a. **Google Analytics:** v DebugView ověřte, že klik na kotvu (#cena, #kontakt) nevytvoří nový `page_view`;
   pokud ano, vypněte v Datový stream → Rozšířené měření → Zobrazení stránek → Upřesnit volbu „Změny
   stránky na základě událostí historie prohlížeče“.
4. **Meta Events Manager** → datová sada `2179144532809624` → Nastavení: **Automatické rozšířené párování
   (Automatic Advanced Matching) VYPNOUT** a vypnout i „Automatické sledování událostí bez kódu“ /
   automatickou konfiguraci. Kód posílá `autoConfig: false`, ale párování údajů z formulářů řídí nastavení
   v Events Manageru – jinak by pixel mohl posílat zahašovaný e-mail nebo telefon z formuláře, což
   zásady vylučují.
5. **Meta:** v Events Manageru zkontrolujte, že přicházejí jen `PageView`, `Lead`, `CompleteRegistration`
   a `BookingOpen` bez dalších parametrů. Meta může web zařadit mezi weby o zdraví a wellness a některé konverze nebo parametry
   pro optimalizaci reklam omezit – to se nastavuje u Mety, kód to neovlivní.
6. Po nasazení ověřte v prohlížeči (nástroje pro vývojáře → Síť): bez souhlasu žádný požadavek na
   `googletagmanager.com`, `google-analytics.com`, `facebook.com` ani `connect.facebook.net`; po souhlasu ano;
   po odvolání se cookies `_ga*` / `_fbp` smažou a stránka se znovu načte.

Další nástroj přidáte stejně: kategorie v `CATEGORIES` a záznam v `TRACKERS` v `consent.js` (načtení jen
ze souboru, nikdy inline), domény v CSP na obou místech, řádky do tabulky v `_src/legal/cookies.html`
a do zásad `_src/legal/ochrana-osobnich-udaju.html`, nové `UPDATED`. Novou kategorii stačí přidat –
uložené souhlasy bez ní se považují za neplatné a lišta se zobrazí znovu.
