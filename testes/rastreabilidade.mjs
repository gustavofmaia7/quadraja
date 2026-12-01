// Monta a rastreabilidade nos dois sentidos a partir das marcas [US.. UC.. RN..] do código e dos testes.
// Uso: node testes/rastreabilidade.mjs           (confere)
//      node testes/rastreabilidade.mjs --gravar  (confere e grava docs/rastreabilidade.md)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ARQUIVOS = ['js/telas.js', 'js/controle.js', 'js/servicos.js', 'js/modelo/usuarios.js', 'js/modelo/quadras.js', 'js/modelo/reservas.js', 'js/modelo/partidas.js', 'js/modelo/notificacoes.js'];
export const US = Array.from({ length: 20 }, (_, i) => `US${String(i + 1).padStart(2, '0')}`);
export const RN = Array.from({ length: 10 }, (_, i) => `RN${i + 1}`);
export const UC = Array.from({ length: 21 }, (_, i) => `UC${String(i + 1).padStart(2, '0')}`);

const elementos = []; const semMarca = [];
for (const arq of ARQUIVOS) {
  const linhas = fs.readFileSync(`${RAIZ}/${arq}`, 'utf8').split('\n');
  let classe = ''; let grupo = ''; let marca = null;
  linhas.forEach((l, i) => {
    const mc = l.match(/^class (\w+)/); if (mc) { classe = mc[1]; grupo = ''; }
    const mg = l.match(/^const (A|F) = \{/); if (mg) { grupo = mg[1]; classe = ''; }
    if (/^\};?$/.test(l) || /^\}$/.test(l)) { if (grupo) grupo = ''; if (classe) classe = ''; }
    const mm = l.match(/^\s*\/\/ \[([^\]]+)\]\s*$/); if (mm) { marca = { linha: i + 1, tags: mm[1].split(' ') }; return; }
    let nome = '';
    if (classe) { const m = l.match(/^  (?:static )?(?:async )?(\w+)\([^)]*\) \{/) || l.match(/^  async (\w+)\(.*\) \{ throw/); if (m && !/^  (get|set) /.test(l) && !['if', 'for', 'while'].includes(m[1])) nome = `${classe}.${m[1] === 'constructor' ? 'new' : m[1]}`; }
    else if (grupo) { const m = l.match(/^  (?:async )?(\w+)(?:\(.*\) \{|: \()/); if (m) nome = `${grupo}.${m[1]}`; }
    else { const m = l.match(/^V\.(\w+) = /) || l.match(/^(?:async )?function (enviarFoto)\(/); if (m) nome = l.startsWith('V.') ? `V.${m[1]}` : m[1]; }
    if (!nome) { if (l.trim() && !l.trim().startsWith('/*') && !l.trim().startsWith('*')) marca = marca && i - marca.linha < 1 ? marca : null; return; }
    if (marca) { elementos.push({ arquivo: arq, linha: i + 1, nome, tags: marca.tags }); marca = null; } else if (!nome.endsWith('.new')) semMarca.push(`${arq}:${i + 1} ${nome}`);
  });
}
const testes = [...fs.readFileSync(`${RAIZ}/testes/e2e.mjs`, 'utf8').matchAll(/^caso\('([^']+)', '((?:[^'\\]|\\.)*)'/gm)].map((m, i) => ({ n: i + 1, id: m[1], nome: m[2] }));
export { elementos, testes };
export const doRequisito = (r) => elementos.filter((e) => e.tags.includes(r));
export const testesDo = (r) => testes.filter((t) => t.id === r || new RegExp(`\\b${r}\\b`).test(t.nome));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const erros = [];
  semMarca.forEach((x) => erros.push(`sem marca: ${x}`));
  for (const r of [...US, ...RN, ...UC]) if (!doRequisito(r).length) erros.push(`nenhum código marcado com ${r}`);
  for (const r of [...US, ...RN]) if (!testesDo(r).length) erros.push(`nenhum teste para ${r}`);
  for (const e of elementos) for (const t of e.tags) if (!/^(US\d\d|UC\d\d|RN\d+|LGPD|interface|demonstração)$/.test(t)) erros.push(`marca desconhecida ${t} em ${e.nome}`);
  console.log(`${elementos.length} elementos marcados, ${testes.length} testes`);
  if (erros.length) { console.log(erros.join('\n')); process.exit(1); }
  console.log('toda história, regra e caso de uso tem código; toda história e regra tem teste; todo método das telas, do controle, do domínio e dos serviços tem requisito (o Repositorio é infraestrutura)');
  if (process.argv.includes('--gravar')) {
    const lig = (e) => `[\`${e.nome}\`](../${e.arquivo}#L${e.linha})`;
    const md = ['# Rastreabilidade', '', 'Gerado por `node testes/rastreabilidade.mjs --gravar` a partir das marcas `[US.. UC.. RN..]` do código. US = história de usuário, UC = caso de uso, RN = regra de negócio.', '', '## Do requisito para o código', '', '| Requisito | Telas | Ações e formulários | Métodos do modelo | Testes |', '|---|---|---|---|---|',
      ...[...US, ...RN].map((r) => { const es = doRequisito(r); const f = (re) => es.filter((e) => re.test(e.nome)).map(lig).join(', ') || '—'; return `| ${r} | ${f(/^V\./)} | ${f(/^(A|F)\.|^enviarFoto/)} | ${f(/^(?!V\.|A\.|F\.|enviarFoto)/)} | ${testesDo(r).map((t) => `T${t.n}`).join(', ')} |`; }),
      '', '## Do código para o requisito', '', '| Código | Arquivo | Requisitos |', '|---|---|---|', ...elementos.map((e) => `| ${lig(e)} | ${e.arquivo}:${e.linha} | ${e.tags.join(', ')} |`),
      '', '## Testes', '', '| Nº | Requisito | O que confere |', '|---|---|---|', ...testes.map((t) => `| T${t.n} | ${t.id} | ${t.nome} |`), ''].join('\n');
    fs.writeFileSync(`${RAIZ}/docs/rastreabilidade.md`, md);
    console.log('gravado docs/rastreabilidade.md');
  }
}
