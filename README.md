# Pobieranie stron przez modele językowe

Strona demonstracyjna: https://bartekszyma.github.io/pobieranie-stron/

- `pulapki.mjs` - jedyne źródło prawdy: treść podstron, pytania, prawidłowe odpowiedzi i wyjaśnienia
- `node build.mjs` - generuje `index.html` i katalog `schronisko/` (nie edytuj ich ręcznie)
- `node sprawdz.mjs [id]` - zadaje pytania Claude Code i zapisuje `surowe-odpowiedzi.json`
- `wyniki.json` - te same odpowiedzi po ocenie, trafiają na stronę główną

Podgląd lokalny wymaga serwera, np. `npx serve .`
