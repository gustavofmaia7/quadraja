// Confere se o código e o modelo de classes dizem a mesma coisa. Uso: node testes/conformidade.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { CLASSES, ENUMERACOES, ASSOCIACOES, DEPENDENCIAS } from '../docs/modelo.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const guarda = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const ctx = vm.createContext({ console, localStorage: guarda(), sessionStorage: guarda(), setTimeout, location: { href: 'https://exemplo/' }, avisar() {} });
for (const f of ['util', 'repositorio', 'modelo/enumeracoes', 'modelo/usuarios', 'modelo/quadras', 'modelo/reservas', 'modelo/partidas', 'modelo/notificacoes', 'servicos', 'dados-exemplo']) vm.runInContext(fs.readFileSync(`${RAIZ}/js/${f}.js`, 'utf8'), ctx, { filename: f });
vm.runInContext('carregarExemplo()', ctx);
const no = (expr) => vm.runInContext(expr, ctx);
const erros = [];
const erro = (m) => erros.push(m);
export const lerAtributo = (t) => { const m = t.match(/^([+#-]) (\/?)(\w+): (.+?)( \[[^\]]+\])?( = [^{]+?)?((?: \{[^}]+\})*)$/); return { vis: m[1], derivado: !!m[2], nome: m[3], tipo: m[4].trim(), mult: (m[5] || '').trim(), inicial: (m[6] || '').replace(' = ', '').trim(), marcas: m[7] || '', estatico: /\{static\}/.test(m[7] || '') }; };
export const lerMetodo = (t) => { const m = t.match(/^([+#-]) (\w+)\((.*)\): ([^{]+?)((?: \{[^}]+\})*)$/); return { vis: m[1], nome: m[2], params: m[3] ? m[3].split(', ').map((x) => x.split(':')[0].trim()) : [], retorno: m[4].trim(), estatico: /\{static\}/.test(m[5]), abstrato: /\{abstract\}/.test(m[5]) }; };

let nMet = 0; let nAtr = 0;
const todasNoCodigo = new Set(['util', 'repositorio', 'modelo/usuarios', 'modelo/quadras', 'modelo/reservas', 'modelo/partidas', 'modelo/notificacoes', 'servicos'].flatMap((f) => [...fs.readFileSync(`${RAIZ}/js/${f}.js`, 'utf8').matchAll(/^class (\w+)/gm)].map((m) => m[1])));
todasNoCodigo.delete('ErroDeNegocio'); todasNoCodigo.delete('ErroDeGateway');
const noModelo = new Set(CLASSES.map((x) => x.nome));
for (const n of todasNoCodigo) if (!noModelo.has(n)) erro(`classe ${n} existe no código e não no modelo`);

for (const cl of CLASSES) {
  if (!todasNoCodigo.has(cl.nome)) { erro(`classe ${cl.nome} não existe no código`); continue; }
  const pai = no(`Object.getPrototypeOf(${cl.nome}).name || ''`);
  if ((cl.super ?? cl.realiza ?? '') !== pai) erro(`${cl.nome}: superclasse no código é "${pai}"`);
  // métodos
  const doCodigo = JSON.parse(no(`JSON.stringify([...Object.getOwnPropertyNames(${cl.nome}.prototype).filter(n => n !== 'constructor' && !Object.getOwnPropertyDescriptor(${cl.nome}.prototype, n).get).map(n => ['m', n, ${cl.nome}.prototype[n].length]), ...Object.getOwnPropertyNames(${cl.nome}).filter(n => { const d = Object.getOwnPropertyDescriptor(${cl.nome}, n); return typeof d.value === 'function' && n !== 'prototype'; }).map(n => ['s', n, ${cl.nome}[n].length])])`));
  const doModelo = cl.metodos.map(lerMetodo);
  nMet += doModelo.length;
  for (const m of doModelo) {
    const k = doCodigo.find(([t, n]) => n === m.nome && (t === 's') === m.estatico);
    if (!k) { erro(`${cl.nome}.${m.nome}() está no modelo e não no código`); continue; }
    const opcional = cl.nome === 'Repositorio' && m.nome === 'listar' ? 1 : 0;
    if (k[2] !== m.params.length - opcional) erro(`${cl.nome}.${m.nome}: ${m.params.length} parâmetros no modelo, ${k[2]} no código`);
  }
  for (const [t, n] of doCodigo) if (!doModelo.some((m) => m.nome === n && m.estatico === (t === 's'))) erro(`${cl.nome}.${n}() está no código e não no modelo`);
  // atributos
  const atr = cl.atributos.map(lerAtributo);
  nAtr += atr.length;
  const est = JSON.parse(no(`JSON.stringify(Object.getOwnPropertyNames(${cl.nome}).filter(n => !['length','name','prototype'].includes(n) && typeof Object.getOwnPropertyDescriptor(${cl.nome}, n).value !== 'function'))`));
  for (const x of atr.filter((y) => y.estatico)) if (!est.includes(x.nome)) erro(`${cl.nome}.${x.nome} (estático) não existe no código`);
  for (const n of est) if (!atr.some((y) => y.nome === n) && !(cl.internos ?? []).includes(n)) erro(`${cl.nome}.${n} (estático) não está no modelo`);
  for (const x of atr.filter((y) => y.estatico && y.inicial)) if (String(no(`${cl.nome}.${x.nome}`)) !== x.inicial) erro(`${cl.nome}.${x.nome}: valor ${no(`${cl.nome}.${x.nome}`)} no código, ${x.inicial} no modelo`);
  if (cl.abstrata || ['service', 'interface'].includes(cl.estereotipo) || cl.nome === 'GatewaySimulado') continue;
  const arg = { ResumoFinanceiro: '[], 0', LinhaResumo: '{}, []' }[cl.nome] ?? '{}';
  const props = JSON.parse(no(`JSON.stringify(Object.keys(new ${cl.nome}(${arg})))`));
  const herdados = cl.super ? CLASSES.find((x) => x.nome === cl.super).atributos.map(lerAtributo).filter((x) => !x.estatico).map((x) => x.nome) : [];
  const esperados = [...herdados, ...atr.filter((x) => !x.estatico && !x.derivado).map((x) => x.nome), ...cl.fk];
  for (const n of esperados) if (!props.includes(n)) erro(`${cl.nome}.${n} está no modelo e não no código`);
  for (const n of props) if (!esperados.includes(n)) erro(`${cl.nome}.${n} está no código e não no modelo`);
}
// Usuario é abstrata de verdade?
for (const x of CLASSES.filter((y) => y.abstrata)) { let deu = false; try { no(`new ${x.nome}({})`); deu = true; } catch { /* certo */ } if (deu) erro(`${x.nome} deveria ser abstrata`); }
// enumerações
for (const [n, lit] of Object.entries(ENUMERACOES)) { const k = no(`typeof ${n} === 'undefined' ? '' : Object.keys(${n}).join()`); if (k !== lit.join()) erro(`enumeração ${n}: ${k}`); }
// tipos usados existem
const tipos = new Set(['String', 'int', 'double', 'boolean', 'void', 'Date', 'DateTime', 'Hora', 'Object', 'Function', 'Class', ...Object.keys(ENUMERACOES), ...noModelo]);
for (const cl of CLASSES) for (const t of [...cl.atributos, ...cl.metodos]) for (const m of t.replace(/\{[^}]+\}/g, '').replace(/ = .*$/, '').matchAll(/: ([A-Za-z]+)/g)) if (!tipos.has(m[1])) erro(`${cl.nome}: tipo ${m[1]} não definido (${t})`);
for (const x of ASSOCIACOES) for (const n of [x.de, x.para, x.classe].filter(Boolean)) if (!noModelo.has(n)) erro(`associação com classe inexistente: ${n}`);
for (const d of DEPENDENCIAS) for (const n of d) if (!noModelo.has(n)) erro(`dependência com classe inexistente: ${n}`);

console.log(`${CLASSES.length} classes, ${nAtr} atributos, ${nMet} métodos, ${Object.keys(ENUMERACOES).length} enumerações, ${ASSOCIACOES.length} associações`);
if (erros.length) { console.log(erros.map((e) => `DIVERGE  ${e}`).join('\n')); process.exit(1); }
console.log('modelo e código conferem');
