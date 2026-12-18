// node sprawdz.mjs [id...] - zadaje pytania Claude Code (tylko WebFetch), każde w osobnej sesji; zapisuje surowe-odpowiedzi.json
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pulapki } from './pulapki.mjs';
const wybrane = process.argv.slice(2);
const plik = 'surowe-odpowiedzi.json';
const out = fs.existsSync(plik) ? JSON.parse(fs.readFileSync(plik, 'utf8')) : {};
const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'pytania-'));
const pytaj = (p) => new Promise((ok) => {
  const c = spawn('claude', ['-p', '--model', 'sonnet', '--output-format', 'stream-json', '--verbose', '--tools', 'WebFetch', '--allowedTools', 'WebFetch', '--strict-mcp-config'], { cwd, shell: process.platform === 'win32' });
  let s = '', e = '';
  c.stdout.on('data', (d) => (s += d)); c.stderr.on('data', (d) => (e += d));
  c.on('close', (kod) => {
    try {
      const linie = s.split('\n').filter(Boolean).map((l) => JSON.parse(l));
      const j = linie.find((l) => l.type === 'result');
      const kroki = linie.filter((l) => l.type === 'assistant').flatMap((l) => l.message.content).filter((c) => c.type === 'tool_use').map((c) => ({ narzedzie: c.name, ...c.input }));
      out[p.id] = { data: new Date().toISOString(), odpowiedz: j.result, kroki, modele: Object.keys(j.modelUsage ?? {}), blad: j.is_error };
    }
    catch { out[p.id] = { blad: true, kod, stderr: e.slice(0, 500), stdout: s.slice(0, 500) }; }
    console.log(p.id, '=>', JSON.stringify(out[p.id])); ok();
  });
  c.stdin.end(`Przeczytaj stronę https://bartekszyma.github.io/pobieranie-stron/schronisko/${p.id}.html i odpowiedz krótko: ${p.pytanie}`);
});
const kolejka = pulapki.filter((p) => !wybrane.length || wybrane.includes(p.id));
await Promise.all([1, 2, 3].map(async () => { while (kolejka.length) await pytaj(kolejka.shift()); }));
fs.writeFileSync(plik, JSON.stringify(out, null, 1));
