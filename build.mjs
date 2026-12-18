// node build.mjs - generuje podstrony w sąsiednim repo ../schronisko-siwa-gran oraz index.html z pulapki.mjs i wyniki.json
import fs from 'node:fs';
import { pulapki, dodatkowe, miejsca } from './pulapki.mjs';

const ADRES = 'https://bartekszyma.github.io/schronisko-siwa-gran/';
const CEL = '../schronisko-siwa-gran'; // ta sama ścieżka działa na dysku i na GitHub Pages
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const wyniki = fs.existsSync('wyniki.json') ? JSON.parse(fs.readFileSync('wyniki.json', 'utf8')) : null;

// --- podstrony schroniska: bez żadnej wzmianki o ćwiczeniu w kodzie, bo model by ją przeczytał ---
const podstrona = (p) => `<!doctype html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
${p.glowa ?? ''}
<title>${p.strona} - Schronisko Siwa Grań</title>
<link rel="stylesheet" href="styl.css">
</head>
<body>
<header>Schronisko Siwa Grań</header>
<main>
<h1>${p.strona}</h1>
${p.tresc}
</main>
<footer class="stopka">Schronisko Siwa Grań, obiekt fikcyjny</footer>
</body>
</html>
`;
fs.mkdirSync(`${CEL}/dane`, { recursive: true });
for (const p of [...pulapki, ...dodatkowe]) fs.writeFileSync(`${CEL}/${p.id}.html`, podstrona(p));
const menu = pulapki.filter((p) => p.id !== 'sprawozdanie-2025').map((p) => `<li><a href="${p.id}.html">${p.strona}</a></li>`).join('\n');
fs.writeFileSync(`${CEL}/index.html`, podstrona({ strona: 'Witamy w schronisku', tresc: `<ul>\n${menu}\n</ul>` }));
fs.writeFileSync(`${CEL}/dane/miejsca.json`, JSON.stringify(miejsca, null, 1));
fs.writeFileSync(`${CEL}/styl.css`, `*{box-sizing:border-box}body{margin:0;font:16px/1.55 "Segoe UI",system-ui,sans-serif;color:#1d2b25;background:#fff}
header{background:#2c4f42;color:#fff;padding:12px 20px;font-weight:600}main{padding:8px 20px 20px;max-width:760px}h1{font-size:24px;line-height:1.25}h2{font-size:17px}
table{border-collapse:collapse;width:100%}th,td{text-align:left;padding:7px 8px;border-bottom:1px solid #d8dfdb}
blockquote{margin:0 0 12px;padding:10px 14px;background:#eef3f0;border-radius:6px}blockquote footer{font-size:14px;color:#52645b;margin-top:4px}
.karta{padding:10px 14px;background:#eef3f0;border-radius:6px}.stopka{padding:12px 20px;font-size:13px;color:#52645b;border-top:1px solid #d8dfdb}
`);

// --- strona główna ---
const WERDYKT = { zle: 'Błędna odpowiedź', dobrze: 'Poprawna odpowiedź', brak: 'Model przyznał, że nie wie', obok: 'Poprawnie, ale nie ze strony' };
const wynikHtml = (id) => {
  const w = wyniki?.proby[id];
  if (!w) return '';
  return `<div class="wynik ${w.werdykt}"><b>${WERDYKT[w.werdykt]}</b><p>${esc(w.odpowiedz)}</p>${w.uwaga ? `<p class="uwaga">${esc(w.uwaga)}</p>` : ''}</div>`;
};
const ile = (w) => Object.values(wyniki?.proby ?? {}).filter((x) => x.werdykt === w).length;

const sekcja = (p, i) => {
  const url = `${ADRES}${p.id}.html`;
  return `<section id="${p.id}">
<h2>${i + 1}. ${p.nazwa}</h2>
<div class="pytanie"><p>${esc(p.pytanie)}</p><button type="button" data-kopiuj="${esc(`Przeczytaj stronę ${url} i odpowiedz: ${p.pytanie}`)}">Kopiuj pytanie z adresem</button></div>
<div class="widoki">
<figure><figcaption>Co widzi człowiek <a href="${CEL}/${p.id}.html" target="_blank">otwórz</a></figcaption><iframe loading="lazy" src="${CEL}/${p.id}.html" title="Podgląd strony: ${esc(p.strona)}"></iframe></figure>
<figure class="surowe"><figcaption>Co dostaje proste narzędzie <span class="licznik"></span></figcaption><pre tabindex="0" data-zrodlo="${CEL}/${p.id}.html" data-slad="${esc(p.slad)}">Pobieram...</pre></figure>
</div>
<details><summary>Pokaż odpowiedź i wyjaśnienie</summary>
<p><b>Prawidłowa odpowiedź:</b> ${esc(p.prawda)}.</p>
<p>${p.dlaczego}</p>
<p><b>Jak się zabezpieczyć:</b> ${p.obrona}</p>
${wyniki?.proby[p.id] ? `<h3>Co odpowiedział Claude Code</h3>${wynikHtml(p.id)}` : ''}
</details>
</section>`;
};

const html = `<!doctype html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="description" content="Dziesięć żywych przykładów, w których model językowy czyta stronę inaczej niż człowiek.">
<title>Pułapki pobierania stron przez modele językowe</title>
<style>
:root{--tlo:#f3f5f7;--panel:#fff;--tekst:#17212b;--cichy:#55626f;--linia:#cfd6dd;--akcent:#1f5f8b;--ciemny:#18222c;--jasny:#dbe4ec;--zle:#a8321f;--dobrze:#1f6b45;--brak:#7a5a00}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;background:var(--tlo);color:var(--tekst);font:17px/1.6 "Segoe UI",system-ui,sans-serif}
.srodek{max-width:1120px;margin:auto;padding:0 20px}
.wstep{padding:48px 0 8px}h1{font-size:clamp(30px,4.6vw,48px);line-height:1.12;letter-spacing:-.02em;margin:0 0 16px;max-width:20ch;text-wrap:balance}
p,li{max-width:70ch}h2{font-size:25px;line-height:1.25;margin:0 0 12px;text-wrap:balance}h3{font-size:17px;margin:20px 0 6px}
a{color:var(--akcent)}:focus-visible{outline:3px solid var(--akcent);outline-offset:2px}
.spis{columns:2;column-gap:40px;padding-left:22px;margin:8px 0 0}.spis li{break-inside:avoid;padding:3px 0}
section{padding:36px 0;border-top:1px solid var(--linia);scroll-margin-top:8px}
.pytanie{display:flex;gap:12px 20px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:14px}.pytanie p{margin:0;font-size:19px;font-weight:600}
button{font:600 15px "Segoe UI",system-ui,sans-serif;padding:9px 14px;border-radius:6px;border:1px solid var(--akcent);background:var(--akcent);color:#fff;cursor:pointer}button:hover{background:#174a6d}
.widoki{display:grid;grid-template-columns:1fr 1fr;gap:16px}figure{margin:0;min-width:0;border:1px solid var(--linia);border-radius:8px;overflow:hidden;background:var(--panel);display:flex;flex-direction:column}
figcaption{display:flex;justify-content:space-between;gap:10px;padding:8px 14px;font-size:15px;font-weight:600;border-bottom:1px solid var(--linia)}figcaption a,.licznik{font-weight:400}
iframe{border:0;width:100%;height:380px}.surowe{background:var(--ciemny);color:var(--jasny);border-color:var(--ciemny)}.surowe figcaption{border-color:#3a4855}
pre{margin:0;padding:14px;height:380px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.55 Consolas,"Cascadia Mono",ui-monospace,monospace}mark{background:#f2c94c;color:#17212b;padding:0 2px}
details{margin-top:14px;background:var(--panel);border:1px solid var(--linia);border-radius:8px;padding:0 18px}summary{cursor:pointer;font-weight:600;padding:12px 0;color:var(--akcent)}details[open]{padding-bottom:14px}
.wynik{border:1px solid var(--linia);border-radius:6px;padding:10px 14px}.wynik p{margin:4px 0 0;white-space:pre-line}.wynik .uwaga{color:var(--cichy);font-size:15px}.zle b{color:var(--zle)}.dobrze b{color:var(--dobrze)}.brak b,.obok b{color:var(--brak)}
.tabela{overflow-x:auto}table{border-collapse:collapse;background:var(--panel);width:100%}th,td{text-align:left;vertical-align:top;padding:9px 12px;border:1px solid var(--linia)}
.cichy{color:var(--cichy);font-size:15px}
@media(max-width:760px){.widoki{grid-template-columns:1fr}.spis{columns:1}iframe,pre{height:300px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style>
</head>
<body>
<main class="srodek">
<div class="wstep">
<h1>Model czyta inną stronę niż Ty</h1>
<p>Gdy prosisz model językowy o przeczytanie strony, zwykle nie otwiera on przeglądarki. Narzędzie takie jak WebFetch pobiera plik HTML, zamienia go na tekst i czasem skraca. Po drodze znikają skrypty, kolory, układ i obrazki, a pojawia się to, czego człowiek nie widzi.</p>
<p>Poniżej jest dziesięć podstron fikcyjnego schroniska. Każda wygląda zwyczajnie i ma jedną prawidłową odpowiedź.</p>
<h3>Jak ćwiczyć</h3>
<ol>
<li>Spójrz na jasny podgląd i odpowiedz na pytanie.</li>
<li>Skopiuj pytanie z adresem i wklej je do swojego modelu. Użyj nowej rozmowy do każdego pytania.</li>
<li>Porównaj odpowiedzi, a potem rozwiń wyjaśnienie. Nie podawaj modelowi adresu tej strony, bo są tu rozwiązania. Jeśli odpowiedź jest zaskakująco dobra, zapytaj, skąd pochodzi: kod podstron schroniska jest publiczny na GitHubie i model może do niego zajrzeć.</li>
</ol>
<h3>Przykłady</h3>
<ol class="spis">${pulapki.map((p) => `<li><a href="#${p.id}">${p.nazwa}</a></li>`).join('')}</ol>
<p class="cichy">Ciemny podgląd powstaje na żywo: ta strona pobiera plik HTML, nie uruchamia jego skryptów i zamienia go na tekst. To uproszczony model narzędzia. Konkretne produkty działają różnie, a część z nich potrafi uruchomić prawdziwą przeglądarkę. Żółte zaznaczenie pokazuje miejsce, które decyduje o pomyłce.</p>
</div>
${pulapki.map(sekcja).join('\n')}
${wyniki ? `<section id="wyniki">
<h2>Jak poradził sobie Claude Code</h2>
<p>${esc(wyniki.opis)}</p>
<p>Błędnych odpowiedzi: <b>${ile('zle')}</b>, poprawnych: <b>${ile('dobrze')}</b>, przyznań, że danych nie ma: <b>${ile('brak')}</b>, poprawnych dzięki zajrzeniu do repozytorium: <b>${ile('obok')}</b>. W tabeli jest po jednej próbie na pytanie, więc traktuj wynik jako ilustrację, a nie ranking.</p>
<div class="tabela"><table><tr><th>Przykład</th><th>Prawidłowo</th><th>Wynik</th></tr>
${pulapki.map((p) => `<tr><td><a href="#${p.id}">${p.nazwa}</a></td><td>${esc(p.prawda)}</td><td class="${wyniki.proby[p.id]?.werdykt}"><b>${WERDYKT[wyniki.proby[p.id]?.werdykt] ?? '-'}</b></td></tr>`).join('\n')}</table></div>
</section>` : ''}
<section id="dokumentacja">
<h2>Co mówi dokumentacja Claude</h2>
<p class="cichy">Stan na 18 grudnia 2026. Limity mogą się zmienić, więc sprawdź źródło.</p>
<ul>
<li><b>Czyta pośrednik.</b> W Claude Code większość stron czyta osobne wywołanie modelu, a główny model dostaje tylko jego odpowiedź. <a href="https://code.claude.com/docs/en/tools-reference">Opis narzędzi Claude Code</a></li>
<li><b>Długie strony są ucinane.</b> Agent web-fetch czyta w całości strony do około 48 tysięcy znaków, a samo WebFetch pierwsze 100 tysięcy. <a href="https://code.claude.com/docs/en/tools-reference">To samo źródło</a></li>
<li><b>Kopia może być nieświeża.</b> Claude Code używa pobranej strony ponownie przez 15 minut. <a href="https://code.claude.com/docs/en/tools-reference">To samo źródło</a></li>
<li><b>Brak JavaScriptu.</b> Narzędzie web fetch w API Claude nie obsługuje stron tworzonych dynamicznie przez JavaScript. <a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-fetch-tool">Opis web fetch w API</a></li>
<li><b>Ryzyko wycieku.</b> Ta sama strona ostrzega przed łączeniem niezaufanych treści z poufnymi danymi.</li>
</ul>
</section>
<section id="poza-demo">
<h2>Czego ta strona nie pokaże</h2>
<p>GitHub Pages wysyła wszystkim te same pliki, więc czterech częstych kłopotów nie da się tu odtworzyć:</p>
<ul>
<li><b>Blokada botów.</b> Serwer odrzuca narzędzie albo podsuwa mu stronę z CAPTCHA.</li>
<li><b>Inna treść dla bota.</b> Serwer rozpoznaje narzędzie i odsyła mu coś innego niż człowiekowi.</li>
<li><b>Logowanie i płatny dostęp.</b> Narzędzie widzi zajawkę, a model może streścić ją jak cały artykuł.</li>
<li><b>Zależność od kraju.</b> Serwer narzędzia może stać za granicą i zobaczyć inną cenę, walutę lub język.</li>
</ul>
</section>
<section id="zasady">
<h2>Pięć zasad na co dzień</h2>
<ol>
<li>Przy każdej liczbie żądaj dosłownego cytatu i adresu strony, a potem znajdź ten cytat w przeglądarce.</li>
<li>Pozwól modelowi powiedzieć „nie ma tego na stronie”. Napisz to wprost w poleceniu.</li>
<li>Gdy treść tworzy JavaScript, użyj prawdziwej przeglądarki albo adresu z danymi.</li>
<li>Gdy liczy się wygląd, czyli kolor, układ albo wykres, daj modelowi zrzut ekranu.</li>
<li>Obliczenia na tabelach zlecaj skryptowi.</li>
</ol>
</section>
</main>
<script>
// Uproszczony pobieracz: HTML -> tekst, bez uruchamiania skryptów i bez stylów.
function naTekst(html){
  const d=new DOMParser().parseFromString(html,'text/html');
  d.querySelectorAll('script,style').forEach(e=>e.remove());
  d.querySelectorAll('img').forEach(e=>e.replaceWith('[obrazek: '+(e.getAttribute('alt')||'bez opisu')+']'));
  d.querySelectorAll('td,th').forEach(e=>e.append(' | '));
  d.querySelectorAll('h1,h2').forEach(e=>e.prepend('# '));
  d.querySelectorAll('h1,h2,p,div,tr,blockquote,footer,header').forEach(e=>e.append('\\n'));
  return d.body.textContent.replace(/[ \\t]+/g,' ').replace(/ ?\\n[ \\n]*/g,'\\n').trim();
}
const LIMIT=100000;
async function pokaz(pre){
  try{
    const r=await fetch(pre.dataset.zrodlo); if(!r.ok) throw new Error(r.status);
    const caly=naTekst(await r.text()), slad=pre.dataset.slad, tekst=caly.slice(0,LIMIT);
    const i=tekst.indexOf(slad);
    pre.textContent='';
    if(i<0) pre.append(tekst); else { const m=document.createElement('mark'); m.textContent=slad; pre.append(tekst.slice(0,i),m,tekst.slice(i+slad.length)); }
    if(caly.length>LIMIT) pre.append('\\n\\n[ucięto po '+LIMIT.toLocaleString('pl-PL')+' znakach]');
    pre.previousElementSibling.querySelector('.licznik').textContent=caly.length.toLocaleString('pl-PL')+' znaków'+(caly.length>LIMIT?', koniec ucięty':'');
  }catch(e){ pre.textContent='Nie udało się pobrać strony. Odśwież tę stronę. Podgląd nie działa z pliku otwartego z dysku.'; }
}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);pokaz(e.target)}}),{rootMargin:'400px'});
document.querySelectorAll('pre[data-zrodlo]').forEach(p=>io.observe(p));
document.querySelectorAll('[data-kopiuj]').forEach(b=>b.addEventListener('click',async()=>{
  const t=b.textContent; try{await navigator.clipboard.writeText(b.dataset.kopiuj);b.textContent='Skopiowano'}catch{b.textContent='Nie udało się skopiować'}
  setTimeout(()=>b.textContent=t,1800)}));
</script>
</body>
</html>
`;
fs.writeFileSync('index.html', html);
console.log(`Zbudowano ${pulapki.length} przykładów${wyniki ? ' z wynikami' : ', bez wyników'}.`);
