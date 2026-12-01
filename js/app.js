'use strict';
/* Início da aplicação: estado da interface, desenho da tela e eventos. */

const S = { view: 'busca', p: {}, volta: null, filtro: null, confirmarReset: false, enviado: '' };

let relogioDoAviso;
function avisar(mensagem) {
  const t = $('#toast');
  t.textContent = mensagem;
  t.hidden = false;
  clearTimeout(relogioDoAviso);
  relogioDoAviso = setTimeout(() => { t.hidden = true; }, 3800);
}

function go(view, p = {}) {
  if (view !== 'auth') S.volta = null;
  S.view = view;
  S.p = p;
  telaAnterior = '';
  try { history.pushState({ view, p }, ''); } catch { /* sem histórico */ }
  render();
  window.scrollTo(0, 0);
}
/* Botão Voltar do navegador. */
window.addEventListener('popstate', (e) => {
  if (location.hash) return;
  Object.assign(S, e.state ?? { view: telaInicialDe(AutenticacaoService.consultarUsuarioLogado()), p: {} });
  if (S.view !== 'auth') S.volta = null;
  telaAnterior = '';
  render();
});

function depoisDeEntrar() {
  const { volta } = S;
  S.volta = null;
  if (volta) go(volta.view, volta.p);
  else go(telaInicialDe(AutenticacaoService.consultarUsuarioLogado()));
}

let contagem;
function atualizarContagem() {
  const el = $('[data-countdown]');
  if (!el) { clearInterval(contagem); return; }
  const fim = Number(el.dataset.countdown);
  const resta = Math.max(0, Math.ceil((fim - agora()) / 1000));
  el.textContent = `${dois(Math.floor(resta / 60))}:${dois(resta % 60)}`;
  if (fim <= agora()) render();
}

/* Redesenhar troca o HTML inteiro. Na mesma tela, devolve depois o foco, a rolagem lateral e o que estava
   digitado nos formulários (menos no que acabou de ser enviado). */
const CAMPOS = 'form[data-form] [name]:not([type=file]):not([type=radio])';
const dadosDe = (e) => JSON.stringify({ ...e.dataset });
const chaveDe = (e) => `${dadosDe(e.form)} ${e.name} ${e.type === 'checkbox' ? e.value : ''}`;
function foiAlterado(e) {
  if (e.type === 'checkbox') return e.checked !== e.defaultChecked;
  if (e.tagName === 'SELECT') return [...e.options].some((o) => o.defaultSelected) && [...e.options].some((o) => o.selected !== o.defaultSelected);
  return e.value !== e.defaultValue;
}
/* Devolve a função que reencontra o elemento depois do redesenho. */
function lembrar(e) {
  if (!e || !$('#app').contains(e)) return () => null;
  if (e.id) return () => document.getElementById(e.id);
  if (e.dataset.act) { const d = dadosDe(e); return () => [...document.querySelectorAll('[data-act]')].find((x) => dadosDe(x) === d && x.value === e.value); }
  if (e.form?.dataset.form) { const d = dadosDe(e.form); const i = [...e.form.elements].indexOf(e); return () => [...document.querySelectorAll('form[data-form]')].find((x) => dadosDe(x) === d)?.elements[i]; }
  return () => null;
}
let telaAnterior = '';
function guardarTela() {
  const tela = JSON.stringify([S.view, S.p.id, S.p.tab]);
  const abas = $('.tabs')?.scrollLeft ?? 0;
  const devolverAbas = () => { if ($('.tabs')) $('.tabs').scrollLeft = abas; };
  if (tela !== telaAnterior) { telaAnterior = tela; return devolverAbas; }
  const buscarFoco = lembrar(document.activeElement);
  const rolagem = [...document.querySelectorAll('.tw,.days')].map((e) => e.scrollLeft);
  const digitado = new Map([...document.querySelectorAll(CAMPOS)].filter((e) => e.form.dataset.form !== S.enviado && foiAlterado(e)).map((e) => [chaveDe(e), e.type === 'checkbox' ? e.checked : e.value]));
  return () => {
    devolverAbas();
    document.querySelectorAll('.tw,.days').forEach((e, i) => { e.scrollLeft = rolagem[i] ?? 0; });
    document.querySelectorAll(CAMPOS).forEach((e) => { if (digitado.has(chaveDe(e))) e[e.type === 'checkbox' ? 'checked' : 'value'] = digitado.get(chaveDe(e)); });
    buscarFoco()?.focus({ preventScroll: true });
  };
}

function render() {
  const devolver = guardarTela();
  try {
    ReservaService.liberarHorariosExpirados();
    const u = AutenticacaoService.consultarUsuarioLogado();
    $('#app').innerHTML = `${cabecalho(u)}<main class="wrap">${(V[S.view] ?? V.busca)(u)}</main>${barraDemonstracao()}`;
  } catch (erro) {
    console.error(erro);
    $('#app').innerHTML = `<main class="wrap"><div class="card"><h2>Algo deu errado</h2><p class="muted">${esc(erro.message)}</p></div></main>${barraDemonstracao()}`;
  }
  devolver();
  clearInterval(contagem);
  if ($('[data-countdown]')) {
    atualizarContagem();
    contagem = setInterval(atualizarContagem, 1000);
  }
  const envio = $('#up');
  if (envio) envio.onchange = () => executar(() => enviarFoto(envio.files[0]));
}

/* Executa uma ação; regra de negócio violada vira aviso na tela. */
async function executar(acao) {
  $('#toast').hidden = true;
  try {
    Repositorio.sincronizar();
    await acao();
  } catch (erro) {
    if (erro instanceof ErroDeNegocio) { avisar(erro.message); return; }
    console.error(erro);
    render();
    avisar('Não deu certo: os dados podem ter mudado em outra aba. Confira e tente de novo.');
  }
}

document.addEventListener('click', (e) => {
  const alvo = e.target.closest('[data-act]');
  if (!alvo || alvo.tagName === 'SELECT' || alvo.type === 'radio') return;
  if (e.detail > 1 && !['clock', 'foto', 'dia2', 'sortear'].includes(alvo.dataset.act)) return; // segundo clique de um clique duplo
  executar(() => A[alvo.dataset.act](alvo.dataset, e));
});
document.addEventListener('change', (e) => {
  const alvo = e.target;
  if ((alvo.type === 'radio' || alvo.tagName === 'SELECT') && alvo.dataset.act) executar(() => A[alvo.dataset.act](alvo.dataset, e));
});
/* Outra aba gravou: atualiza esta, sem apagar o que a pessoa está digitando. */
window.addEventListener('storage', () => {
  if (Repositorio.sincronizar() && !document.activeElement?.closest('form')) render();
});
document.addEventListener('submit', (e) => {
  const form = e.target.closest('form[data-form]');
  if (!form) return;
  e.preventDefault();
  S.enviado = form.dataset.form;
  executar(() => F[form.dataset.form](new FormData(form), form, e)).finally(() => { S.enviado = ''; });
});

/* Link de convite: .../#CODIGO abre direto a partida (US15). */
function abrirPeloLink() {
  const codigo = location.hash.slice(1);
  if (!/^[A-Za-z0-9]{4,8}$/.test(codigo)) return;
  try { history.replaceState(null, '', location.href.split('#')[0]); } catch { /* alguns navegadores não deixam em file:// */ }
  go('convite', { codigo });
}
window.addEventListener('hashchange', abrirPeloLink);

if (!Repositorio.carregar()) {
  carregarExemplo();
  Repositorio.salvar();
}
/* Recarregar a página mantém a tela aberta. */
Object.assign(S, history.state?.view ? history.state : { view: telaInicialDe(AutenticacaoService.consultarUsuarioLogado()), p: {} });
render();
abrirPeloLink();

/* Usado pelos testes automatizados e pelo vídeo de demonstração. */
window.QJ = { get db() { return Repositorio.dados; }, get sessao() { return Repositorio.sessao; }, go, A, F, S, agora };
