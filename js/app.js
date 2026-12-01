'use strict';
/* Início da aplicação: estado da interface, desenho da tela e eventos. */

const S = { view: 'busca', p: {}, volta: null, filtro: null, confirmarReset: false };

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
  try { history.pushState({ view, p }, ''); } catch { /* sem histórico */ }
  render();
  window.scrollTo(0, 0);
}
/* Botão Voltar do navegador. */
window.addEventListener('popstate', (e) => {
  if (location.hash) return;
  Object.assign(S, e.state ?? { view: telaInicialDe(AutenticacaoService.consultarUsuarioLogado()), p: {} });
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
  const resta = Math.max(0, Math.floor((Number(el.dataset.countdown) - agora()) / 1000));
  el.textContent = `${dois(Math.floor(resta / 60))}:${dois(resta % 60)}`;
  if (!resta) render();
}

function render() {
  try {
    ReservaService.liberarHorariosExpirados();
    const u = AutenticacaoService.consultarUsuarioLogado();
    $('#app').innerHTML = `${cabecalho(u)}<main class="wrap">${(V[S.view] ?? V.busca)(u)}</main>${barraDemonstracao()}`;
  } catch (erro) {
    console.error(erro);
    $('#app').innerHTML = `<main class="wrap"><div class="card"><h2>Algo deu errado</h2><p class="muted">${esc(erro.message)}</p></div></main>${barraDemonstracao()}`;
  }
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
  try {
    Repositorio.sincronizar();
    await acao();
  } catch (erro) {
    if (!(erro instanceof ErroDeNegocio)) console.error(erro);
    avisar(erro instanceof ErroDeNegocio ? erro.message : `Erro: ${erro.message}`);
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
  executar(() => F[form.dataset.form](new FormData(form), form, e));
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
S.view = telaInicialDe(AutenticacaoService.consultarUsuarioLogado());
render();
abrirPeloLink();

/* Usado pelos testes automatizados e pelo vídeo de demonstração. */
window.QJ = { get db() { return Repositorio.dados; }, get sessao() { return Repositorio.sessao; }, go, A, F, S, agora };
