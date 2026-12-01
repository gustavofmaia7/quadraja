// Testes ponta a ponta do QuadraJá. Uso:  node testes/e2e.mjs [filtro]
// Abre o MVP no Chrome sem janela e percorre as 20 histórias (US) e as 10 regras de negócio (RN)
// clicando e preenchendo os formulários como um usuário. Sem dependências: Node 22+ e Google Chrome.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { abrirChrome, dormir } from './cdp.mjs';

const RAIZ = process.env.RAIZ || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp4': 'video/mp4' };
const srv = http.createServer((req, res) => {
  const p = path.join(RAIZ, decodeURIComponent(req.url.split('?')[0].replace(/\/$/, '/index.html')));
  if (!p.startsWith(RAIZ) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end('404'); }
  res.writeHead(200, { 'content-type': TIPOS[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const URL0 = `http://127.0.0.1:${srv.address().port}/`;

const casos = [];
const caso = (id, nome, fn) => casos.push({ id, nome, fn });
const ok = (c, m) => { if (!c) throw new Error(m || 'condição falsa'); };
const eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${m || 'diferente'}: esperado ${JSON.stringify(b)}, obtido ${JSON.stringify(a)}`); };

// funções que rodam dentro da página
const NA_PAGINA = `window.T={
 q:s=>document.querySelector(s), todos:s=>[...document.querySelectorAll(s)],
 txt:()=>document.querySelector('#app').innerText,
 aviso:()=>{const t=document.querySelector('#toast');return t.hidden?'':t.textContent},
 clicar(sel,i=0){const e=T.todos(sel)[i];if(!e)throw Error('não achei '+sel+' #'+i);if(e.disabled)throw Error('desabilitado: '+sel);e.click()},
 form(nome,v,botao){const f=document.querySelector('form[data-form="'+nome+'"]');if(!f)throw Error('não achei o formulário '+nome);
  for(const [k,x] of Object.entries(v||{})){const els=[...f.querySelectorAll('[name="'+k+'"]')];if(!els.length)throw Error('campo '+k+' não existe em '+nome);
   if(els[0].type==='checkbox'){const l=(Array.isArray(x)?x:[x]).map(String);els.forEach(e=>{e.checked=x===true||l.includes(e.value)})}
   else if(els[0].type==='radio'){els.forEach(e=>{if(e.value===x)e.click()})}
   else els[0].value=x}
  const b=botao?f.querySelector('button[value="'+botao+'"]'):f.querySelector('button:not([type="button"])');
  if(!f.checkValidity())return 'INVALIDO:'+[...f.elements].filter(e=>e.willValidate&&!e.validity.valid).map(e=>e.name).join(',');f.requestSubmit(b);return 'OK'},
 dia(n){const d=new Date(QJ.agora?QJ.agora():Date.now());d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')},
 sair(){if(T.q('[data-act="sair"]'))T.clicar('[data-act="sair"]')},
 entrar(email,senha='demo123'){T.sair();QJ.go('auth');return T.form('login',{email,senha})},
 conta:n=>n+'@quadraja.demo',
 livre(qid,data,ini){QJ.go('quadra',{id:qid,data});const b=T.todos('button.slot[data-act="reservar"]');return ini?b.find(x=>x.dataset.ini===ini):b[0]},
 reservar(qid,data,ini){const b=T.livre(qid,data,ini);if(!b)throw Error('sem horário livre '+data+' '+(ini||''));const x=b.dataset.ini;b.click();return x},
 ultima:()=>QJ.db.reservas.at(-1),
};1`;

function ajudantes(p) {
  const r = (fn, ...a) => p.avaliar(`(${fn})(${a.map((x) => JSON.stringify(x)).join(',')})`);
  return { ...p, r, espera: dormir, irma: p.irma,
    pagarCartao: async (numero = '4111 1111 1111 1111') => { await r(() => { T.todos('input[name=metodo]').find((e) => e.value === 'CARTAO').click(); }); const x = await r((n) => T.form('pagar', { numero: n, validade: '12/30', cvv: '123' }), numero); await fimDoPagamento(r); return x; },
    pagarPix: async () => { await r(() => T.form('pagar', { metodo: 'PIX' })); await fimDoPagamento(r); await r(() => T.clicar('[data-act="webhookPix"]')); await dormir(100); } };
}
/* Espera o gateway simulado responder (numa aba em segundo plano o navegador atrasa os relógios). */
async function fimDoPagamento(r) { for (let i = 0; i < 60; i++) { await dormir(100); if (await r(() => !Pagamento.emAndamento.size)) break; } await dormir(100); }
const reservarPagando = async (p, conta, qid, dias, ini) => { await p.r((c) => T.entrar(T.conta(c)), conta); const h = await p.r((q, n, i) => T.reservar(q, T.dia(n), i || undefined), qid, dias, ini || ''); await p.pagarCartao(); return h; };

/* ---------- Sprint 1 ---------- */
caso('US01', 'jogador se cadastra, sai e entra de novo', async (p) => {
  eq(await p.r(() => { QJ.go('auth', { tab: 'jog' }); return T.form('regJog', { nome: 'Pedro Teste', email: 'pedro@exemplo.com', telefone: '(34) 99999-1234', senha: 'segredo1', aceite: true }); }), 'OK');
  ok((await p.r(() => T.txt())).includes('Pedro'), 'deveria entrar logado');
  await p.r(() => T.entrar('pedro@exemplo.com', 'segredo1'));
  eq(await p.r(() => QJ.db.usuarios.find((u) => u.id === QJ.sessao).perfil), 'JOGADOR');
});
caso('US01', 'e-mail repetido é recusado e o aceite dos termos é exigido', async (p) => {
  ok((await p.r(() => { QJ.go('auth', { tab: 'jog' }); return T.form('regJog', { nome: 'X', email: 'rafael@quadraja.demo', telefone: '(34) 99999-1111', senha: 'segredo1' }); })).includes('aceite'), 'sem aceite não envia');
  await p.r(() => T.form('regJog', { nome: 'X', email: 'RAFAEL@quadraja.demo', telefone: '(34) 99999-1111', senha: 'segredo1', aceite: true }));
  ok((await p.r(() => T.aviso())).includes('já tem cadastro'));
  eq(await p.r(() => QJ.db.usuarios.filter((u) => u.email.toLowerCase() === 'rafael@quadraja.demo').length), 1);
  const direto = (d) => p.r((x) => { try { QJ.F.regJog(new Map(Object.entries(x))); return 'passou'; } catch (e) { return e.message; } }, { nome: 'X', email: 'novo@exemplo.com', telefone: '(34) 99999-1111', senha: 'segredo1', ...d });
  ok((await direto({})).includes('Aceite os termos'), 'o modelo também exige o aceite'); ok((await direto({ aceite: 'on', senha: '123' })).includes('6 caracteres'), 'e o tamanho da senha');
});
caso('RN10', 'cinco senhas erradas seguidas bloqueiam a conta por 15 minutos; um acerto zera a contagem', async (p) => {
  const errar = async (n) => { for (let i = 0; i < n; i++) await p.r(() => T.entrar(T.conta('rafael'), 'errada')); };
  await errar(4); await p.r(() => T.entrar(T.conta('rafael'))); eq(await p.r(() => QJ.sessao), 'u_rafael', 'quatro erros não bloqueiam');
  await p.r(() => T.sair()); await p.ir(URL0, 400); await p.avaliar(NA_PAGINA);
  await errar(1); ok((await p.r(() => T.aviso())).includes('incorretos'), 'o acerto zerou a contagem');
  await errar(4); ok((await p.r(() => T.aviso())).includes('15 minutos'));
  await p.r(() => T.entrar(T.conta('rafael'))); eq(await p.r(() => QJ.sessao), null, 'bloqueada mesmo com a senha certa');
  await p.r(() => { QJ.go('auth'); T.clicar('[data-act="entrarDemo"][data-e="rafael@quadraja.demo"]'); }); eq(await p.r(() => QJ.sessao), null, 'o botão da conta de teste também respeita o bloqueio');
  const passar = (min) => p.r((m) => { QJ.db.relogio += m * 60000; T.entrar(T.conta('rafael')); return QJ.sessao; }, min);
  eq(await passar(14), null, 'aos 14 minutos continua bloqueada'); eq(await passar(2), 'u_rafael', 'aos 16 minutos já entra');
});
caso('US01', 'recuperação de senha não revela se o e-mail existe', async (p) => {
  await p.r(() => { QJ.go('auth', { tab: 'rec' }); T.form('recuperar', { email: 'naoexiste@exemplo.com' }); });
  ok((await p.r(() => T.aviso())).startsWith('Se o e-mail'));
});
caso('US02', 'proprietário se cadastra com CNPJ válido; inválido é recusado', async (p) => {
  const dados = { nome: 'Nina', email: 'nina@exemplo.com', telefone: '(34) 99999-2222', senha: 'segredo1', enome: 'Arena Nova', doc: '11.111.111/1111-11', etel: '(34) 3200-1111', logradouro: 'Rua A', numero: '1', bairro: 'Centro', cidade: 'Uberlândia', uf: 'mg', cep: '38400-000', aceite: true };
  await p.r((d) => { QJ.go('auth', { tab: 'prop' }); T.form('regProp', d); }, dados);
  ok((await p.r(() => T.aviso())).includes('inválido'));
  await p.r((d) => T.form('regProp', d), { ...dados, doc: '11.222.333/0001-81' });
  ok((await p.r(() => T.txt())).includes('Painel do proprietário'));
  eq(await p.r(() => QJ.db.estabelecimentos.at(-1).uf), 'MG');
  await p.r(() => { T.clicar('[data-act="ptab"][data-t="estab"]'); T.form('estab', { nome: 'Arena Nova 2' }); });
  eq(await p.r(() => QJ.db.estabelecimentos.at(-1).nome), 'Arena Nova 2');
});
const criarQuadra = async (p) => {
  await p.r(() => T.entrar(T.conta('antonio')));
  await p.r(() => { T.clicar('[data-act="go"][data-view="quadraEdit"][data-p*="new"]'); T.form('quadraDados', { nome: 'Quadra Nova', tipoPiso: 'Cimento', dimensoes: '30 x 15 m', capacidade: '10', prazo: '24', descricao: 'Nova', regras: 'Sem trava', comod: ['co5', 'co6'] }); });
  return p.r(() => QJ.db.quadras.at(-1).id);
};
caso('US03', 'proprietário cadastra quadra, fotos e infraestrutura', async (p) => {
  const id = await criarQuadra(p);
  const q = await p.r((i) => QJ.db.quadras.find((x) => x.id === i), id);
  eq(q.status, 'RASCUNHO'); eq(q.comodidadesIds, ['co5', 'co6']);
  await p.r(() => { T.clicar('[data-act="fotoExemplo"]'); T.clicar('[data-act="fotoExemplo"]'); T.clicar('[data-act="capa"]', 1); });
  eq(await p.r((i) => QJ.db.quadras.find((x) => x.id === i).fotos.length, id), 2);
  await p.r(() => T.clicar('[data-act="rmFoto"]', 0)); eq(await p.r((i) => QJ.db.quadras.find((x) => x.id === i).fotos.length, id), 1);
  ok((await p.r(() => { QJ.go('painel'); return T.txt(); })).includes('Quadra Nova'));
});
caso('US03', 'foto enviada do computador é reduzida e guardada', async (p) => {
  await criarQuadra(p);
  await p.r(async () => { const c = document.createElement('canvas'); c.width = 1600; c.height = 900; c.getContext('2d').fillRect(0, 0, 1600, 900); const b = await new Promise((r) => c.toBlob(r, 'image/png')); const dt = new DataTransfer(); dt.items.add(new File([b], 'f.png', { type: 'image/png' })); const i = T.q('#up'); i.files = dt.files; i.dispatchEvent(new Event('change')); });
  await p.espera(500);
  ok(await p.r(() => QJ.db.quadras.at(-1).fotos[0].url.startsWith('data:image/jpeg')));
});
caso('US04', 'horários, períodos, preços e bloqueios geram os horários certos', async (p) => {
  const id = await criarQuadra(p);
  await p.r(() => { T.form('func', { dias: ['0', '1', '2', '3', '4', '5', '6'], ini: '18:00', fim: '21:00' }); });
  await p.r(() => { T.form('faixa', { dias: ['0', '1', '2', '3', '4', '5', '6'], ini: '18:00', fim: '21:00', valor: '80' }); });
  const slots = () => p.r((i) => { const a = QJ.S.p; QJ.go('quadra', { id: i, data: T.dia(1) }); const l = T.todos('.slot').map((s) => s.querySelector('b').textContent + (s.classList.contains('off') ? ' ' + s.querySelector('span').textContent : '')); QJ.go('quadraEdit', { id: i }); return l; }, id);
  eq(await slots(), ['18:00', '19:00', '20:00']);
  await p.r(() => T.form('bloq', { data: T.dia(1), ini: '19:00', fim: '20:00', motivo: 'Manutenção' }));
  eq(await slots(), ['18:00', '19:00 Bloqueado', '20:00']);
  await p.r(() => T.form('duracao', { dur: '90' })); eq((await slots()).length, 2);
  await p.r(() => T.form('func', { dias: ['1'], ini: '21:00', fim: '20:00' })); ok((await p.r(() => T.aviso())).includes('depois da abertura'));
});
caso('US05', 'só pede publicação com o cadastro completo', async (p) => {
  const id = await criarQuadra(p);
  ok(await p.r(() => T.q('[data-act="solicitar"]').disabled)); ok((await p.r(() => T.txt())).includes('Falta para publicar'));
  await p.r(() => { T.clicar('[data-act="fotoExemplo"]'); T.form('func', { dias: ['1', '2'], ini: '18:00', fim: '21:00' }); T.form('faixa', { dias: ['1', '2'], ini: '18:00', fim: '21:00', valor: '80' }); T.clicar('[data-act="solicitar"]'); });
  eq(await p.r((i) => QJ.db.quadras.find((q) => q.id === i).status, id), 'EM_VALIDACAO');
  ok(await p.r(() => QJ.db.notificacoes.some((n) => n.usuarioId === 'u_admin' && n.mensagem.includes('Quadra Nova'))));
});
caso('US06', 'administrador aprova e a quadra aparece na busca (RN1)', async (p) => {
  const nomes = () => p.r(() => { QJ.go('busca'); T.form('filtro', { local: 'Coberta', data: T.dia(1) }); return T.todos('.qcard h3').length; });
  eq(await nomes(), 0, 'em validação não aparece');
  await p.r(() => { T.entrar(T.conta('marina')); T.clicar('[data-act="aprovar"][data-q="q3"]'); });
  eq(await p.r(() => QJ.db.quadras.find((q) => q.id === 'q3').status), 'PUBLICADA');
  await p.r(() => T.sair()); eq(await nomes(), 1);
  ok(await p.r(() => QJ.db.notificacoes.some((n) => n.usuarioId === 'u_antonio' && n.mensagem.includes('aprovada'))));
});
caso('US06', 'recusa exige justificativa e o proprietário a vê', async (p) => {
  await p.r(() => { T.entrar(T.conta('marina')); T.clicar('[data-act="recusando"][data-q="q3"]'); });
  ok((await p.r(() => T.form('recusar', { just: '' }))).startsWith('INVALIDO'));
  await p.r(() => T.form('recusar', { just: 'Fotos sem nitidez' }));
  await p.r(() => T.entrar(T.conta('antonio'))); ok((await p.r(() => T.txt())).includes('Fotos sem nitidez'));
});
/* ---------- Sprint 2 ---------- */
caso('US07', 'mudar o preço não altera reserva confirmada (RN5)', async (p) => {
  const antes = await p.r(() => QJ.db.reservas.find((r) => r.status === 'CONFIRMADA').valorTotal);
  await p.r(() => { T.entrar(T.conta('antonio')); QJ.go('quadraEdit', { id: 'q1' }); T.form('faixa', { dias: ['0', '1', '2', '3', '4', '5', '6'], ini: '17:00', fim: '23:00', valor: '999' }); while (T.todos('[data-act="rmFaixa"]').length > 1) T.clicar('[data-act="rmFaixa"]'); });
  eq(await p.r(() => QJ.db.reservas.find((r) => r.status === 'CONFIRMADA').valorTotal), antes);
  eq(await p.r(() => { QJ.go('quadra', { id: 'q1', data: T.dia(1) }); return T.todos('.slot span')[0].textContent; }), 'R$ 999,00');
});
caso('RN9', 'bloqueio não pode cobrir reserva confirmada', async (p) => {
  const r = await p.r(() => QJ.db.reservas.find((x) => x.status === 'CONFIRMADA'));
  await p.r((x) => { T.entrar(T.conta('antonio')); QJ.go('quadraEdit', { id: x.quadraId }); T.form('bloq', { data: x.data, ini: x.horaInicio, fim: x.horaFim }); }, r);
  ok((await p.r(() => T.aviso())).includes('reserva confirmada')); eq(await p.r((i) => QJ.db.quadras.find((q) => q.id === i).bloqueios.length, r.quadraId), 0);
  for (const [ini, fim] of [['20:30', '21:30'], ['19:30', '20:30'], ['19:00', '22:00']]) { await p.r((x) => T.form('bloq', x), { data: r.data, ini, fim }); ok((await p.r(() => T.aviso())).includes('reserva confirmada'), `cobre em parte: ${ini}`); }
  eq(await p.r(() => QJ.db.bloqueios.length), 0); await p.r((x) => T.form('bloq', x), { data: r.data, ini: '21:00', fim: '22:00' }); eq(await p.r(() => QJ.db.bloqueios.length), 1, 'encostado na reserva pode');
});
caso('RN4', 'proprietário não abre quadra, reservas nem finanças de outro', async (p) => {
  await p.r(() => { T.entrar(T.conta('lucia')); QJ.go('quadraEdit', { id: 'q1' }); });
  ok((await p.r(() => T.txt())).includes('Acesso restrito'));
  ok(!(await p.r(() => { QJ.go('painel', { tab: 'reservas' }); return T.txt(); })).includes('Quadra 1'));
  ok(!(await p.r(() => { QJ.go('painel', { tab: 'fin', per: '0' }); return T.txt(); })).includes('Quadra 1'));
  await p.r(() => { T.entrar(T.conta('rafael')); QJ.go('painel'); }); ok((await p.r(() => T.txt())).includes('Acesso restrito'));
  await p.r(() => QJ.go('admin')); ok((await p.r(() => T.txt())).includes('Acesso restrito'));
});
caso('US08', 'proprietário filtra reservas e marca realizada ou ausência só depois do início', async (p) => {
  await reservarPagando(p, 'camila', 'q1', 1);
  await p.r(() => { T.entrar(T.conta('antonio')); QJ.go('painel', { tab: 'reservas' }); });
  ok(await p.r(() => T.q('[data-act="marcar"]').disabled), 'jogo futuro não pode ser marcado');
  await p.r(() => T.form('frp', { st: 'REALIZADA' })); ok((await p.r(() => T.todos('tbody tr').length)) >= 3);
  for (let i = 0; i < 4; i++) await p.r(() => T.clicar('[data-act="clock"][data-h="24"]'));
  await p.r(() => { QJ.go('painel', { tab: 'reservas' }); T.clicar('[data-act="marcar"][data-s="NAO_COMPARECEU"]'); T.clicar('[data-act="marcar"][data-s="REALIZADA"]'); });
  eq(await p.r(() => QJ.db.reservas.slice(-2).map((r) => [r.jogadorId, r.status])), [['u_rafael', 'NAO_COMPARECEU'], ['u_camila', 'REALIZADA']]);
  ok(await p.r(() => QJ.db.notificacoes.some((n) => n.usuarioId === 'u_camila' && n.mensagem.includes('Avalie'))), 'quem jogou é convidado a avaliar');
});
caso('US08', 'cancelamento pelo proprietário exige motivo e devolve 100% (RN6)', async (p) => {
  await p.r(() => { T.entrar(T.conta('antonio')); QJ.go('painel', { tab: 'reservas' }); T.clicar('[data-act="cancP"]'); });
  ok((await p.r(() => T.form('cancProp', { just: '' }))).startsWith('INVALIDO'));
  await p.r(() => T.form('cancProp', { just: 'Chuva' })); await p.espera(700);
  const d = await p.r(() => { const r = QJ.db.reservas.find((x) => x.status === 'CANCELADA'); const pg = QJ.db.pagamentos.find((x) => x.reservaId === r.id && x.status === 'APROVADO'); return { v: pg.valor, rf: QJ.db.reembolsos.filter((x) => x.pagamentoId === pg.id).map((x) => x.valor), av: QJ.db.notificacoes.some((n) => n.usuarioId === r.jogadorId && n.mensagem.includes('Chuva')) }; });
  eq(d.rf, [d.v]); ok(d.av, 'jogador avisado');
});
caso('US09', 'busca por local, data, horário, preço, nota e comodidades, com ordenação', async (p) => {
  const b = (f) => p.r((x) => { QJ.go('busca'); T.form('filtro', { local: 'Uberlândia', data: T.dia(1), hora: '', precoMax: '', notaMin: '', ordem: 'preco', comod: [], ...x }); return T.todos('.qcard h3').map((h) => h.innerText.replace(/dado fictício/i, '').trim()); }, f);
  eq((await b({})).length, 3); eq(await b({ local: 'Centro' }), ['Society Centro']); eq(await b({ comod: ['co4'] }), ['Quadra 2 · Grama natural']);
  ok((await b({ precoMax: '95' })).length <= 1); eq((await b({ notaMin: '4.5' })).includes('Society Centro'), false); eq((await b({ ordem: 'nota' }))[0], 'Quadra 2 · Grama natural');
  eq(await b({ local: 'Araguari' }), []); ok((await p.r(() => T.txt())).includes('Nenhuma quadra'));
  ok(await p.r(() => { T.form('filtro', { local: 'Centro', hora: '21:00', data: T.dia(1) }); return T.todos('.slot b').every((x) => x.textContent >= '21:00'); }));
});
caso('US10', 'detalhes mostram fotos, endereço, estrutura, preços e avaliações', async (p) => {
  const t = await p.r(() => { QJ.go('quadra', { id: 'q1', data: T.dia(1) }); return T.txt(); });
  for (const x of ['Av. das Palmeiras', 'Vestiário', 'R$', 'Gramado ótimo', 'reembolso de 100%']) ok(t.includes(x), 'falta ' + x);
  eq(await p.r(() => T.todos('.thumbs img').length), 3);
});
caso('US11', 'reserva segura o horário por 10 minutos e bloqueia para os outros (RN2)', async (p) => {
  await p.r(() => T.entrar(T.conta('rafael'))); const h = await p.r(() => T.reservar('q4', T.dia(1)));
  eq(await p.r(() => T.ultima().status), 'PRE_RESERVADA'); ok((await p.r(() => T.q('[data-countdown]').textContent)).match(/^(09|10):/));
  await p.r(() => T.entrar(T.conta('camila'))); ok(await p.r((x) => !T.livre('q4', T.dia(1), x), h), 'outro jogador não pode escolher o mesmo horário');
});
caso('RN3', 'pré-reserva vence em 10 minutos e o horário volta a ficar livre', async (p) => {
  await p.r(() => T.entrar(T.conta('rafael'))); const h = await p.r(() => T.reservar('q4', T.dia(2)));
  eq(await p.r(() => (T.ultima().expiraEm - T.ultima().criadaEm) / 60000), 10);
  const aos = (seg) => p.r((x) => { QJ.db.relogio += T.ultima().criadaEm + x * 1000 - QJ.agora(); QJ.go('pagamento', { id: T.ultima().id }); return T.ultima().status; }, seg);
  eq(await aos(590), 'PRE_RESERVADA', 'aos 9min50 ainda está retido'); eq(await aos(601), 'EXPIRADA', 'aos 10min01 vence');
  ok((await p.r(() => T.txt())).includes('expirada')); ok(await p.r((x) => !!T.livre('q4', T.dia(2), x), h));
});
caso('US11', 'visitante é levado ao login e volta para a quadra escolhida', async (p) => {
  await p.r(() => T.reservar('q4', T.dia(1))); ok((await p.r(() => T.txt())).includes('Contas de teste'));
  await p.r(() => T.form('login', { email: T.conta('camila'), senha: 'demo123' })); eq(await p.r(() => QJ.S.view), 'quadra');
});
caso('US12', 'cartão recusado avisa e permite tentar de novo', async (p) => {
  await p.r(() => { T.entrar(T.conta('rafael')); T.reservar('q4', T.dia(1)); });
  await p.pagarCartao('4000 0000 0000 0002'); ok((await p.r(() => T.txt())).includes('recusado')); eq(await p.r(() => T.ultima().status), 'PRE_RESERVADA');
  await p.pagarCartao('1234 5678 9012 3456'); ok((await p.r(() => T.txt())).includes('inválido'));
  await p.pagarCartao(); eq(await p.r(() => T.ultima().status), 'CONFIRMADA'); ok((await p.r(() => T.txt())).includes('Comprovante'));
  ok(await p.r(() => QJ.db.notificacoes.some((n) => n.usuarioId === 'u_lucia' && n.mensagem.includes('Nova reserva'))), 'proprietária avisada');
});
caso('US12', 'Pix fica pendente até o aviso do gateway e confirma a reserva', async (p) => {
  await p.r(() => { T.entrar(T.conta('rafael')); T.reservar('q4', T.dia(1)); T.form('pagar', { metodo: 'PIX' }); }); await p.espera(800);
  eq(await p.r(() => QJ.db.pagamentos.at(-1).status), 'PENDENTE'); eq(await p.r(() => T.ultima().status), 'PRE_RESERVADA');
  await p.r(() => T.clicar('[data-act="webhookPix"]')); eq(await p.r(() => T.ultima().status), 'CONFIRMADA');
});
caso('US12', 'clicar duas vezes em pagar não cobra em dobro', async (p) => {
  await p.r(() => { T.entrar(T.conta('rafael')); T.reservar('q4', T.dia(1)); T.todos('input[name=metodo]').find((e) => e.value === 'CARTAO').click(); const f = T.q('form[data-form="pagar"]'); f.numero.value = '4111111111111111'; f.validade.value = '12/30'; f.cvv.value = '123'; f.requestSubmit(); f.requestSubmit(); }); await p.espera(1300);
  eq(await p.r(() => QJ.db.pagamentos.filter((x) => x.reservaId === T.ultima().id).map((x) => x.status)), ['APROVADO']);
});
caso('RN3', 'pagamento que termina depois do vencimento não confirma a reserva', async (p) => {
  await p.r(() => { T.entrar(T.conta('rafael')); T.reservar('q4', T.dia(1)); T.todos('input[name=metodo]').find((e) => e.value === 'CARTAO').click(); T.form('pagar', { numero: '4111111111111111', validade: '12/30', cvv: '123' }); T.clicar('[data-act="clock"][data-h="1"]'); }); await p.espera(900);
  eq(await p.r(() => T.ultima().status), 'EXPIRADA'); eq(await p.r(() => QJ.db.pagamentos.filter((x) => x.reservaId === T.ultima().id && x.status === 'APROVADO').length), 0);
  ok((await p.r(() => T.aviso())).includes('Nada foi cobrado'), 'a pessoa é avisada de que não houve cobrança');
});
/* ---------- Sprint 3 ---------- */
caso('US13', 'cancelar com antecedência devolve 100% e libera o horário (RN6)', async (p) => {
  const h = await reservarPagando(p, 'rafael', 'q4', 5);
  await p.r(() => { QJ.go('minhas'); T.clicar('[data-act="cancelando"][data-r="' + T.ultima().id + '"]'); }); ok((await p.r(() => T.txt())).includes('reembolso de 100%'));
  await p.r(() => T.clicar('[data-act="confirmarCancel"]')); await p.espera(700);
  eq(await p.r(() => QJ.db.reembolsos.map((x) => x.valor)), [100]); ok(await p.r((x) => !!T.livre('q4', T.dia(5), x), h));
});
caso('US13', 'cancelar fora do prazo devolve 50% (RN6)', async (p) => {
  await reservarPagando(p, 'rafael', 'q4', 2);
  await p.r(() => { T.clicar('[data-act="clock"][data-h="24"]'); QJ.go('minhas'); T.clicar('[data-act="cancelando"][data-r="' + T.ultima().id + '"]'); });
  const t = await p.r(() => T.txt()); const horas = await p.r(() => (new Date(T.ultima().data + 'T' + T.ultima().horaInicio).getTime() - Date.now() - QJ.db.relogio) / 36e5);
  if (horas < 24) { ok(t.includes('50%')); await p.r(() => T.clicar('[data-act="confirmarCancel"]')); await p.espera(700); eq(await p.r(() => QJ.db.reembolsos.map((x) => x.valor)), [50]); }
  else { await p.r(() => { T.clicar('[data-act="clock"][data-h="24"]'); QJ.go('minhas'); T.clicar('[data-act="cancelando"][data-r="' + T.ultima().id + '"]'); T.clicar('[data-act="confirmarCancel"]'); }); await p.espera(700); eq(await p.r(() => QJ.db.reembolsos.map((x) => x.valor)), [50]); }
});
caso('US13', 'clicar duas vezes em cancelar não reembolsa em dobro', async (p) => {
  await reservarPagando(p, 'rafael', 'q4', 5);
  await p.r(() => { QJ.go('minhas'); T.clicar('[data-act="cancelando"][data-r="' + T.ultima().id + '"]'); const b = T.q('[data-act="confirmarCancel"]'); b.click(); b.click(); }); await p.espera(900);
  eq(await p.r(() => QJ.db.reembolsos.length), 1);
});
caso('US14', 'partida exige reserva confirmada e é única por reserva (RN7)', async (p) => {
  await p.r(() => { T.entrar(T.conta('camila')); T.reservar('q4', T.dia(1)); QJ.go('novaPartida', { r: T.ultima().id }); }); ok((await p.r(() => T.txt())).includes('exige uma reserva confirmada'));
  await p.r(() => QJ.go('pagamento', { id: T.ultima().id })); await p.pagarCartao();
  await p.r(() => { const fd = new Map([['nome', 'Racha'], ['porTime', '5'], ['obs', '']]); const f = { dataset: { r: T.ultima().id } }; QJ.F.partida(fd, f); QJ.F.partida(fd, f); });
  eq(await p.r(() => QJ.db.partidas.filter((x) => x.reservaId === T.ultima().id).length), 1); ok((await p.r(() => T.txt())).includes('Racha'));
});
const partidaDaCamila = async (p) => { await reservarPagando(p, 'camila', 'q4', 3); await p.r(() => { T.clicar('[data-act="criarPartida"]'); T.form('partida', { nome: 'Racha', porTime: '5' }); }); return p.r(() => QJ.db.partidas.at(-1)); };
caso('US15', 'organizador convida por e-mail ou telefone e recebe código', async (p) => {
  const pa = await partidaDaCamila(p); ok(/^[A-Z0-9]{4,8}$/.test(pa.codigoConvite), 'código ' + pa.codigoConvite);
  await p.r(() => T.form('convidar', { contato: 'abc' })); ok((await p.r(() => T.aviso())).includes('inválido'));
  await p.r(() => T.form('convidar', { contato: T.conta('rafael') })); ok(await p.r(() => QJ.db.notificacoes.some((n) => n.usuarioId === 'u_rafael' && n.mensagem.includes('Racha'))));
  await p.r(() => T.form('convidar', { contato: T.conta('rafael').toUpperCase() })); ok((await p.r(() => T.aviso())).includes('já foi convidado'));
  await p.r(() => T.form('convidar', { contato: '(34) 98888-0001' })); eq(await p.r((i) => QJ.db.convites.filter((c) => c.partidaId === i).length, pa.id), 2);
});
caso('US15', 'link de convite abre direto a partida', async (p) => {
  await p.ir(URL0 + '#AMIGOS7', 600); await p.avaliar(NA_PAGINA);
  ok((await p.r(() => T.txt())).includes('Pelada dos amigos')); ok((await p.r(() => T.txt())).includes('Você foi convidado'));
});
caso('US16', 'convidada aceita informando nível e posição; outro recusa', async (p) => {
  await p.r(() => { T.entrar(T.conta('camila')); QJ.go('codigo'); T.form('codigo', { codigo: 'amigos7' }); T.form('responder', { nivel: '4', posicao: 'Ataque' }, 'aceitar'); });
  const c = await p.r(() => QJ.db.convites.find((x) => x.convidadoId === 'u_camila')); eq([c.status, c.nivelInformado, c.posicaoInformada], ['ACEITO', 4, 'Ataque']);
  ok(await p.r(() => QJ.db.notificacoes.some((n) => n.usuarioId === 'u_rafael' && n.mensagem.includes('confirmou presença'))));
  const pa = await partidaDaCamila(p);
  await p.r((cod) => { T.entrar(T.conta('ana')); QJ.go('convite', { codigo: cod }); T.form('responder', {}, 'recusar'); }, pa.codigoConvite);
  eq(await p.r((i) => QJ.db.convites.find((x) => x.partidaId === i && x.convidadoId === 'u_ana').status, pa.id), 'RECUSADO');
});
caso('US16', 'partida lotada coloca o convidado na lista de espera', async (p) => {
  const pa = await partidaDaCamila(p);
  for (const n of ['rafael', 'ana', 'beto', 'carla', 'diego', 'edu', 'fabi', 'gui']) await p.r((c, k) => { T.entrar(T.conta(c)); QJ.go('convite', { codigo: k }); T.form('responder', {}, 'aceitar'); }, n, pa.codigoConvite);
  for (const e of ['x1', 'x2']) await p.r((x, k) => { T.sair(); QJ.go('auth', { tab: 'jog' }); T.form('regJog', { nome: x, email: x + '@exemplo.com', telefone: '(34) 99999-1111', senha: 'segredo1', aceite: true }); QJ.go('convite', { codigo: k }); T.form('responder', {}, 'aceitar'); }, e, pa.codigoConvite);
  const st = await p.r((i) => QJ.db.convites.filter((c) => c.partidaId === i).map((c) => c.status), pa.id); eq(st.filter((s) => s === 'ACEITO').length, 9); eq(st.filter((s) => s === 'ESPERA').length, 1);
});
caso('US17', 'sorteio divide em dois times equilibrados e separa os goleiros', async (p) => {
  await p.r(() => { T.entrar(T.conta('camila')); QJ.go('convite', { codigo: 'AMIGOS7' }); T.form('responder', { nivel: '3', posicao: 'Goleiro' }, 'aceitar'); T.entrar(T.conta('rafael')); QJ.go('partida', { id: 'pa1' }); });
  for (let i = 0; i < 15; i++) {
    await p.r(() => T.clicar('[data-act="sortear"]'));
    const t = await p.r(() => QJ.db.times.filter((x) => x.partidaId === 'pa1').map((x) => ({ nivelTotal: x.nivelTotal, jogadores: x.escalacoes })));
    eq(t.length, 2); eq(t[0].jogadores.length + t[1].jogadores.length, 9); ok(Math.abs(t[0].jogadores.length - t[1].jogadores.length) <= 1, 'tamanho dos times'); ok(Math.abs(t[0].nivelTotal - t[1].nivelTotal) <= 2, 'diferença ' + Math.abs(t[0].nivelTotal - t[1].nivelTotal));
    eq(t.map((x) => x.jogadores.filter((j) => j.posicao === 'Goleiro').length), [1, 1]);
  }
  await p.r(() => T.clicar('[data-act="confirmarSorteio"]')); ok(await p.r(() => QJ.db.notificacoes.some((n) => n.usuarioId === 'u_ana' && n.mensagem.includes('sorteados')))); ok((await p.r(() => T.txt())).includes('Resultado confirmado'));
});
caso('US18', 'histórico mostra reservas e partidas do jogador', async (p) => {
  await p.r(() => { T.entrar(T.conta('rafael')); QJ.go('minhas'); }); const t = await p.r(() => T.txt()); ok(t.includes('Confirmada') && t.includes('Realizada') && t.includes('Abrir partida'));
  await p.r(() => { T.entrar(T.conta('ana')); QJ.go('minhas'); }); ok((await p.r(() => T.txt())).includes('Partidas em que você joga'));
});
caso('US19', 'avaliação só de reserva realizada, editável, e muda a média', async (p) => {
  const tentar = (status, nota) => p.r((st, n) => { T.entrar(T.conta('rafael')); try { QJ.F.avaliar(new Map([['nota', n], ['comentario', 'x']]), { dataset: { r: QJ.db.reservas.find((x) => x.jogadorId === 'u_rafael' && x.status === st).id } }); return 'passou'; } catch (e) { return e.message; } }, status, nota);
  ok((await tentar('CONFIRMADA', '5')).includes('concluídas'), 'reserva que ainda não aconteceu'); ok((await tentar('REALIZADA', '9')).includes('1 a 5'));
  const media = () => p.r(() => { QJ.go('quadra', { id: 'q1' }); return T.q('.chip.good').textContent; });
  const a = await media();
  await p.r(() => { T.entrar(T.conta('rafael')); QJ.go('minhas'); T.clicar('[data-act="avaliando"]'); T.form('avaliar', { nota: '1', comentario: 'Ruim' }); }); const b = await media(); ok(a !== b);
  await p.r(() => { QJ.go('minhas'); T.clicar('[data-act="avaliando"]'); T.form('avaliar', { nota: '5', comentario: 'Bom' }); }); eq(await p.r(() => QJ.db.avaliacoes.filter((x) => x.jogadorId === 'u_rafael').length), 1);
  ok((await tentar('REALIZADA', '9')).includes('1 a 5')); eq(await p.r(() => QJ.db.avaliacoes.find((x) => x.jogadorId === 'u_rafael').nota), 5, 'nota inválida não altera a avaliação');
});
caso('US20', 'resumo financeiro: total, reembolsos, 10% e valor a receber (RN8)', async (p) => {
  await reservarPagando(p, 'rafael', 'q4', 5); await reservarPagando(p, 'rafael', 'q4', 6);
  await p.r(() => { QJ.go('minhas'); T.clicar('[data-act="cancelando"][data-r="' + T.ultima().id + '"]'); T.clicar('[data-act="confirmarCancel"]'); }); await p.espera(700);
  const k = await p.r(() => { T.entrar(T.conta('lucia')); QJ.go('painel', { tab: 'fin' }); return T.todos('.kpi b').map((x) => x.textContent); });
  eq(k, ['R$ 200,00', 'R$ 100,00', 'R$ 10,00', 'R$ 90,00']);
  for (let i = 0; i < 8; i++) await p.r(() => T.clicar('[data-act="clock"][data-h="24"]'));
  await p.r(() => { QJ.go('painel', { tab: 'fin' }); const s = T.q('#per'); s.value = '7'; s.dispatchEvent(new Event('change', { bubbles: true })); }); ok((await p.r(() => T.txt())).includes('Sem movimentação'));
});
/* ---------- fluxos alternativos dos casos de uso ---------- */
caso('US01', 'UC01 2c: redefine a senha pelo link do e-mail', async (p) => {
  await p.r(() => { QJ.go('auth', { tab: 'rec' }); T.form('recuperar', { email: T.conta('ana') }); QJ.go('emails'); T.clicar('[data-act="linkDoEmail"]'); T.form('novaSenha', { senha: 'novasenha1' }); T.entrar(T.conta('ana')); });
  eq(await p.r(() => QJ.sessao), null, 'a senha antiga deixa de valer');
  await p.r(() => T.entrar(T.conta('ana'), 'novasenha1')); eq(await p.r(() => QJ.sessao), 'u_ana');
  await p.r(() => { T.sair(); QJ.go('emails'); T.clicar('[data-act="linkDoEmail"]'); }); ok((await p.r(() => T.txt())).includes('já foi usado'), 'o link só vale uma vez');
});
caso('US01', 'UC02 4: confirma o e-mail do jogador', async (p) => {
  await p.r(() => { QJ.go('auth', { tab: 'jog' }); T.form('regJog', { nome: 'Pedro', email: 'pedro@exemplo.com', telefone: '(34) 99999-1111', senha: 'segredo1', aceite: true }); QJ.go('perfil'); }); ok((await p.r(() => T.txt())).toLowerCase().includes('confirmação pendente'));
  await p.r(() => { QJ.go('emails'); T.clicar('[data-act="linkDoEmail"]'); }); eq(await p.r(() => QJ.db.usuarios.at(-1).emailConfirmado), true);
});
caso('US01', 'UC02 1a: e-mail repetido oferece a recuperação de senha', async (p) => {
  await p.r(() => { QJ.go('auth', { tab: 'jog' }); T.form('regJog', { nome: 'X', email: T.conta('rafael'), telefone: '(34) 99999-1111', senha: 'segredo1', aceite: true }); });
  eq(await p.r(() => T.q('form[data-form="recuperar"]').email.value), 'rafael@quadraja.demo');
});
caso('US08', 'UC09 4: proprietário consulta o detalhe da reserva', async (p) => {
  await p.r(() => { T.entrar(T.conta('antonio')); QJ.go('painel', { tab: 'reservas' }); T.clicar('[data-act="detalhar"]'); }); const t = await p.r(() => T.q('td.det').innerText);
  for (const x of ['Rafael', 'rafael@quadraja.demo', 'Pix', 'Aprovado', 'Pelada dos amigos']) ok(t.includes(x), 'falta ' + x);
});
caso('US09', 'UC10 1a: sem localização, usa a cidade padrão', async (p) => {
  await p.r(() => T.form('filtro', { local: '', data: T.dia(1) })); eq(await p.r(() => QJ.S.filtro.local), 'Uberlândia'); eq(await p.r(() => T.todos('.qcard').length), 3);
});
caso('US09', 'UC10 3a: sem resultado, sugere a próxima data', async (p) => {
  await p.r(() => { T.entrar(T.conta('lucia')); QJ.go('quadraEdit', { id: 'q4' }); T.form('bloq', { data: T.dia(1), ini: '18:00', fim: '22:00' }); T.sair(); T.form('filtro', { local: 'Centro', data: T.dia(1) }); T.clicar('[data-act="dia"]'); });
  ok(await p.r(() => QJ.S.filtro.data === T.dia(2))); eq(await p.r(() => T.todos('.qcard').length), 1);
});
caso('US10', 'UC11 3a: sem horário livre na data, sugere a próxima', async (p) => {
  await p.r(() => { T.entrar(T.conta('lucia')); QJ.go('quadraEdit', { id: 'q4' }); T.form('bloq', { data: T.dia(1), ini: '18:00', fim: '22:00' }); T.sair(); QJ.go('quadra', { id: 'q4', data: T.dia(1) }); });
  ok((await p.r(() => T.txt())).includes('Próxima data com horário livre')); await p.r(() => T.clicar('.btn.primary[data-act="dia2"]')); ok(await p.r(() => QJ.S.p.data === T.dia(2)));
});
caso('US12', 'UC13 3b: gateway fora do ar avisa e mantém o horário retido', async (p) => {
  await p.r(() => { T.entrar(T.conta('rafael')); T.reservar('q4', T.dia(1)); T.clicar('[data-act="alternarGateway"]'); }); await p.pagarCartao();
  ok((await p.r(() => T.txt())).includes('fora do ar')); eq(await p.r(() => T.ultima().status), 'PRE_RESERVADA');
  await p.r(() => T.clicar('[data-act="alternarGateway"]')); await p.pagarCartao(); eq(await p.r(() => T.ultima().status), 'CONFIRMADA');
});
caso('US13', 'UC14 4a: falha no reembolso fica registrada para análise', async (p) => {
  await reservarPagando(p, 'rafael', 'q4', 5);
  await p.r(() => { T.clicar('[data-act="alternarGateway"]'); QJ.go('minhas'); T.clicar('[data-act="cancelando"][data-r="' + T.ultima().id + '"]'); T.clicar('[data-act="confirmarCancel"]'); }); await p.espera(700);
  eq(await p.r(() => QJ.db.reembolsos.map((x) => [x.valor, x.status])), [[100, 'PENDENTE']]); ok((await p.r(() => T.txt())).includes('em análise'));
});
caso('US13', 'cancelar reserva com partida avisa os participantes', async (p) => {
  await p.r(() => { T.entrar(T.conta('rafael')); QJ.go('minhas'); T.clicar('[data-act="cancelando"]'); T.clicar('[data-act="confirmarCancel"]'); }); await p.espera(700);
  ok(await p.r(() => QJ.db.notificacoes.some((n) => n.usuarioId === 'u_ana' && n.mensagem.includes('foi cancelada'))));
  await p.r(() => { T.entrar(T.conta('camila')); QJ.go('convite', { codigo: 'AMIGOS7' }); }); ok((await p.r(() => T.txt())).includes('Convite expirado'));
});
caso('RN2', 'mudar a duração dos períodos não permite reservar por cima de outra reserva', async (p) => {
  await reservarPagando(p, 'camila', 'q1', 2, '19:00'); // a outra reserva do dia é 20:00-21:00
  await p.r(() => { T.entrar(T.conta('antonio')); QJ.go('quadraEdit', { id: 'q1' }); T.form('duracao', { dur: '90' }); });
  eq(await p.r(() => { QJ.go('quadra', { id: 'q1', data: T.dia(2) }); return T.todos('.slot').map((x) => x.querySelector('b').textContent + (x.classList.contains('off') ? ' ocupado' : ' livre')); }), ['17:00 livre', '18:30 ocupado', '20:00 ocupado', '21:30 livre']);
});
caso('RN4', 'chamada direta não altera reserva nem quadra de outro proprietário', async (p) => {
  const tenta = (f) => p.r(`(g)=>{try{(${f})();return 'passou'}catch(e){return e.message}}`.replace('(g)', '()'));
  await p.r(() => T.entrar(T.conta('lucia')));
  ok((await tenta(`()=>QJ.A.marcar({r:QJ.db.reservas.find(x=>x.status==='CONFIRMADA').id,s:'REALIZADA'})`)) !== 'passou');
  await p.r(() => { QJ.S.p = { id: 'q1' }; }); for (const a of ['inativar', 'fotoExemplo']) ok((await tenta(`()=>QJ.A.${a}({})`)) !== 'passou', a);
  ok((await p.r(async () => { try { await QJ.F.cancProp(new Map([['just', 'x']]), { dataset: { r: QJ.db.reservas.find((x) => x.status === 'CONFIRMADA').id } }); return 'passou'; } catch (e) { return e.message; } })) !== 'passou');
});
caso('US15', 'link do convite leva o código e funciona com a página já aberta', async (p) => {
  await p.r(() => { T.entrar(T.conta('camila')); location.hash = '#AMIGOS7'; }); await p.espera(150); ok((await p.r(() => T.txt())).includes('Aceitar convite'));
  ok((await p.r(() => QJ.db.partidas[0].gerarLink())).endsWith('#AMIGOS7'));
});
caso('US16', 'proprietário não responde convite de jogador', async (p) => {
  await p.r(() => { T.entrar(T.conta('antonio')); QJ.go('convite', { codigo: 'AMIGOS7' }); }); ok((await p.r(() => T.txt())).includes('conta de jogador'));
});
caso('RN6', 'proprietário que cancela em cima da hora também devolve 100%', async (p) => {
  await p.r(() => { T.entrar(T.conta('antonio')); T.clicar('[data-act="clock"][data-h="24"]'); T.clicar('[data-act="clock"][data-h="24"]'); });
  const r = await p.r(() => { const x = QJ.db.reservas.find((y) => y.status === 'CONFIRMADA'); if (x.inicio - QJ.agora() < 0) QJ.db.relogio = x.inicio - Date.now() - 36e5; return { id: x.id, v: x.valorTotal, gratis: x.estaNoPrazoGratuito() }; });
  eq(r.gratis, false); await p.r((i) => { QJ.go('painel', { tab: 'reservas', cancP: i }); T.form('cancProp', { just: 'Chuva' }); }, r.id); await p.espera(700);
  eq(await p.r(() => QJ.db.reembolsos.map((x) => x.valor)), [r.v]);
});
caso('US17', 'sorteio: 300 grupos aleatórios sempre ficam equilibrados', async (p) => {
  const ruins = await p.r(() => {
    const erros = [];
    for (let k = 0; k < 300; k++) {
      const n = 2 + (k % 13);
      const lista = Array.from({ length: n }, (_, i) => new Escalacao({ jogadorId: 'j' + i, nivel: 1 + Math.floor(Math.random() * 5), posicao: Math.random() < 0.2 ? 'Goleiro' : 'Meio' }));
      const [a, b] = SorteioService.sortear(lista);
      const gol = (t) => t.escalacoes.filter((e) => e.verificarGoleiro()).length;
      if (a.escalacoes.length + b.escalacoes.length !== n || new Set([...a.escalacoes, ...b.escalacoes].map((e) => e.jogadorId)).size !== n) erros.push('jogador perdido ou repetido');
      if (Math.abs(a.escalacoes.length - b.escalacoes.length) > 1) erros.push('tamanhos ' + a.escalacoes.length + ' e ' + b.escalacoes.length);
      if (Math.abs(gol(a) - gol(b)) > 1) erros.push('goleiros');
      const d = a.calcularNivelTotal() - b.calcularNivelTotal();
      for (const x of a.escalacoes) for (const y of b.escalacoes) if (!x.verificarGoleiro() && !y.verificarGoleiro() && Math.abs(d - 2 * (x.nivel - y.nivel)) < Math.abs(d)) erros.push('ainda dava para melhorar');
    }
    return erros;
  });
  eq([...new Set(ruins)], []);
});
caso('US07', 'mudar o prazo de cancelamento não muda o reembolso de quem já pagou', async (p) => {
  await reservarPagando(p, 'rafael', 'q4', 5);
  await p.r(() => { T.entrar(T.conta('lucia')); QJ.go('quadraEdit', { id: 'q4' }); T.form('quadraDados', { prazo: '500' }); T.entrar(T.conta('rafael')); QJ.go('minhas'); T.clicar('[data-act="cancelando"][data-r="' + T.ultima().id + '"]'); T.clicar('[data-act="confirmarCancel"]'); }); await p.espera(700);
  eq(await p.r(() => QJ.db.reembolsos.map((x) => x.valor)), [100]);
});
caso('RN9', 'bloqueio também respeita horário em pagamento', async (p) => {
  const h = await p.r(() => { T.entrar(T.conta('rafael')); return T.reservar('q4', T.dia(1)); });
  await p.r((x) => { T.entrar(T.conta('lucia')); QJ.go('quadraEdit', { id: 'q4' }); T.form('bloq', { data: T.dia(1), ini: x, fim: '22:00' }); }, h);
  ok((await p.r(() => T.aviso())).includes('em pagamento')); eq(await p.r(() => QJ.db.bloqueios.length), 0);
  await p.r(() => { QJ.go('quadraEdit', { id: 'q4' }); T.clicar('[data-act="inativar"]'); }); eq(await p.r(() => QJ.db.quadras.find((q) => q.id === 'q4').status), 'PUBLICADA', 'não inativa com horário em pagamento');
});
caso('US05', 'quadra publicada não perde a última foto, faixa ou horário', async (p) => {
  await p.r(() => { T.entrar(T.conta('lucia')); QJ.go('quadraEdit', { id: 'q4' }); for (let i = 0; i < 4; i++) { const b = T.q('[data-act="rmFoto"]'); if (b) b.click(); } T.clicar('[data-act="rmFaixa"]'); for (let i = 0; i < 9; i++) T.q('[data-act="rmFunc"]').click(); });
  eq(await p.r(() => { const q = QJ.db.quadras.find((x) => x.id === 'q4'); return [q.fotos.length, q.faixas.length, q.horarios.length]; }), [1, 1, 1]);
});
caso('US09', 'busca sem acento e pelo nome da rua', async (p) => {
  const n = (x) => p.r((l) => { T.form('filtro', { local: l, data: T.dia(1) }); return T.todos('.qcard').length; }, x);
  eq(await n('uberlandia'), 3); eq(await n('rua goias'), 1); eq(await n('PALMEIRAS'), 2);
});
caso('US12', 'cartão vencido ou com mês impossível é recusado', async (p) => {
  await p.r(() => { T.entrar(T.conta('rafael')); T.reservar('q4', T.dia(1)); T.todos('input[name=metodo]').find((e) => e.value === 'CARTAO').click(); T.form('pagar', { numero: '4111111111111111', validade: '13/30', cvv: '123' }); }); await p.espera(800); ok((await p.r(() => T.txt())).includes('Validade inválida'));
  await p.r(() => T.form('pagar', { numero: '4111111111111111', validade: '01/20', cvv: '123' })); await p.espera(800); ok((await p.r(() => T.txt())).includes('vencido'));
});
caso('US14', 'partida respeita a capacidade da quadra', async (p) => {
  await reservarPagando(p, 'camila', 'q4', 3); await p.r(() => T.clicar('[data-act="criarPartida"]')); eq(await p.r(() => T.todos('#pj option').map((o) => o.value)), ['5', '6']);
});
caso('US16', 'quem desiste libera a vaga para a lista de espera', async (p) => {
  const pa = await partidaDaCamila(p);
  for (const n of ['rafael', 'ana', 'beto', 'carla', 'diego', 'edu', 'fabi', 'gui']) await p.r((c, k) => { T.entrar(T.conta(c)); QJ.go('convite', { codigo: k }); T.form('responder', {}, 'aceitar'); }, n, pa.codigoConvite);
  for (const e of ['x1', 'x2']) await p.r((x, k) => { T.sair(); QJ.go('auth', { tab: 'jog' }); T.form('regJog', { nome: x, email: x + '@exemplo.com', telefone: '(34) 99999-1111', senha: 'segredo1', aceite: true }); QJ.go('convite', { codigo: k }); T.form('responder', {}, 'aceitar'); }, e, pa.codigoConvite);
  await p.r((i) => { T.entrar(T.conta('ana')); QJ.go('partida', { id: i }); T.clicar('[data-act="desistirVaga"]'); }, pa.id);
  eq(await p.r((i) => QJ.db.convites.filter((c) => c.partidaId === i).map((c) => c.status).sort(), pa.id), [...Array(9).fill('ACEITO'), 'RECUSADO']);
});
caso('US15', 'convite por e-mail aparece para quem se cadastra depois', async (p) => {
  await partidaDaCamila(p); await p.r(() => { T.form('convidar', { contato: 'novo@exemplo.com' }); T.sair(); QJ.go('auth', { tab: 'jog' }); T.form('regJog', { nome: 'Novo', email: 'Novo@exemplo.com', telefone: '(34) 99999-1111', senha: 'segredo1', aceite: true }); QJ.go('minhas'); });
  ok((await p.r(() => T.txt())).includes('Convites para você')); ok(await p.r(() => QJ.db.emails.some((m) => m.destinatario === 'novo@exemplo.com')));
});
caso('US17', 'participante só vê os times depois da confirmação; mudança na lista pede novo sorteio', async (p) => {
  await p.r(() => { T.entrar(T.conta('rafael')); QJ.go('partida', { id: 'pa1' }); T.clicar('[data-act="sortear"]'); T.entrar(T.conta('ana')); QJ.go('partida', { id: 'pa1' }); }); ok((await p.r(() => T.txt())).includes('ainda não foram sorteados'));
  await p.r(() => { T.entrar(T.conta('rafael')); QJ.go('partida', { id: 'pa1' }); T.clicar('[data-act="confirmarSorteio"]'); T.entrar(T.conta('ana')); QJ.go('partida', { id: 'pa1' }); }); ok((await p.r(() => T.txt())).includes('Time A'));
  await p.r(() => { T.entrar(T.conta('camila')); QJ.go('convite', { codigo: 'AMIGOS7' }); T.form('responder', {}, 'aceitar'); T.entrar(T.conta('rafael')); QJ.go('partida', { id: 'pa1' }); }); ok((await p.r(() => T.txt())).includes('Sorteie novamente'));
});
caso('US18', 'histórico inclui expiradas e guarda o comprovante', async (p) => {
  await p.r(() => { T.entrar(T.conta('rafael')); T.reservar('q4', T.dia(1)); T.clicar('[data-act="clock"][data-h="1"]'); QJ.go('minhas'); }); ok((await p.r(() => T.txt())).includes('Expirada')); ok(await p.r(() => T.todos('details summary').some((s) => s.textContent === 'Comprovante')));
});
caso('Qualidade', 'duas abas com usuários diferentes enxergam os mesmos dados', async (p) => {
  const b = ajudantes(await p.irma()); await b.ir(URL0, 400); await b.avaliar(NA_PAGINA);
  await p.r(() => T.entrar(T.conta('rafael'))); await b.r(() => T.entrar(T.conta('camila')));
  const h = await p.r(() => T.reservar('q4', T.dia(1))); await p.pagarCartao(); await b.espera(200);
  ok(await b.r((x) => !T.livre('q4', T.dia(1), x), h), 'a outra aba vê o horário ocupado'); eq(await b.r(() => QJ.sessao), 'u_camila');
  const h2 = await b.r(() => T.reservar('q4', T.dia(1))); await b.pagarCartao(); ok(h2 !== h);
  eq(await p.r(() => { QJ.go('minhas'); T.clicar('[data-act="go"][data-view="minhas"]'); return QJ.db.reservas.filter((r) => r.quadraId === 'q4' && r.status === 'CONFIRMADA').length; }), 2);
});
caso('Qualidade', 'clique duplo de verdade não repete a ação', async (p) => {
  await p.r(() => { T.entrar(T.conta('antonio')); QJ.go('quadraEdit', { id: 'q1' }); T.q('[data-act="rmFoto"]').scrollIntoView({ block: 'center' }); });
  const c = await p.r(() => { const r = T.q('[data-act="rmFoto"]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  for (const n of [1, 2]) for (const t of ['mousePressed', 'mouseReleased']) await p.s('Input.dispatchMouseEvent', { type: t, x: c.x, y: c.y, button: 'left', clickCount: n });
  eq(await p.r(() => QJ.db.quadras.find((q) => q.id === 'q1').fotos.length), 2);
});
caso('Qualidade', 'recarregar mantém o proprietário no painel e o Voltar funciona', async (p) => {
  await p.r(() => T.entrar(T.conta('antonio'))); await p.ir(URL0, 400); await p.avaliar(NA_PAGINA); ok((await p.r(() => T.txt())).includes('Painel do proprietário'));
  await p.r(() => { QJ.go('avisos'); QJ.go('perfil'); history.back(); }); await p.espera(200); eq(await p.r(() => QJ.S.view), 'avisos');
});
caso('Qualidade', 'excluir a conta de jogador devolve o dinheiro e apaga os dados pessoais (RN6)', async (p) => {
  await reservarPagando(p, 'ana', 'q4', 4); await p.r(() => { QJ.go('perfil', { del: '1' }); T.clicar('[data-act="excluirConta"]'); }); await p.espera(900);
  eq(await p.r(() => QJ.db.reembolsos.map((x) => x.valor)), [100]); ok(!(await p.r(() => JSON.stringify(QJ.db))).includes('ana@quadraja.demo'), 'sobrou o e-mail');
  ok(await p.r(() => QJ.db.notificacoes.some((n) => n.usuarioId === 'u_lucia' && n.mensagem.includes('cancelada'))));
});
/* ---------- qualidade ---------- */
caso('Qualidade', 'texto digitado não vira código na página', async (p) => {
  const mal = '<img src=x onerror=window.XSS=1>';
  await p.r((m) => { QJ.go('auth', { tab: 'jog' }); T.form('regJog', { nome: m, email: 'x@exemplo.com', telefone: '(34) 99999-1111"><svg/onload=window.XSS=2>', senha: 'segredo1', aceite: true }); QJ.go('perfil'); }, mal);
  await reservarPagando(p, 'rafael', 'q4', 4);
  await p.r((m) => { T.clicar('[data-act="criarPartida"]'); T.form('partida', { nome: m, porTime: '5', obs: m }); T.form('convidar', { contato: 'x@exemplo.com' }); QJ.go('emails'); QJ.go('minhas'); T.clicar('[data-act="avaliando"]'); T.form('avaliar', { nota: '3', comentario: m }); QJ.go('quadra', { id: 'q1' }); T.entrar('x@exemplo.com', 'segredo1'); QJ.go('minhas'); QJ.go('avisos'); }, mal);
  await p.espera(400); eq(await p.r(() => window.XSS || 0), 0);
});
caso('Qualidade', 'dados continuam depois de recarregar a página', async (p) => {
  await reservarPagando(p, 'rafael', 'q4', 4); const id = await p.r(() => T.ultima().id); await p.ir(URL0, 500); await p.avaliar(NA_PAGINA);
  eq(await p.r(() => T.ultima().id), id); ok(await p.r(() => !!QJ.sessao));
});
caso('Qualidade', 'excluir a conta anonimiza e cancela reservas futuras', async (p) => {
  await reservarPagando(p, 'ana', 'q4', 4);
  await p.r(() => { QJ.go('perfil'); T.clicar('[data-act="delAsk"][data-v="1"]'); T.clicar('[data-act="excluirConta"]'); }); await p.espera(700);
  eq(await p.r(() => { const u = QJ.db.usuarios.find((x) => x.id === 'u_ana'); return [u.nome, u.email, u.status, T.ultima().status]; }), ['Usuário excluído', '', 'EXCLUIDO', 'CANCELADA']);
});
caso('Qualidade', 'página padrão HTML5 (doctype, idioma, acentuação e celular)', async (p) => {
  eq(await p.avaliar(`[document.compatMode,document.documentElement.lang,document.characterSet,!!document.querySelector('meta[name=viewport]')]`), ['CSS1Compat', 'pt-BR', 'UTF-8', true]);
});
caso('Qualidade', 'sem rolagem lateral em 390 px nas principais telas', async (p) => {
  await p.s('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  const est = [];
  for (const [c, v, x] of [['rafael', 'busca', {}], ['rafael', 'quadra', { id: 'q1' }], ['rafael', 'minhas', {}], ['rafael', 'partida', { id: 'pa1' }], ['rafael', 'perfil', {}], ['antonio', 'painel', { tab: 'reservas' }], ['antonio', 'painel', { tab: 'fin' }], ['antonio', 'quadraEdit', { id: 'q1' }], ['marina', 'admin', {}]]) {
    const w = await p.r((a, b, d) => { T.entrar(T.conta(a)); QJ.go(b, d); return document.documentElement.scrollWidth; }, c, v, x); if (w > 390) est.push(`${v}:${w}`);
  }
  eq(est, []);
});

/* ---------- casos acrescentados na revisão final ---------- */
const tentar = (p, fn, ...a) => p.r(`async (...a) => { try { await (${fn})(...a); return 'passou'; } catch (e) { return e.message; } }`, ...a);
caso('RN3', 'a contagem chega a zero de verdade, libera o horário e não trava a tela', async (p) => {
  await p.r(() => { T.entrar(T.conta('rafael')); T.reservar('q4', T.dia(1)); T.ultima().expiraEm = QJ.agora() + 1600; QJ.go('pagamento', { id: T.ultima().id }); });
  await p.espera(2600); ok((await p.r(() => T.txt())).includes('Pré-reserva expirada')); eq(await p.r(() => T.ultima().status), 'EXPIRADA');
});
caso('RN6', 'o prazo gratuito é o da quadra e vale até o último minuto', async (p) => {
  await reservarPagando(p, 'rafael', 'q2', 4);
  const limites = await p.r(() => { const r = T.ultima(); const real = Date.now; const antes = (ms) => { Date.now = () => r.inicio - ms - QJ.db.relogio; try { return r.calcularReembolso(false); } finally { Date.now = real; } }; return [18 * 36e5, 12 * 36e5, 12 * 36e5 - 1].map(antes); });
  eq(limites, [110, 110, 55], 'a quadra 2 tem prazo de 12 h');
  await p.r(() => { QJ.go('minhas'); T.clicar('[data-act="cancelando"][data-r="' + T.ultima().id + '"]'); QJ.db.relogio += T.ultima().inicio - 36e5 - QJ.agora(); T.clicar('[data-act="confirmarCancel"]'); });
  ok((await p.r(() => T.aviso())).includes('Confira o novo valor'), 'o prazo acabou com a confirmação aberta'); eq(await p.r(() => T.ultima().status), 'CONFIRMADA'); ok((await p.r(() => T.txt())).includes('reembolso de 50%'));
});
caso('RN6', 'desistir numa aba parada não cancela reserva que outra aba já pagou', async (p) => {
  const b = ajudantes(await p.irma()); await b.ir(URL0, 400); await b.avaliar(NA_PAGINA);
  await p.r(() => { T.entrar(T.conta('rafael')); T.reservar('q4', T.dia(1)); T.todos('input[name=metodo]').find((e) => e.value === 'CARTAO').click(); T.q('#c-n').focus(); });
  await b.r(() => { T.entrar(T.conta('rafael')); QJ.go('pagamento', { id: T.ultima().id }); }); await b.pagarPix();
  ok(await p.r(() => !!T.q('[data-act="desistir"]')), 'a primeira aba continua no formulário'); await p.r(() => T.clicar('[data-act="desistir"]'));
  ok((await p.r(() => T.aviso())).includes('não está mais aguardando')); eq(await p.r(() => T.ultima().status), 'CONFIRMADA'); ok((await p.r(() => T.txt())).includes('Reserva confirmada'));
});
caso('RN4', 'chamada direta não paga, não cancela e não desiste da reserva de outro jogador', async (p) => {
  const r = await p.r(() => { T.entrar(T.conta('rafael')); T.reservar('q4', T.dia(1)); const pre = T.ultima().id; T.entrar(T.conta('camila')); QJ.S.p = { id: pre }; return { pre, conf: QJ.db.reservas.find((x) => x.jogadorId === 'u_rafael' && x.status === 'CONFIRMADA').id }; });
  ok((await tentar(p, (x) => QJ.A.desistir({ r: x }), r.pre)).includes('outro jogador')); ok((await tentar(p, (x) => QJ.A.confirmarCancel({ r: x, v: QJ.db.reservas.find((y) => y.id === x).calcularReembolso(false) }), r.conf)).includes('outro jogador'));
  ok((await tentar(p, () => QJ.F.pagar(new Map([['metodo', 'PIX']])))).includes('outro jogador')); ok((await tentar(p, () => QJ.A.trocarMetodo())).includes('outro jogador'));
  eq(await p.r((a, b) => [a, b].map((i) => QJ.db.reservas.find((x) => x.id === i).status), r.pre, r.conf), ['PRE_RESERVADA', 'CONFIRMADA']);
});
caso('RN1', 'chamada direta não reserva quadra fora da busca nem data inventada', async (p) => {
  await p.r(() => T.entrar(T.conta('camila')));
  for (const [q, data] of [['q3', null], ['q1', '+002099-12-05'], ['q1', '']]) ok((await tentar(p, (a, d) => QJ.A.reservar({ q: a, data: d ?? T.dia(1), ini: '19:00' }), q, data)).includes('indisponível'), `${q} ${data}`);
  await p.r(() => { T.entrar(T.conta('antonio')); QJ.go('quadraEdit', { id: 'q1' }); }); ok((await tentar(p, () => QJ.F.faixa({ get: (k) => ({ ini: '9<b>', fim: '9<i>', valor: '10' })[k], getAll: () => ['1'] }))).includes('depois do inicial'), 'hora inválida');
});
caso('US12', 'Pix não é confirmado com o gateway fora do ar nem depois do vencimento', async (p) => {
  await p.r(() => { T.entrar(T.conta('rafael')); T.reservar('q4', T.dia(1)); T.form('pagar', { metodo: 'PIX' }); }); await p.espera(800);
  await p.r(() => { T.clicar('[data-act="alternarGateway"]'); T.clicar('[data-act="webhookPix"]'); }); ok((await p.r(() => T.aviso())).includes('fora do ar')); eq(await p.r(() => T.ultima().status), 'PRE_RESERVADA');
  await p.r(() => T.clicar('[data-act="alternarGateway"]')); await p.r(() => { T.ultima().expiraEm = QJ.agora() - 1; T.clicar('[data-act="webhookPix"]'); }); eq(await p.r(() => [T.ultima().status, QJ.db.pagamentos.at(-1).status]), ['EXPIRADA', 'CANCELADO']);
});
caso('US14', 'em quadra pequena a partida usa o maior time que cabe', async (p) => {
  await p.r(() => { T.entrar(T.conta('lucia')); QJ.go('quadraEdit', { id: 'q4' }); T.form('quadraDados', { capacidade: '8' }); });
  await reservarPagando(p, 'camila', 'q4', 3); await p.r(() => T.clicar('[data-act="criarPartida"]')); eq(await p.r(() => T.todos('#pj option').map((o) => o.value)), ['4']);
  await p.r(() => T.form('partida', { nome: 'Racha' })); ok((await p.r(() => T.txt())).includes('1/8 confirmados'));
});
caso('US15', 'convites não repetem contato e não passam da capacidade', async (p) => {
  await partidaDaCamila(p); const convidar = (c) => p.r((x) => { T.form('convidar', { contato: x }); return T.aviso(); }, c);
  await convidar('(34) 98888-0001'); for (const c of ['34988880001', '34 98888 0001']) ok((await convidar(c)).includes('já foi convidado'), c);
  ok(!(await convidar('34988880001@exemplo.com')).includes('já foi'), 'e-mail com os mesmos dígitos é outro contato'); for (let i = 0; i < 7; i++) await convidar(`x${i}@exemplo.com`);
  ok((await convidar('sobrou@exemplo.com')).includes('Limite de jogadores'));
});
caso('US16', 'lista de espera chama quem entrou primeiro; aceitar de novo não muda nada', async (p) => {
  const pa = await partidaDaCamila(p); const aceitar = (c, k) => p.r((x, y) => { T.entrar(x); QJ.go('convite', { codigo: y }); T.form('responder', {}, 'aceitar'); }, c, k);
  for (const e of ['x1', 'x2']) await p.r((x) => { T.sair(); QJ.go('auth', { tab: 'jog' }); T.form('regJog', { nome: x, email: x + '@exemplo.com', telefone: '(34) 99999-1111', senha: 'demo123', aceite: true }); }, e);
  await p.r((i) => { T.entrar(T.conta('camila')); QJ.go('partida', { id: i }); T.form('convidar', { contato: 'x1@exemplo.com' }); }, pa.id); // x1 foi convidado antes
  for (const n of ['rafael', 'ana', 'beto', 'carla', 'diego', 'edu', 'fabi', 'gui']) await aceitar(`${n}@quadraja.demo`, pa.codigoConvite);
  await p.r((k) => { T.sair(); QJ.go('auth', { tab: 'jog' }); T.form('regJog', { nome: 'Nono', email: 'nono@exemplo.com', telefone: '(34) 99999-3333', senha: 'demo123', aceite: true }); QJ.go('convite', { codigo: k }); T.form('responder', {}, 'aceitar'); }, pa.codigoConvite);
  await aceitar('x2@exemplo.com', pa.codigoConvite); await aceitar('x1@exemplo.com', pa.codigoConvite); // na espera: x2 chegou antes de x1
  ok((await tentar(p, (k) => { QJ.F.responder(new Map([['nivel', '3'], ['posicao', 'Meio']]), { dataset: { codigo: k } }, {}); }, pa.codigoConvite)).includes('já respondeu'));
  await p.r((i) => { T.entrar(T.conta('ana')); QJ.go('partida', { id: i }); T.clicar('[data-act="desistirVaga"]'); }, pa.id);
  eq(await p.r((i) => ['x1', 'x2'].map((n) => QJ.db.convites.find((c) => c.partidaId === i && c.contato === n + '@exemplo.com').status), pa.id), ['ESPERA', 'ACEITO']);
});
caso('US17', 'não confirma sorteio desatualizado nem de partida cancelada', async (p) => {
  await p.r(() => { T.entrar(T.conta('rafael')); QJ.go('partida', { id: 'pa1' }); T.clicar('[data-act="sortear"]'); T.entrar(T.conta('ana')); QJ.go('partida', { id: 'pa1' }); T.clicar('[data-act="desistirVaga"]'); T.entrar(T.conta('rafael')); QJ.go('partida', { id: 'pa1' }); });
  eq(await p.r(() => T.todos('[data-act="confirmarSorteio"]').length), 0, 'o botão some'); ok((await tentar(p, () => QJ.A.confirmarSorteio({ p: 'pa1' }))).includes('Sorteie novamente'));
  await p.r(() => { T.clicar('[data-act="sortear"]'); QJ.go('minhas'); T.clicar('[data-act="cancelando"]'); T.clicar('[data-act="confirmarCancel"]'); }); await p.espera(700);
  ok((await tentar(p, () => QJ.A.confirmarSorteio({ p: 'pa1' }))).includes('foi cancelada')); eq(await p.r(() => QJ.db.partidas[0].sorteioConfirmado), false);
});
caso('US18', 'partida cancelada aparece como cancelada para o convidado', async (p) => {
  await p.r(() => { T.entrar(T.conta('rafael')); QJ.go('minhas'); T.clicar('[data-act="cancelando"]'); T.clicar('[data-act="confirmarCancel"]'); }); await p.espera(700);
  const t = await p.r(() => { T.entrar(T.conta('ana')); QJ.go('minhas'); return T.todos('.card').at(-1).innerText; }); ok(t.includes('Cancelada') && !t.includes('Confirmado'), t);
});
caso('US07', 'quadra inativa só volta à busca com o cadastro completo', async (p) => {
  await p.r(() => { T.entrar(T.conta('lucia')); QJ.go('quadraEdit', { id: 'q4' }); T.clicar('[data-act="inativar"]'); while (T.q('[data-act="rmFoto"]')) T.clicar('[data-act="rmFoto"]'); T.clicar('[data-act="reativar"]'); });
  ok((await p.r(() => T.aviso())).includes('Complete o cadastro')); eq(await p.r(() => QJ.db.quadras.find((q) => q.id === 'q4').status), 'INATIVA');
  await p.r(() => { T.clicar('[data-act="fotoExemplo"]'); T.clicar('[data-act="reativar"]'); }); eq(await p.r(() => QJ.db.quadras.find((q) => q.id === 'q4').status), 'PUBLICADA');
});
caso('US02', 'UC03 2b: endereço só com espaços é recusado no cadastro e na edição', async (p) => {
  const d = { nome: 'Nina', email: 'nina@exemplo.com', telefone: '(34) 99999-2222', senha: 'segredo1', enome: 'Arena', doc: '11222333000181', etel: '(34) 3200-1111', logradouro: 'Rua A', numero: '1', bairro: ' ', cidade: 'Uberlândia', uf: 'MG', cep: '38400-000', aceite: true };
  await p.r((x) => { QJ.go('auth', { tab: 'prop' }); T.form('regProp', x); }, d); ok((await p.r(() => T.aviso())).includes('Complete o endereço')); eq(await p.r(() => QJ.sessao), null);
  await p.r(() => { T.entrar(T.conta('antonio')); QJ.go('painel', { tab: 'estab' }); T.form('estab', { cidade: '   ' }); }); ok((await p.r(() => T.aviso())).includes('Complete o endereço')); eq(await p.r(() => QJ.db.estabelecimentos[0].cidade), 'Uberlândia');
});
caso('US05', 'quadra sem preço para nenhum horário aberto não pode ser enviada', async (p) => {
  const id = await criarQuadra(p);
  await p.r(() => { T.clicar('[data-act="fotoExemplo"]'); T.form('func', { dias: ['1'], ini: '18:00', fim: '21:00' }); T.form('faixa', { dias: ['2'], ini: '18:00', fim: '21:00', valor: '80' }); });
  ok((await p.r(() => T.txt())).includes('Preço que cubra')); ok(await p.r(() => T.q('[data-act="solicitar"]').disabled)); eq(await p.r((i) => QJ.db.quadras.find((q) => q.id === i).status, id), 'RASCUNHO');
});
caso('Qualidade', 'excluir a conta com outra aba gravando devolve tudo e anonimiza', async (p) => {
  const b = ajudantes(await p.irma()); await b.ir(URL0, 400); await b.avaliar(NA_PAGINA); await b.r(() => T.entrar(T.conta('camila')));
  for (const dia of [4, 5]) await reservarPagando(p, 'ana', 'q4', dia);
  await p.r(() => { QJ.go('perfil', { del: '1' }); T.clicar('[data-act="excluirConta"]'); }); await p.espera(120); await b.r(() => { QJ.go('avisos'); T.clicar('[data-act="lerTodas"]'); }); await p.espera(1200);
  eq(await p.r(() => { const u = QJ.db.usuarios.find((x) => x.id === 'u_ana'); return [u.status, u.email, QJ.db.reservas.slice(-2).map((r) => r.status), QJ.db.reembolsos.map((x) => [x.valor, x.status])]; }), ['EXCLUIDO', '', ['CANCELADA', 'CANCELADA'], [[100, 'CONCLUIDO'], [100, 'CONCLUIDO']]]);
});
caso('Qualidade', 'recarregar mantém a tela; redesenhar mantém o que estava digitado e o foco', async (p) => {
  await p.r(() => { T.entrar(T.conta('antonio')); QJ.go('quadraEdit', { id: 'q1' }); }); await p.s('Page.reload'); await p.espera(600); await p.avaliar(NA_PAGINA); eq(await p.r(() => [QJ.S.view, QJ.S.p.id]), ['quadraEdit', 'q1']);
  await p.r(() => { T.q('#q-ds').value = 'texto novo'; T.q('[data-act="fotoExemplo"]').focus(); T.clicar('[data-act="fotoExemplo"]'); }); eq(await p.r(() => [T.q('#q-ds').value, document.activeElement.dataset.act]), ['texto novo', 'fotoExemplo']);
  await reservarPagando(p, 'camila', 'q4', 2); await p.r(() => { QJ.go('minhas'); T.clicar('[data-act="avaliando"]'); T.q('#av-c').value = 'só desta reserva'; T.clicar('[data-act="cancelando"][data-r="' + T.ultima().id + '"]'); }); ok(!(await p.r(() => JSON.stringify(T.todos('textarea').map((x) => x.value)))).includes('só desta'));
});
caso('Qualidade', 'dados gravados estragados recomeçam com o exemplo', async (p) => {
  for (const ruim of ['{"versao":2,"usuarios":[null]}', '{"versao":2,"reservas":"abc"}', 'não é json']) { await p.r((x) => localStorage.setItem('quadraja.v2', x), ruim); await p.ir(`${URL0}?${Math.random()}`, 400); ok((await p.avaliar('document.querySelector("#app").innerText')).includes('Ache e reserve'), ruim); }
});

/* ---------- execução ---------- */
const filtro = process.argv[2];
const chrome = await abrirChrome({ largura: 1280, altura: 900 });
let falhas = 0; const res = [];
for (const c of casos) {
  if (filtro && !`${c.id} ${c.nome}`.toLowerCase().includes(filtro.toLowerCase())) continue;
  const base = await chrome.pagina({ largura: 1280, altura: 900 }); let erro = null;
  try { await base.ir(URL0, 350); await base.avaliar(NA_PAGINA); await c.fn(ajudantes(base)); if (base.erros.length) throw new Error('erro no console: ' + base.erros[0].slice(0, 200)); } catch (e) { erro = e.message.split('\n')[0]; }
  await base.fechar();
  if (erro) falhas++;
  res.push({ id: c.id, nome: c.nome, ok: !erro, erro });
  console.log(`${erro ? 'FALHOU' : 'passou'}  ${c.id.padEnd(9)} ${c.nome}${erro ? `\n          -> ${erro}` : ''}`);
}
await chrome.fechar(); srv.close();
console.log(`\n${res.length - falhas} de ${res.length} passaram`);
if (process.env.SAIDA) fs.writeFileSync(process.env.SAIDA, JSON.stringify(res, null, 1));
process.exit(falhas ? 1 : 0);
