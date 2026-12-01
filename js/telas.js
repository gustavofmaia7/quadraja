'use strict';
/* Visão: cada V.<tela> recebe o usuário logado (ou null) e devolve o HTML da tela. */
const V = {};

const ROTULO = {
  quadra: { RASCUNHO: ['Rascunho', ''], EM_VALIDACAO: ['Em validação', 'warn'], PUBLICADA: ['Publicada', 'good'], RECUSADA: ['Recusada', 'bad'], INATIVA: ['Inativa', ''] },
  reserva: { PRE_RESERVADA: ['Aguardando pagamento', 'warn'], CONFIRMADA: ['Confirmada', 'good'], CANCELADA: ['Cancelada', 'bad'], REALIZADA: ['Realizada', ''], NAO_COMPARECEU: ['Não compareceu', 'bad'], EXPIRADA: ['Expirada', ''] },
  convite: { PENDENTE: ['Pendente', 'warn'], ACEITO: ['Confirmado', 'good'], RECUSADO: ['Recusou', 'bad'], ESPERA: ['Lista de espera', ''] },
  pagamento: { PENDENTE: ['Pendente', 'warn'], APROVADO: ['Aprovado', 'good'], RECUSADO: ['Recusado', 'bad'], CANCELADO: ['Cancelado', ''] },
  validacao: { APROVADA: ['Aprovada', 'good'], RECUSADA: ['Recusada', 'bad'] },
  horario: { LIVRE: ['Livre', ''], RESERVADO: ['Reservado', ''], BLOQUEADO: ['Bloqueado', ''], ENCERRADO: ['Encerrado', ''] },
};
const selo = (tipo, status) => `<span class="chip ${ROTULO[tipo][status][1]}">${ROTULO[tipo][status][0]}</span>`;
const param = (p) => `data-p='${JSON.stringify(p)}'`;
const opcao = (valor, rotulo, escolhido) => `<option value="${esc(valor)}" ${String(valor) === String(escolhido) ? 'selected' : ''}>${esc(rotulo)}</option>`;
const campo = (id, rotulo, controle) => `<div class="field"><label for="${id}">${rotulo}</label>${controle}</div>`;
const entrada = (id, nome, valor = '', extra = '') => `<input id="${id}" name="${nome}" value="${esc(valor)}" ${extra}>`;

/* Fotos de exemplo são desenhadas em SVG, sem arquivos externos. */
function imagem(foto) {
  const url = foto?.url ?? 'svg:0';
  if (!url.startsWith('svg:')) return url;
  const n = Number(url.slice(4)) || 0;
  const verde = ['#2f8f5a', '#3b9b63', '#25804f', '#4aa66e'][n % 4];
  const gol = n % 2 ? "<rect x='40' y='150' width='60' height='100'/><rect x='540' y='150' width='60' height='100'/>" : "<rect x='40' y='130' width='80' height='140'/><rect x='520' y='130' width='80' height='140'/>";
  const faixas = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x='${i * 80}' width='40' height='360' fill='#000' opacity='.07'/>`).join('');
  return `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'><rect width='640' height='360' fill='${verde}'/>${faixas}<g fill='none' stroke='#fff' stroke-width='4' opacity='.85'><rect x='40' y='30' width='560' height='300'/><line x1='320' y1='30' x2='320' y2='330'/><circle cx='320' cy='180' r='${44 + (n % 3) * 6}'/>${gol}</g></svg>`)}`;
}

const telaNegada = () => '<div class="card"><h2>Acesso restrito</h2><p class="muted">Você não tem permissão para ver esta página. Entre com o perfil adequado.</p><div><button class="btn primary" data-act="go" data-view="auth">Entrar</button></div></div>';
/* "Seu Antônio" e "Dona Lúcia" aparecem inteiros no topo. */
const nomeCurto = (u) => u.nome.split(' ').slice(0, /^(Seu|Dona)\s/.test(u.nome) ? 2 : 1).join(' ');
const telaInicialDe = (u) => (u instanceof Proprietario ? 'painel' : u instanceof Administrador ? 'admin' : 'busca');

/* ----- moldura ----- */
function cabecalho(u) {
  let itens = [['busca', 'Buscar quadras'], ...(u ? [['minhas', 'Minhas reservas']] : []), ['codigo', 'Tenho um convite']];
  if (u instanceof Proprietario) itens = [['painel', 'Painel do proprietário']];
  if (u instanceof Administrador) itens = [['admin', 'Validação de quadras']];
  const novos = u ? NotificacaoService.listar(u).filter((n) => !n.lida).length : 0;
  return `<div class="top"><div class="top-in">
    <button class="logo" data-act="go" data-view="${telaInicialDe(u)}">Quadra<b>Já</b></button>
    <nav class="nav" aria-label="Principal">${itens.map(([v, t]) => `<button class="${S.view === v ? 'on' : ''}" data-act="go" data-view="${v}">${t}</button>`).join('')}</nav>
    <div class="navr">${u
    ? `<button class="bell" data-act="go" data-view="avisos">Avisos${novos ? `<span class="dot">${novos}</span>` : ''}</button><button data-act="go" data-view="perfil">${esc(nomeCurto(u))}</button><button data-act="sair">Sair</button>`
    : '<button data-act="go" data-view="auth">Entrar / Cadastrar</button>'}</div>
  </div></div>`;
}

function barraDemonstracao() {
  const d = new Date(agora());
  return `<div class="demo"><div class="demo-in"><b>Modo demonstração</b><span class="num">Relógio: ${dataBR(dataISO(d))} ${dois(d.getHours())}:${dois(d.getMinutes())}</span>
    <button class="btn" data-act="clock" data-h="1">+1 hora</button><button class="btn" data-act="clock" data-h="24">+1 dia</button><button class="btn" data-act="clock" data-h="0">Voltar ao real</button>
    <button class="btn" data-act="alternarGateway">Gateway: ${Repositorio.dados.gatewayForaDoAr ? 'fora do ar' : 'no ar'}</button>
    <button class="btn" data-act="go" data-view="emails">E-mails simulados (${Repositorio.dados.emails.length})</button>
    <button class="btn" data-act="reset">${S.confirmarReset ? 'Apagar tudo e restaurar?' : 'Restaurar dados'}</button>
    <span class="muted">Dados fictícios. Senha das contas de teste: demo123</span></div></div>`;
}

/* ----- busca e detalhes ----- */
function cartaoQuadra(q, filtro) {
  const e = q.estabelecimento;
  const livres = BuscaService.listarHorarios(q, filtro);
  const media = q.calcularMediaAvaliacoes();
  return `<article class="card qcard"><img alt="Foto da quadra" src="${imagem(q.fotos[0])}"><div class="b">
    <div class="row sp"><h3>${comSelo(q.nome)}</h3><span class="price num"><span class="muted small">a partir de </span>${reais(Math.min(...livres.map((h) => h.valor)))}</span></div>
    <div class="muted small">${comSelo(e.nome)} · ${esc(e.bairro)}, ${esc(e.cidade)} · ${esc(q.tipoPiso)} · ${media ? `★ ${notaBR(media)} (${q.avaliacoes.length})` : 'sem avaliações'}</div>
    <div class="slots">${livres.slice(0, 6).map((h) => `<button class="slot" data-act="abrirQuadra" data-q="${q.id}" data-data="${h.data}"><b>${h.horaInicio}</b><span>${reais(h.valor)}</span></button>`).join('')}${livres.length > 6 ? `<span class="muted small" style="align-self:center">+${livres.length - 6} horários</span>` : ''}</div>
    <div><button class="btn primary sm" data-act="abrirQuadra" data-q="${q.id}" data-data="${filtro.data}">Ver detalhes e reservar</button></div></div></article>`;
}

// [US09 UC10 RN1]
V.busca = () => {
  if (!S.filtro) {
    S.filtro = new FiltroBusca();
    const livresHoje = soma(BuscaService.buscar(S.filtro).map((q) => BuscaService.listarHorarios(q, S.filtro).length));
    if (livresHoje < 3) S.filtro.data = somarDias(hoje(), 1);
  }
  if (S.filtro.data < hoje()) S.filtro.data = hoje();
  const f = S.filtro;
  const achadas = BuscaService.buscar(f);
  let proxima = '';
  for (let i = 1; !achadas.length && i <= 14 && !proxima; i++) {
    const data = somarDias(f.data, i);
    if (BuscaService.buscar(new FiltroBusca({ ...f, data })).length) proxima = data;
  }
  const vazio = `<div class="card empty"><b>Nenhuma quadra com horário livre para esses filtros.</b><div>Tente ampliar os filtros ou trocar a data.</div>${proxima ? `<div style="margin-top:10px"><button class="btn primary" data-act="dia" data-data="${proxima}">Ver ${dataBR(proxima)}</button></div>` : ''}</div>`;
  return `<section class="hero"><h1>Ache e reserve sua quadra de society</h1><p class="muted">Pague online, convide os amigos e sorteie times equilibrados, tudo em um só lugar.</p></section>
  <form class="card" data-form="filtro"><div class="fields">
    ${campo('f-local', 'Onde', entrada('f-local', 'local', f.local, 'placeholder="Cidade, bairro ou nome"'))}
    ${campo('f-data', 'Data', entrada('f-data', 'data', f.data, `type="date" min="${hoje()}"`))}
    ${campo('f-hora', 'A partir de', `<select id="f-hora" name="hora">${opcao('', 'Qualquer horário', f.horaMinima)}${[17, 18, 19, 20, 21, 22].map((h) => opcao(`${h}:00`, `${h}:00`, f.horaMinima)).join('')}</select>`)}
    ${campo('f-preco', 'Preço máximo (R$)', entrada('f-preco', 'precoMax', f.precoMaximo, 'type="number" min="0" placeholder="Sem limite"'))}
    ${campo('f-nota', 'Nota mínima', `<select id="f-nota" name="notaMin">${opcao('', 'Qualquer', f.notaMinima)}${[3, 4, 4.5].map((n) => opcao(n, notaBR(n), f.notaMinima)).join('')}</select>`)}
    ${campo('f-ord', 'Ordenar por', `<select id="f-ord" name="ordem">${opcao('preco', 'Menor preço', f.ordem)}${opcao('nota', 'Melhor avaliação', f.ordem)}</select>`)}</div>
    <div class="field"><span class="lbl">Comodidades</span><div class="checks">${Comodidade.listar().map((c) => `<label><input type="checkbox" name="comod" value="${c.id}" ${f.comodidadesIds.includes(c.id) ? 'checked' : ''}>${esc(c.nome)}</label>`).join('')}</div></div>
    <div><button class="btn primary">Buscar quadras</button></div></form>
  <div class="list" aria-live="polite">${achadas.length ? `<div class="muted small">${achadas.length} quadra(s) com horário livre em ${dataBR(f.data)}</div>${achadas.map((q) => cartaoQuadra(q, f)).join('')}` : vazio}</div>`;
};

/* Próximos 14 dias, mais a data escolhida se ela estiver fora desse período. */
function diasDaAgenda(data) {
  const dias = Array.from({ length: 14 }, (_, i) => somarDias(hoje(), i));
  return dias.includes(data) || data < hoje() ? dias : [...dias, data];
}

// [US10 US11 UC11]
V.quadra = (u) => {
  const q = Repositorio.consultar('quadras', S.p.id);
  const podeVer = q && (q.status === StatusQuadra.PUBLICADA || u instanceof Administrador || AutenticacaoService.verificarPermissao(u, q));
  if (!podeVer) return '<div class="card empty"><b>Esta quadra não está mais disponível.</b><div style="margin-top:10px"><button class="btn primary" data-act="go" data-view="busca">Buscar outras quadras</button></div></div>';
  const e = q.estabelecimento;
  const data = S.p.data || hoje();
  const { fotos } = q;
  const aberta = fotos[S.p.foto || 0] || fotos[0];
  const media = q.calcularMediaAvaliacoes();
  const horarios = q.gerarHorarios(data);
  const proxima = horarios.some((h) => h.estaLivre()) ? '' : q.buscarProximaDataLivre(data);
  const mapa = e.latitude === null ? '' : ` · <a href="https://www.google.com/maps/search/?api=1&query=${e.latitude},${e.longitude}" target="_blank" rel="noopener">Ver no mapa</a>`;
  const deJogador = !u || u instanceof Jogador;
  return `<div><button class="btn sm" data-act="go" data-view="${telaInicialDe(u)}">${deJogador ? '← Voltar à busca' : '← Voltar ao painel'}</button></div>
  <div class="grid2" style="align-items:start"><div class="gal"><img class="big" alt="Foto da quadra" src="${imagem(aberta)}"><div class="thumbs">${fotos.map((f, i) => `<button class="thumb" data-act="foto" data-i="${i}" aria-label="Ver foto ${i + 1}"><img class="${f === aberta ? 'on' : ''}" alt="" src="${imagem(f)}"></button>`).join('')}</div></div>
  <div class="card"><h1 style="font-size:34px">${comSelo(q.nome)}</h1><div class="muted">${comSelo(e.nome)}<br>${esc(e.logradouro)}, ${esc(e.numero)} · ${esc(e.bairro)} · ${esc(e.cidade)}-${esc(e.uf)}<br>${esc(e.telefone)}${mapa}</div>
    <div class="row"><span class="chip good">${media ? `★ ${notaBR(media)} · ${q.avaliacoes.length} ${q.avaliacoes.length === 1 ? 'avaliação' : 'avaliações'}` : 'Sem avaliações ainda'}</span><span class="chip">${esc(q.tipoPiso)}</span><span class="chip">${esc(q.dimensoes)}</span><span class="chip">até ${q.capacidade} jogadores</span></div>
    <div>${esc(q.descricao)}</div><div class="checks">${q.comodidades.map((c) => `<span class="chip">${esc(c.nome)}</span>`).join('')}</div>
    <div class="notice small"><b>Cancelamento:</b> com ${q.prazoCancelamentoHoras} h ou mais de antecedência, reembolso de 100%. Depois disso, reembolso de 50%.<br><b>Regras:</b> ${esc(q.regras)}</div></div></div>
  <div class="card"><h2>Horários de ${dataBR(data)}</h2><div class="days">${diasDaAgenda(data).map((d) => `<button class="${d === data ? 'on' : ''}" data-act="dia2" data-data="${d}"><small>${DIAS[diaDaSemana(d)]}</small><b>${dataBR(d).slice(0, 5)}</b></button>`).join('')}</div>
    ${horarios.length ? `<div class="slots">${horarios.map((h) => (h.estaLivre() ? `<button class="slot" data-act="reservar" data-q="${q.id}" data-data="${data}" data-ini="${h.horaInicio}"><b>${h.horaInicio}</b><span>${reais(h.valor)}</span></button>` : `<div class="slot off" title="${ROTULO.horario[h.situacao][0]}"><b>${h.horaInicio}</b><span>${ROTULO.horario[h.situacao][0]}</span></div>`)).join('')}</div>` : '<div class="empty">Sem horários nesta data.</div>'}
    ${proxima ? `<div class="row"><span class="muted">Próxima data com horário livre:</span><button class="btn sm primary" data-act="dia2" data-data="${proxima}">${dataBR(proxima)}</button></div>` : ''}
    <div class="muted small">Ao escolher um horário, ele fica reservado para você por ${Reserva.MINUTOS_RETENCAO} minutos enquanto você paga.</div></div>
  <div class="card"><h2>Avaliações</h2>${q.avaliacoes.map((a) => `<div class="item"><div class="row sp"><b>${'★'.repeat(a.nota)}${'☆'.repeat(5 - a.nota)}</b><span class="muted small">${esc(a.jogador.nome)}</span></div><div>${esc(a.comentario)}</div></div>`).join('') || '<div class="muted">Ainda não há avaliações para esta quadra.</div>'}</div>`;
};

/* ----- conta ----- */
const TEXTO_TERMOS = 'O QuadraJá liga jogadores e proprietários de quadras. Quem reserva aceita as regras da quadra e a regra de cancelamento mostrada antes do pagamento. Quem cadastra quadras responde pelas informações, pelos preços e pela agenda que publica.';
const TEXTO_POLITICA = 'O QuadraJá coleta nome, e-mail, telefone e dados de uso apenas para operar reservas, pagamentos e partidas. Nenhum dado de cartão é gravado. Você pode corrigir seus dados no perfil e excluir a conta a qualquer momento. Este é um projeto acadêmico: use somente dados fictícios. Tudo fica gravado apenas no seu navegador.';

// [US01 US02 UC01 UC02 UC03]
V.auth = () => {
  const aba = S.p.tab || 'login';
  const contas = [['rafael', 'Rafael · jogador e organizador'], ['camila', 'Camila · convidada'], ['antonio', 'Seu Antônio · proprietário'], ['lucia', 'Dona Lúcia · proprietária'], ['marina', 'Marina · administradora']];
  const aceite = `<label class="checks"><span style="display:flex;gap:6px;align-items:flex-start"><input type="checkbox" name="aceite" required> <span class="small">Li e aceito os termos de uso e a política de privacidade (LGPD).</span></span></label><details class="small"><summary>Ler os termos de uso e a política de privacidade</summary><p>${TEXTO_TERMOS}</p><p>${TEXTO_POLITICA}</p></details>`;
  const dadosPessoais = (p) => `<div class="fields">${campo(`${p}-n`, 'Nome', entrada(`${p}-n`, 'nome', '', 'required'))}${campo(`${p}-e`, 'E-mail', entrada(`${p}-e`, 'email', '', 'type="email" required'))}${campo(`${p}-t`, 'Telefone', entrada(`${p}-t`, 'telefone', '', 'required placeholder="(34) 99999-0000"'))}${campo(`${p}-s`, 'Senha (mín. 6)', entrada(`${p}-s`, 'senha', '', 'type="password" minlength="6" required autocomplete="new-password"'))}</div>`;
  const titulo = { login: 'Entrar', rec: 'Recuperar senha', jog: 'Criar conta de jogador', prop: 'Cadastrar quadras (proprietário)' }[aba];
  const corpo = {
    login: () => `<form class="list" data-form="login">${campo('l-e', 'E-mail', entrada('l-e', 'email', '', 'type="email" required autocomplete="username"'))}${campo('l-s', 'Senha', entrada('l-s', 'senha', '', 'type="password" required autocomplete="current-password"'))}<div class="row"><button class="btn primary">Entrar</button><button type="button" class="btn" data-act="aba" data-t="rec">Esqueci a senha</button></div></form>
      <div class="card flat"><b>Contas de teste (senha demo123)</b><div class="row">${contas.map(([c, r]) => `<button class="btn sm" data-act="entrarDemo" data-e="${c}@quadraja.demo">${r}</button>`).join('')}</div></div>`,
    rec: () => `<form class="list" data-form="recuperar">${campo('r-e', 'E-mail da conta', entrada('r-e', 'email', S.p.email ?? '', 'type="email" required'))}<div><button class="btn primary">Enviar link de redefinição</button></div></form>`,
    jog: () => `<form class="list" data-form="regJog">${dadosPessoais('j')}${aceite}<div><button class="btn primary">Criar conta</button></div></form>`,
    prop: () => `<form class="list" data-form="regProp"><b>Seus dados</b>${dadosPessoais('p')}<b>Seu estabelecimento</b><div class="fields">${campo('p-en', 'Nome do estabelecimento', entrada('p-en', 'enome', '', 'required'))}${campo('p-d', 'CNPJ ou CPF', entrada('p-d', 'doc', '', 'required placeholder="Somente números"'))}${campo('p-et', 'Telefone de contato', entrada('p-et', 'etel', '', 'required'))}</div>
      <div class="fields">${[['l', 'Logradouro', 'logradouro'], ['nu', 'Número', 'numero'], ['b', 'Bairro', 'bairro'], ['c', 'Cidade', 'cidade'], ['u', 'UF', 'uf'], ['ce', 'CEP', 'cep']].map(([i, r, n]) => campo(`p-${i}`, r, entrada(`p-${i}`, n, '', `required ${n === 'uf' ? 'maxlength="2"' : ''}`))).join('')}</div>${aceite}<div><button class="btn primary">Criar conta e estabelecimento</button></div></form>`,
  }[aba]();
  const abaBotao = (t, r) => `<button class="${aba === t ? 'on' : ''}" data-act="aba" data-t="${t}">${r}</button>`;
  return `<div class="card" style="max-width:720px;margin:auto;width:100%"><h2>${titulo}</h2><div class="tabs">${abaBotao('login', 'Entrar')}${abaBotao('jog', 'Sou jogador')}${abaBotao('prop', 'Sou proprietário')}</div>${corpo}</div>`;
};

// [US01 UC01]
V.redefinir = () => `<div class="card" style="max-width:520px;margin:auto;width:100%"><h2>Criar nova senha</h2>${Repositorio.listar('usuarios', (u) => S.p.token && u.tokenRedefinicao === S.p.token).length
  ? `<form class="list" data-form="novaSenha">${campo('ns', 'Nova senha (mín. 6)', entrada('ns', 'senha', '', 'type="password" minlength="6" required autocomplete="new-password"'))}<div><button class="btn primary">Salvar nova senha</button></div></form>`
  : '<p class="muted">Este link já foi usado ou não vale mais. Peça um novo em "Esqueci a senha".</p>'}</div>`;

// [US01 US15 UC01 UC02 UC16]
V.emails = () => `<h1>E-mails simulados</h1><div class="notice">O MVP não tem servidor de e-mail. As mensagens que seriam enviadas aparecem aqui para a demonstração.</div>
  <div class="card">${Repositorio.listar('emails').sort((a, b) => b.data - a.data).map((m) => `<div class="item"><div class="row sp"><b>${esc(m.assunto)}</b><span class="muted small">${dataHoraBR(m.data)}</span></div><div class="muted small">Para: ${esc(m.destinatario)}</div><div>${esc(m.texto)}</div>${m.link ? `<div><button class="btn sm primary" data-act="linkDoEmail" data-m="${m.id}">${esc(m.link.rotulo)}</button></div>` : ''}</div>`).join('') || '<div class="empty">Nenhum e-mail enviado ainda.</div>'}</div>`;

/* ----- pagamento ----- */
function codigoVisual(semente) {
  const h = resumirSenha(semente || 'x');
  let k = 0;
  let s = '';
  const marcador = (x, y) => (x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16);
  for (let y = 0; y < 25; y++) {
    for (let x = 0; x < 25; x++) {
      let pinta;
      if (marcador(x, y)) {
        const ex = x < 8 ? x : x - 17;
        const ey = y < 8 ? y : y - 17;
        pinta = (ex === 0 || ex === 6 || ey === 0 || ey === 6 || (ex >= 2 && ex <= 4 && ey >= 2 && ey <= 4)) && ex <= 6 && ey <= 6;
      } else {
        k = (k + 1) % h.length;
        pinta = (h.charCodeAt(k) + x * 7 + y * 13) % 3 === 0;
      }
      if (pinta) s += `<rect x="${x}" y="${y}" width="1" height="1" fill="#000"/>`;
    }
  }
  return `<svg class="qr" viewBox="0 0 25 25" shape-rendering="crispEdges" role="img" aria-label="QR Code de demonstração">${s}</svg>`;
}
function comprovante(r) {
  const p = r.pagamentoAprovado;
  return p ? `<div class="item small"><b>Comprovante</b>Pagamento ${p.metodo === MetodoPagamento.PIX ? 'via Pix' : `no cartão final ${esc(p.finalCartao)}`} de ${reais(p.valor)} aprovado em ${dataHoraBR(p.pagoEm)} · transação ${esc(p.idTransacaoGateway)}</div>` : '';
}

// [US11 US12 UC12 UC13 RN3]
V.pagamento = (u) => {
  const r = Repositorio.consultar('reservas', S.p.id);
  if (!AutenticacaoService.verificarPermissao(u, r)) return telaNegada();
  const q = r.quadra;
  if (r.status === StatusReserva.EXPIRADA) return `<div class="card"><h2>Pré-reserva expirada</h2><p>O tempo de ${Reserva.MINUTOS_RETENCAO} minutos acabou e o horário foi liberado.</p><div><button class="btn primary" data-act="abrirQuadra" data-q="${q.id}" data-data="${r.data}">Escolher outro horário</button></div></div>`;
  const paga = { CONFIRMADA: 'Reserva confirmada', REALIZADA: 'Reserva realizada', NAO_COMPARECEU: 'Reserva marcada como ausência' }[r.status];
  if (paga) return `<div class="card"><h2>${paga}</h2><div>${comSelo(q.nome)} · ${dataBR(r.data)} das ${r.horaInicio} às ${r.horaFim}</div>${comprovante(r)}<div class="row">${r.status === StatusReserva.CONFIRMADA ? `<button class="btn primary" data-act="criarPartida" data-r="${r.id}">${r.partida ? 'Abrir a partida' : 'Criar partida e convidar amigos'}</button>` : ''}<button class="btn" data-act="go" data-view="minhas">Minhas reservas</button></div></div>`;
  if (r.status !== StatusReserva.PRE_RESERVADA) return '<div class="card"><h2>Reserva cancelada</h2><div><button class="btn primary" data-act="go" data-view="busca">Buscar quadras</button></div></div>';
  const pix = r.pagamentos.find((p) => p.status === StatusPagamento.PENDENTE && p.codigoPix);
  const metodo = S.p.metodo || MetodoPagamento.PIX;
  const radio = (valor, texto) => `<label><input type="radio" name="metodo" value="${valor}" ${metodo === valor ? 'checked' : ''} data-act="metodo"> ${texto}</label>`;
  const cartao = `<div class="fields">${campo('c-n', 'Número do cartão', entrada('c-n', 'numero', '', 'inputmode="numeric" autocomplete="off" placeholder="4111 1111 1111 1111"'))}${campo('c-v', 'Validade', entrada('c-v', 'validade', '', 'placeholder="MM/AA" autocomplete="off"'))}${campo('c-c', 'CVV', entrada('c-c', 'cvv', '', 'inputmode="numeric" autocomplete="off" placeholder="123"'))}</div><div class="muted small">Ambiente de testes. Use 4111 1111 1111 1111 (aprovado) ou 4000 0000 0000 0002 (recusado). Nenhum dado de cartão é gravado pela plataforma.</div>`;
  const formulario = `<form class="list" data-form="pagar"><div class="checks">${radio(MetodoPagamento.PIX, 'Pix')}${radio(MetodoPagamento.CARTAO, 'Cartão de crédito')}</div>${metodo === MetodoPagamento.CARTAO ? cartao : '<div class="muted small">Você receberá um QR Code e o código Pix copia e cola. A reserva é confirmada quando o gateway avisa o pagamento.</div>'}
    <div class="row"><button class="btn primary" id="btnpag">${metodo === MetodoPagamento.PIX ? 'Gerar Pix' : `Pagar ${reais(r.valorTotal)}`}</button><button type="button" class="btn danger" data-act="desistir" data-r="${r.id}">Desistir da reserva</button></div></form>`;
  const cobrancaPix = pix && `<div class="list"><b>Pague com Pix</b><div class="row">${codigoVisual(pix.idTransacaoGateway)}<div class="list" style="flex:1;min-width:220px"><div class="muted small">Pix copia e cola (código de demonstração)</div><div class="code small">${esc(pix.codigoPix)}</div><button class="btn primary" data-act="webhookPix" data-pg="${pix.id}">Simular confirmação do Pix (webhook do gateway)</button><button class="btn" data-act="trocarMetodo">Escolher outra forma de pagamento</button><button class="btn danger" data-act="desistir" data-r="${r.id}">Desistir da reserva</button></div></div></div>`;
  return `<div class="card" style="max-width:720px;margin:auto;width:100%"><h2>Pagamento da reserva</h2>
    <div class="item"><b>${comSelo(q.nome)}</b><div class="muted">${dataBR(r.data)} · ${r.horaInicio} às ${r.horaFim} · cancelamento gratuito até ${r.prazoCancelamentoHoras} h antes</div><div class="row sp"><span>Valor</span><span class="price num">${reais(r.valorTotal)}</span></div></div>
    <div class="notice warn">Horário reservado para você por mais <b class="num" data-countdown="${r.expiraEm}">--:--</b>. Depois disso ele volta a ficar livre.</div>
    ${S.p.falha ? `<div class="notice bad">${esc(S.p.falha)} Você pode tentar de novo ou usar outra forma de pagamento.</div>` : ''}${cobrancaPix || formulario}</div>`;
};

/* ----- área do jogador ----- */
function itemReserva(r) {
  const q = r.quadra;
  const { partida, avaliacao } = r;
  const reembolsos = r.pagamentos.flatMap((p) => p.reembolsos);
  const abrir = (texto, classe = '') => `<button class="btn sm ${classe}" data-act="go" data-view="partida" ${param({ id: partida.id })}>${texto}</button>`;
  let acoes = '';
  if (r.status === StatusReserva.PRE_RESERVADA) acoes = `<button class="btn primary sm" data-act="go" data-view="pagamento" ${param({ id: r.id })}>Pagar agora</button>`;
  if (r.status === StatusReserva.CONFIRMADA) {
    if (partida) acoes = abrir('Abrir partida', 'primary');
    else if (r.inicio > agora()) acoes = `<button class="btn sm primary" data-act="criarPartida" data-r="${r.id}">Criar partida</button>`;
    if (r.inicio > agora()) acoes += `<button class="btn sm danger" data-act="cancelando" data-r="${r.id}">Cancelar reserva</button>`;
  }
  if (r.status === StatusReserva.REALIZADA) acoes = `<button class="btn sm" data-act="avaliando" data-r="${r.id}">${avaliacao ? 'Editar avaliação' : 'Avaliar quadra'}</button>${partida ? abrir('Ver partida') : ''}`;
  if (r.status === StatusReserva.CANCELADA && partida) acoes = abrir('Ver partida');
  let painel = '';
  if (S.p.cancelando === r.id) painel = `<div class="notice warn">${r.estaNoPrazoGratuito() ? 'Dentro do prazo gratuito: reembolso de 100%' : `Fora do prazo gratuito de ${r.prazoCancelamentoHoras} h: reembolso de 50%`} (${reais(r.calcularReembolso(false))}).<div class="row" style="margin-top:8px"><button class="btn danger sm" data-act="confirmarCancel" data-r="${r.id}" data-v="${r.calcularReembolso(false)}">Confirmar cancelamento</button><button class="btn sm" data-act="cancelando" data-r="">Manter reserva</button></div></div>`;
  if (S.p.avaliando === r.id) painel = `<form class="item" data-form="avaliar" data-r="${r.id}"><div class="fields">${campo('av-n', 'Nota', `<select id="av-n" name="nota">${[5, 4, 3, 2, 1].map((n) => opcao(n, n, avaliacao?.nota)).join('')}</select>`)}<div class="field" style="grid-column:1/-1"><label for="av-c">Comentário</label><textarea id="av-c" name="comentario">${esc(avaliacao?.comentario ?? '')}</textarea></div></div><div class="row"><button class="btn primary sm">Salvar avaliação</button><button type="button" class="btn sm" data-act="avaliando" data-r="">Fechar</button></div></form>`;
  const devolvido = reembolsos.length ? ` · reembolso ${reais(soma(reembolsos.map((x) => x.valor)))}${reembolsos.some((x) => x.status === StatusReembolso.PENDENTE) ? ' (em análise)' : ''}` : '';
  return `<div class="item"><div class="row sp"><b>${comSelo(q.nome)}</b>${selo('reserva', r.status)}</div><div class="muted small">${dataBR(r.data)} · ${r.horaInicio} às ${r.horaFim} · ${reais(r.valorTotal)}${devolvido}${avaliacao ? ` · sua nota: ${avaliacao.nota}★` : ''}</div>${r.pagamentoAprovado ? `<details class="small"><summary>Comprovante</summary>${comprovante(r)}</details>` : ''}<div class="row">${acoes}</div>${painel}</div>`;
}

// [US13 US18 US19 UC14 UC19 UC20]
V.minhas = (u) => {
  if (!AutenticacaoService.verificarPermissao(u, PerfilUsuario.JOGADOR)) return telaNegada();
  const reservas = u.consultarHistorico();
  const pendentes = u.consultarConvitesPendentes();
  const partidas = u.consultarPartidas();
  const linha = (c) => `${comSelo(c.partida.reserva.quadra.nome)} · ${dataBR(c.partida.reserva.data)} ${c.partida.reserva.horaInicio}`;
  return `<h1>Minhas reservas</h1>
  ${pendentes.length ? `<div class="card"><h2>Convites para você</h2>${pendentes.map((c) => `<div class="item"><div class="row sp"><b>${esc(c.partida.nome)}</b>${selo('convite', c.status)}</div><div class="muted small">${linha(c)} · organizador: ${esc(c.partida.organizador.nome)}</div><div><button class="btn primary sm" data-act="go" data-view="convite" ${param({ codigo: c.partida.codigoConvite })}>Responder convite</button></div></div>`).join('')}</div>` : ''}
  <div class="card"><h2>Histórico de reservas</h2>${reservas.length ? `<div class="list">${reservas.map(itemReserva).join('')}</div>` : '<div class="empty">Você ainda não tem reservas. <button class="btn primary sm" data-act="go" data-view="busca">Buscar quadras</button></div>'}</div>
  ${partidas.length ? `<div class="card"><h2>Partidas em que você joga</h2><div class="list">${partidas.map((c) => `<div class="item"><div class="row sp"><b>${esc(c.partida.nome)}</b>${c.partida.reserva.status === StatusReserva.CONFIRMADA ? selo('convite', c.status) : selo('reserva', c.partida.reserva.status)}</div><div class="muted small">${linha(c)}</div><div><button class="btn sm" data-act="go" data-view="partida" ${param({ id: c.partidaId })}>Abrir partida</button></div></div>`).join('')}</div></div>` : ''}`;
};

/* ----- partidas ----- */
// [US16 UC17]
V.codigo = () => '<div class="card" style="max-width:520px;margin:auto;width:100%"><h2>Tenho um convite</h2><p class="muted" style="margin:0">Digite o código que o organizador enviou (exemplo: AMIGOS7).</p><form class="row" data-form="codigo"><input id="cod" name="codigo" aria-label="Código da partida" placeholder="Código da partida" required style="flex:1;min-width:160px;text-transform:uppercase"><button class="btn primary">Continuar</button></form></div>';

// [US16 UC17]
V.convite = (u) => {
  const pa = Partida.buscarPorCodigo(S.p.codigo);
  if (!pa) return '<div class="card"><h2>Código não encontrado</h2><p>Confira o código com o organizador. Neste MVP, sem servidor, o convite só existe no navegador em que a partida foi criada.</p><div><button class="btn" data-act="go" data-view="codigo">Tentar outro código</button></div></div>';
  if (!pa.estaAberta()) return '<div class="card"><h2>Convite expirado</h2><p>Esta partida já aconteceu ou foi cancelada.</p></div>';
  const r = pa.reserva;
  const info = `<div class="item"><b>${esc(pa.nome)}</b><div class="muted">${comSelo(r.quadra.nome)} · ${dataBR(r.data)} das ${r.horaInicio} às ${r.horaFim}<br>Organizador: ${esc(pa.organizador.nome)} · ${pa.listarConfirmados().length}/${pa.calcularCapacidade()} confirmados</div>${pa.observacoes ? `<div>${esc(pa.observacoes)}</div>` : ''}</div>`;
  if (!u) return `<div class="card" style="max-width:640px;margin:auto;width:100%"><h2>Você foi convidado</h2>${info}<p class="muted" style="margin:0">Entre ou crie sua conta para responder.</p><div class="row"><button class="btn primary" data-act="irAuth" data-t="login">Entrar</button><button class="btn" data-act="irAuth" data-t="jog">Criar conta</button></div></div>`;
  if (!(u instanceof Jogador)) return `<div class="card"><h2>Convite para jogador</h2>${info}<p class="muted" style="margin:0">Entre com uma conta de jogador para responder.</p></div>`;
  const abrir = `<button class="btn primary" data-act="go" data-view="partida" ${param({ id: pa.id })}>Abrir partida</button>`;
  if (u.id === pa.organizadorId) return `<div class="card"><h2>Você é o organizador</h2>${info}<div>${abrir}</div></div>`;
  const c = pa.convites.find((x) => x.convidadoId === u.id);
  if (c && [StatusConvite.ACEITO, StatusConvite.ESPERA].includes(c.status)) return `<div class="card"><h2>Você já respondeu</h2>${info}<div class="row">${selo('convite', c.status)}${abrir}</div></div>`;
  const perfil = u.perfilEsportivo;
  return `<form class="card" style="max-width:640px;margin:auto;width:100%" data-form="responder" data-codigo="${pa.codigoConvite}"><h2>Você foi convidado</h2>${info}
    <div class="fields">${campo('rn', 'Seu nível (1 a 5)', `<select id="rn" name="nivel">${[1, 2, 3, 4, 5].map((n) => opcao(n, n, perfil.nivel)).join('')}</select>`)}${campo('rp', 'Posição preferida', `<select id="rp" name="posicao">${Object.values(Posicao).map((x) => opcao(x, x, perfil.posicaoPreferida)).join('')}</select>`)}</div>
    <div class="muted small">Nível 1 = iniciante, 5 = muito experiente. Ele ajuda a sortear times equilibrados.</div><div class="row"><button class="btn primary" name="acao" value="aceitar">Aceitar convite</button><button class="btn" name="acao" value="recusar">Recusar</button></div></form>`;
};

// [US14 UC15 RN7]
V.novaPartida = (u) => {
  const r = Repositorio.consultar('reservas', S.p.r);
  const maior = r ? Math.floor(r.quadra.capacidade / 2) : 0;
  const tamanhos = maior >= 5 ? [5, 6, 7].filter((n) => n <= maior) : [maior].filter(Boolean); // quadra pequena: o maior time que cabe
  if (!AutenticacaoService.verificarPermissao(u, r) || r.status !== StatusReserva.CONFIRMADA) return '<div class="card"><h2>A partida exige uma reserva confirmada</h2><p class="muted">Pague a reserva para criar a partida.</p></div>';
  return `<form class="card" style="max-width:640px;margin:auto;width:100%" data-form="partida" data-r="${r.id}"><h2>Criar partida</h2><div class="muted">${comSelo(r.quadra.nome)} · ${dataBR(r.data)} das ${r.horaInicio} às ${r.horaFim}</div><div class="fields">${campo('pn', 'Nome da partida', entrada('pn', 'nome', '', 'required placeholder="Pelada dos amigos"'))}${campo('pj', 'Jogadores por time', `<select id="pj" name="porTime">${tamanhos.map((n) => opcao(n, n, Math.min(5, maior))).join('')}</select>`)}</div>${campo('po', 'Observações', '<textarea id="po" name="obs"></textarea>')}<div class="row"><button class="btn primary">Criar partida</button><button type="button" class="btn" data-act="go" data-view="minhas">Cancelar</button></div></form>`;
};

// [US14 US15 US17 UC15 UC16 UC18]
V.partida = (u) => {
  const pa = Repositorio.consultar('partidas', S.p.id);
  if (!pa || !AutenticacaoService.verificarPermissao(u, pa)) return telaNegada();
  const r = pa.reserva;
  const organiza = u.id === pa.organizadorId;
  const aberta = pa.estaAberta();
  const confirmados = pa.listarConfirmados();
  const { times } = pa;
  const grupo = (status, titulo) => {
    const lista = pa.convites.filter((c) => c.status === status);
    return lista.length ? `<div><div class="lbl">${titulo} (${lista.length})</div><div class="list" style="margin-top:6px">${lista.map((c) => `<div class="item row sp" style="padding:8px 12px"><span>${esc(c.convidado?.nome ?? (organiza ? c.contato : 'Convidado sem conta'))}${c.nivelInformado ? ` <span class="muted small">· nível ${c.nivelInformado} · ${esc(c.posicaoInformada)}</span>` : ''}</span><span class="row">${selo('convite', c.status)}${organiza && aberta && status === StatusConvite.PENDENTE ? `<button class="btn sm danger" data-act="rmConvite" data-c="${c.id}">Remover</button>` : ''}</span></div>`).join('')}</div></div>` : '';
  };
  const meuConvite = pa.convites.find((c) => c.convidadoId === u.id && [StatusConvite.ACEITO, StatusConvite.ESPERA].includes(c.status));
  const sair = !organiza && aberta && meuConvite ? `<div><button class="btn sm danger" data-act="desistirVaga" data-c="${meuConvite.id}">Não vou mais</button></div>` : '';
  const convidar = `<div class="card"><h2>Convidar amigos</h2><div class="row"><span class="muted">Código da partida</span><span class="code num">${pa.codigoConvite}</span><button class="btn sm" data-act="copiar" data-v="${pa.codigoConvite}">Copiar código</button><button class="btn sm" data-act="copiarLink" data-p="${pa.id}">Copiar link do convite</button></div>
    <div class="muted small">Quem recebe o link ou o código informa nível e posição e confirma presença.</div>
    <form class="row" data-form="convidar"><input id="cv" name="contato" aria-label="Contato do convidado" placeholder="E-mail ou telefone do convidado" required style="flex:1;min-width:220px"><button class="btn primary">Registrar convite</button></form></div>`;
  const podeVerTimes = times.length === 2 && (organiza || pa.sorteioConfirmado);
  const doisTimes = podeVerTimes && `<div class="grid2">${times.map((t) => `<div class="team"><div class="row sp"><h3>${esc(t.nome)}</h3><span class="chip good num">nível total ${t.calcularNivelTotal()}</span></div><ul>${t.escalacoes.map((e) => `<li><span>${esc(e.jogador.nome)}</span><span class="muted small">nível ${e.nivel} · ${esc(e.posicao)}</span></li>`).join('')}</ul></div>`).join('')}</div>
    <div class="notice">Diferença de equilíbrio: <b class="num">${Math.abs(times[0].nivelTotal - times[1].nivelTotal)}</b> ponto(s). ${pa.sorteioConfirmado ? '<b>Resultado confirmado e enviado aos participantes.</b>' : ''}</div>
    ${organiza && pa.precisaSortearDeNovo() ? '<div class="notice warn">A lista de confirmados mudou depois do sorteio. Sorteie novamente.</div>' : ''}
    ${organiza && aberta && !pa.sorteioConfirmado && !pa.precisaSortearDeNovo() ? `<div><button class="btn primary" data-act="confirmarSorteio" data-p="${pa.id}">Confirmar resultado e avisar jogadores</button></div>` : ''}`;
  return `<div><button class="btn sm" data-act="go" data-view="minhas">← Minhas reservas</button></div>
  <div class="card"><div class="row sp"><h1 style="font-size:34px">${esc(pa.nome)}</h1><span class="chip good">${confirmados.length}/${pa.calcularCapacidade()} confirmados</span></div><div class="muted">${comSelo(r.quadra.nome)} · ${dataBR(r.data)} das ${r.horaInicio} às ${r.horaFim} · ${pa.jogadoresPorTime} por time<br>Organizador: ${esc(pa.organizador.nome)}</div>${pa.observacoes ? `<div>${esc(pa.observacoes)}</div>` : ''}${aberta ? '' : '<div class="notice warn">Esta partida já aconteceu ou foi cancelada.</div>'}${sair}</div>
  ${organiza && aberta ? convidar : ''}
  <div class="card"><h2>Jogadores</h2><div class="list" style="margin-top:0">${confirmados.map((e) => `<div class="item row sp" style="padding:8px 12px"><span>${esc(e.jogador.nome)} <span class="muted small">· nível ${e.nivel} · ${esc(e.posicao)}</span></span>${e.jogadorId === pa.organizadorId ? '<span class="chip good">Organizador</span>' : selo('convite', StatusConvite.ACEITO)}</div>`).join('')}</div>${grupo(StatusConvite.PENDENTE, 'Aguardando resposta')}${grupo(StatusConvite.ESPERA, 'Lista de espera')}${grupo(StatusConvite.RECUSADO, 'Recusaram')}</div>
  <div class="card"><div class="row sp"><h2>Times</h2>${organiza && aberta ? `<button class="btn primary" data-act="sortear" data-p="${pa.id}">${times.length ? 'Sortear novamente' : 'Sortear times'}</button>` : ''}</div>${doisTimes || '<div class="empty">Os times ainda não foram sorteados.</div>'}</div>`;
};

/* ----- área do proprietário ----- */
function abaQuadras(u) {
  const quadras = u.quadras;
  const item = (q) => {
    const recusa = q.status === StatusQuadra.RECUSADA ? q.validacoes[0]?.justificativa : '';
    const preco = q.faixas.length ? `a partir de ${reais(Math.min(...q.faixas.map((f) => f.valorHora)))}/h` : 'preços não definidos';
    const pode = [StatusQuadra.RASCUNHO, StatusQuadra.RECUSADA].includes(q.status);
    return `<div class="item"><div class="row sp"><b>${comSelo(q.nome)}</b>${selo('quadra', q.status)}</div><div class="muted small">${esc(q.tipoPiso)} · até ${q.capacidade} jogadores · ${preco}${recusa ? `<br><b>Justificativa da recusa:</b> ${esc(recusa)}` : ''}</div>
      <div class="row"><button class="btn sm" data-act="go" data-view="quadraEdit" ${param({ id: q.id })}>${q.status === StatusQuadra.RASCUNHO ? 'Concluir cadastro' : 'Editar'}</button>${pode ? `<button class="btn sm primary" data-act="solicitar" data-q="${q.id}" ${q.validarCompletude().length ? 'disabled title="Faltam itens obrigatórios"' : ''}>Solicitar publicação</button>` : ''}${q.status === StatusQuadra.PUBLICADA ? `<button class="btn sm" data-act="abrirQuadra" data-q="${q.id}" data-data="${hoje()}">Ver como jogador</button>` : ''}</div></div>`;
  };
  return `<div class="row sp"><h2>Minhas quadras</h2><button class="btn primary" data-act="go" data-view="quadraEdit" ${param({ id: 'new' })}>+ Nova quadra</button></div>${quadras.length ? `<div class="list">${quadras.map(item).join('')}</div>` : '<div class="empty">Você ainda não cadastrou quadras.</div>'}`;
}

function detalheReserva(r) {
  const j = r.jogador;
  const pagamentos = r.pagamentos.map((p) => `${p.metodo === MetodoPagamento.PIX ? 'Pix' : 'Cartão'} ${reais(p.valor)} ${selo('pagamento', p.status)}${p.motivoRecusa ? ` <span class="muted small">${esc(p.motivoRecusa)}</span>` : ''}`).join('<br>') || '—';
  const reembolsos = r.pagamentos.flatMap((p) => p.reembolsos).map((x) => `${reais(x.valor)} (${x.status === StatusReembolso.CONCLUIDO ? 'concluído' : 'em análise'})`).join(', ') || '—';
  return `<dl class="dl"><dt>Jogador</dt><dd>${esc(j.nome)}</dd><dt>Contato</dt><dd>${esc(j.email || '—')} · ${esc(j.telefone || '—')}</dd><dt>Reservada em</dt><dd>${dataHoraBR(r.criadaEm)}</dd><dt>Pagamentos</dt><dd>${pagamentos}</dd><dt>Reembolsos</dt><dd>${reembolsos}</dd><dt>Partida</dt><dd>${r.partida ? esc(r.partida.nome) : '—'}</dd></dl>`;
}

function abaReservas(u) {
  const f = new FiltroReserva(S.p.fr);
  const reservas = u.listarReservas(f);
  const status = ['PRE_RESERVADA', 'CONFIRMADA', 'REALIZADA', 'NAO_COMPARECEU', 'CANCELADA'];
  const linha = (r) => {
    const travado = r.inicio > agora() ? 'disabled title="Disponível após o início do jogo"' : '';
    const botoes = `<button class="btn sm" data-act="detalhar" data-r="${r.id}">${S.p.det === r.id ? 'Fechar' : 'Detalhes'}</button>${r.status === StatusReserva.CONFIRMADA ? `<button class="btn sm" data-act="marcar" data-r="${r.id}" data-s="REALIZADA" ${travado}>Realizada</button><button class="btn sm" data-act="marcar" data-r="${r.id}" data-s="NAO_COMPARECEU" ${travado}>Não veio</button>${r.inicio > agora() ? `<button class="btn sm danger" data-act="cancP" data-r="${r.id}">Cancelar</button>` : ''}` : ''}`;
    const cancelar = S.p.cancP === r.id ? `<form class="list" data-form="cancProp" data-r="${r.id}" style="margin-top:8px"><input name="just" aria-label="Justificativa" placeholder="Justificativa (obrigatória)" required><button class="btn danger sm">Confirmar cancelamento e reembolsar</button></form>` : '';
    return `<tr><td>${esc(semSelo(r.quadra.nome))}</td><td class="num">${dataBR(r.data)}<br>${r.horaInicio}–${r.horaFim}</td><td>${esc(r.jogador.nome)}</td><td class="num">${reais(r.valorTotal)}</td><td>${selo('reserva', r.status)}</td><td><div class="row">${botoes}</div>${cancelar}</td></tr>${S.p.det === r.id ? `<tr><td class="det" colspan="6">${detalheReserva(r)}</td></tr>` : ''}`;
  };
  return `<h2>Reservas</h2><form class="fields" data-form="frp">${campo('fq', 'Quadra', `<select id="fq" name="q">${opcao('', 'Todas', f.quadraId)}${u.quadras.map((q) => opcao(q.id, semSelo(q.nome), f.quadraId)).join('')}</select>`)}${campo('fd', 'Data', entrada('fd', 'data', f.data, 'type="date"'))}${campo('fs', 'Status', `<select id="fs" name="st">${opcao('', 'Todos', f.status)}${status.map((s) => opcao(s, ROTULO.reserva[s][0], f.status)).join('')}</select>`)}<div class="field"><span class="lbl">&nbsp;</span><button class="btn">Filtrar</button></div></form>
  ${reservas.length ? `<div class="tw"><table><thead><tr><th>Quadra</th><th>Data e hora</th><th>Jogador</th><th>Valor</th><th>Status</th><th>Ações</th></tr></thead><tbody>${reservas.map(linha).join('')}</tbody></table></div>` : '<div class="empty">Nenhuma reserva encontrada com esses filtros.</div>'}`;
}

function abaFinanceiro(u) {
  const periodo = S.p.per ?? '30';
  const resumo = u.consultarResumoFinanceiro(Number(periodo));
  const kpi = (rotulo, c) => `<div class="kpi"><span class="lbl">${rotulo}</span><b class="num">${reais(resumo.totalizar(c))}</b></div>`;
  return `<div class="row sp"><h2>Resumo financeiro</h2><div class="field" style="min-width:200px"><label for="per">Período</label><select id="per" data-act="periodo">${opcao('7', 'Últimos 7 dias', periodo)}${opcao('30', 'Últimos 30 dias', periodo)}${opcao('0', 'Todo o período', periodo)}</select></div></div>
  ${resumo.temMovimento() ? `<div class="kpis">${kpi('Total pago', 'totalPago')}${kpi('Reembolsos', 'reembolsos')}${kpi('Taxa da plataforma (10%)', 'comissao')}${kpi('Valor a receber', 'aReceber')}</div>
  <div class="tw"><table><thead><tr><th>Quadra</th><th>Reservas pagas</th><th>Total pago</th><th>Reembolsos</th><th>Taxa</th><th>A receber</th></tr></thead><tbody>${resumo.linhas.map((l) => `<tr><td>${esc(semSelo(l.quadra.nome))}</td><td class="num">${l.quantidade}</td><td class="num">${reais(l.totalPago)}</td><td class="num">${reais(l.reembolsos)}</td><td class="num">${reais(l.comissao)}</td><td class="num">${reais(l.aReceber)}</td></tr>`).join('')}</tbody></table></div><div class="muted small">O repasse automático está fora do escopo do MVP; os valores acima são o resumo para conferência.</div>` : '<div class="empty">Sem movimentação neste período.</div>'}`;
}

function abaEstabelecimento(u) {
  const e = u.estabelecimentos[0];
  const campos = [['n', 'Nome', 'nome'], ['t', 'Telefone', 'telefone'], ['l', 'Logradouro', 'logradouro'], ['nu', 'Número', 'numero'], ['b', 'Bairro', 'bairro'], ['c', 'Cidade', 'cidade']];
  return `<h2>Estabelecimento</h2><form class="list" data-form="estab"><div class="muted small">Documento: ${esc(e.documento)}</div><div class="fields">${campos.map(([i, r, n]) => campo(`e-${i}`, r, entrada(`e-${i}`, n, e[n], 'required'))).join('')}</div><div><button class="btn primary">Salvar</button></div></form>`;
}

// [US02 US03 US08 US20 UC03 UC09 UC21 RN4]
V.painel = (u) => {
  if (!AutenticacaoService.verificarPermissao(u, PerfilUsuario.PROPRIETARIO)) return telaNegada();
  const aba = S.p.tab || 'quadras';
  const abas = [['quadras', 'Minhas quadras', abaQuadras], ['reservas', 'Reservas', abaReservas], ['fin', 'Financeiro', abaFinanceiro], ['estab', 'Estabelecimento', abaEstabelecimento]];
  return `<h1>Painel do proprietário</h1><div class="muted">${comSelo(u.estabelecimentos[0].nome)}</div><div class="tabs">${abas.map(([k, r]) => `<button class="${aba === k ? 'on' : ''}" data-act="ptab" data-t="${k}">${r}</button>`).join('')}</div><div class="card">${abas.find(([k]) => k === aba)[2](u)}</div>`;
};

// [US03 US04 US05 US07 UC04 UC05 UC06 UC08 RN4 RN5 RN9]
V.quadraEdit = (u) => {
  if (!AutenticacaoService.verificarPermissao(u, PerfilUsuario.PROPRIETARIO)) return telaNegada();
  const nova = S.p.id === 'new';
  const q = nova ? new Quadra({ id: 'new' }) : Repositorio.consultar('quadras', S.p.id);
  if (!nova && (!q || !AutenticacaoService.verificarPermissao(u, q))) return telaNegada();
  const dados = `<form class="card" data-form="quadraDados" data-id="${q.id}"><h2>${nova ? 'Nova quadra' : 'Dados da quadra'}</h2><div class="fields">${campo('q-n', 'Nome da quadra', entrada('q-n', 'nome', q.nome, 'required'))}${campo('q-p', 'Tipo de piso', `<select id="q-p" name="tipoPiso">${['Sintético', 'Grama natural', 'Cimento'].map((t) => opcao(t, t, q.tipoPiso)).join('')}</select>`)}${campo('q-d', 'Dimensões', entrada('q-d', 'dimensoes', q.dimensoes, 'placeholder="40 x 20 m"'))}${campo('q-c', 'Capacidade (jogadores)', entrada('q-c', 'capacidade', q.capacidade, 'type="number" min="1" required'))}${campo('q-cx', 'Cancelamento gratuito até (horas antes)', entrada('q-cx', 'prazo', q.prazoCancelamentoHoras, 'type="number" min="0" required'))}</div>
    ${campo('q-ds', 'Descrição', `<textarea id="q-ds" name="descricao">${esc(q.descricao)}</textarea>`)}${campo('q-r', 'Regras da quadra', `<textarea id="q-r" name="regras">${esc(q.regras)}</textarea>`)}
    <div class="field"><span class="lbl">Infraestrutura</span><div class="checks">${Comodidade.listar().map((c) => `<label><input type="checkbox" name="comod" value="${c.id}" ${q.comodidadesIds.includes(c.id) ? 'checked' : ''}>${esc(c.nome)}</label>`).join('')}</div></div>
    <div class="row"><button class="btn primary">${nova ? 'Salvar rascunho' : 'Salvar dados'}</button><button type="button" class="btn" data-act="go" data-view="painel">Voltar ao painel</button></div></form>`;
  if (nova) return `<h1>Nova quadra</h1>${dados}`;
  const dias = `<div class="checks">${DIAS.map((d, i) => `<label><input type="checkbox" name="dias" value="${i}">${d}</label>`).join('')}</div>`;
  const faltas = q.validarCompletude();
  const recusa = q.status === StatusQuadra.RECUSADA ? q.validacoes[0]?.justificativa : '';
  const fotos = q.fotos.map((f, i) => `<div class="list" style="gap:4px"><img alt="Foto ${i + 1}" src="${imagem(f)}" style="width:140px;height:92px"><div class="row"><button class="btn sm" data-act="capa" data-f="${f.id}" ${i === 0 ? 'disabled' : ''}>Capa</button><button class="btn sm danger" data-act="rmFoto" data-f="${f.id}">Remover</button></div></div>`).join('') || '<span class="muted">Nenhuma foto ainda.</span>';
  const hora = (id, nome, rotulo, valor = '') => campo(id, rotulo, entrada(id, nome, valor, 'type="time" required'));
  return `<h1>${comSelo(q.nome)}</h1><div class="row">${selo('quadra', q.status)}${recusa ? `<span class="muted">Justificativa: ${esc(recusa)}</span>` : ''}</div>${dados}
  <div class="card"><h2>Fotos</h2><div class="thumbs" style="flex-wrap:wrap">${fotos}</div><div class="row"><input id="up" type="file" accept="image/*" aria-label="Enviar foto" style="max-width:300px"><button class="btn" data-act="fotoExemplo">Adicionar foto de exemplo</button></div><div class="muted small">Imagens de até 8 MB. As fotos são reduzidas para caber no armazenamento do navegador.</div></div>
  <div class="card"><h2>Horários de funcionamento</h2>${q.horarios.length ? `<div class="checks">${q.horarios.map((h) => `<span class="chip">${DIAS[h.diaSemana]} ${h.horaInicio}–${h.horaFim} <button class="link" data-act="rmFunc" data-id="${h.id}" aria-label="Remover">✕</button></span>`).join('')}</div>` : '<div class="muted">Nenhum horário definido.</div>'}
    <form class="list" data-form="func">${dias}<div class="fields">${hora('fu-i', 'ini', 'Abre', '17:00')}${hora('fu-f', 'fim', 'Fecha', '23:00')}</div><div><button class="btn">Adicionar funcionamento</button></div></form></div>
  <div class="card"><h2>Períodos de locação e preços</h2><form class="row" data-form="duracao">${campo('du', 'Duração de cada período', `<select id="du" name="dur">${opcao(60, '60 minutos', q.duracaoPeriodoMin)}${opcao(90, '90 minutos', q.duracaoPeriodoMin)}</select>`)}<button class="btn" style="align-self:end">Salvar duração</button></form>
    ${q.faixas.length ? `<div class="tw"><table><thead><tr><th>Dias</th><th>Horário</th><th>Valor por hora</th><th></th></tr></thead><tbody>${q.faixas.map((f) => `<tr><td>${f.diasSemana.map((d) => DIAS[d]).join(', ')}</td><td>${f.horaInicio}–${f.horaFim}</td><td class="num">${reais(f.valorHora)}</td><td><button class="btn sm danger" data-act="rmFaixa" data-id="${f.id}">Remover</button></td></tr>`).join('')}</tbody></table></div>` : '<div class="muted">Nenhuma faixa de preço.</div>'}
    <form class="list" data-form="faixa">${dias}<div class="fields">${hora('fx-i', 'ini', 'De', '17:00')}${hora('fx-f', 'fim', 'Até', '23:00')}${campo('fx-v', 'Valor por hora (R$)', entrada('fx-v', 'valor', '', 'type="number" step="0.01" required'))}</div><div><button class="btn">Adicionar faixa de preço</button></div><div class="muted small">Alterar preços vale só para novas reservas. Se duas faixas se cruzam, vale a mais recente.</div></form></div>
  <div class="card"><h2>Horários bloqueados</h2>${q.bloqueios.length ? `<div class="list">${q.bloqueios.map((b) => `<div class="item row sp"><span>${dataBR(b.data)} · ${b.horaInicio}–${b.horaFim} · ${esc(b.motivo || 'sem motivo')}</span><button class="btn sm danger" data-act="rmBloq" data-id="${b.id}">Remover</button></div>`).join('')}</div>` : '<div class="muted">Nenhum bloqueio.</div>'}
    <form class="fields" data-form="bloq">${campo('b-d', 'Data', entrada('b-d', 'data', '', `type="date" min="${hoje()}" required`))}${hora('b-i', 'ini', 'Das')}${hora('b-f', 'fim', 'Às')}${campo('b-m', 'Motivo', entrada('b-m', 'motivo', '', 'placeholder="Manutenção, evento…"'))}<div class="field"><span class="lbl">&nbsp;</span><button class="btn">Bloquear horário</button></div></form></div>
  <div class="card"><h2>Publicação</h2>${faltas.length ? `<div class="notice warn"><b>Falta para publicar:</b> ${faltas.join(', ')}.</div>` : '<div class="notice">Cadastro completo.</div>'}<div class="row">${[StatusQuadra.RASCUNHO, StatusQuadra.RECUSADA].includes(q.status) ? `<button class="btn primary" data-act="solicitar" data-q="${q.id}" ${faltas.length ? 'disabled' : ''}>Solicitar publicação</button>` : ''}${q.status === StatusQuadra.EM_VALIDACAO ? '<span class="muted">Aguardando validação do administrador.</span>' : ''}${q.status === StatusQuadra.PUBLICADA ? `<button class="btn danger" data-act="inativar" data-q="${q.id}">Inativar quadra</button>` : ''}${q.status === StatusQuadra.INATIVA ? `<button class="btn primary" data-act="reativar" data-q="${q.id}">Reativar quadra</button>` : ''}</div></div>`;
};

/* ----- área do administrador ----- */
// [US06 UC07]
V.admin = (u) => {
  if (!AutenticacaoService.verificarPermissao(u, PerfilUsuario.ADMIN)) return telaNegada();
  const fila = u.listarQuadrasEmValidacao();
  const historico = Repositorio.listar('validacoes').sort((a, b) => b.data - a.data);
  const kpi = (rotulo, n) => `<div class="kpi"><span class="lbl">${rotulo}</span><b class="num">${n}</b></div>`;
  const cartao = (q) => {
    const e = q.estabelecimento;
    const precos = q.faixas.map((f) => `${f.diasSemana.map((d) => DIAS[d]).join('/')} ${f.horaInicio}–${f.horaFim} ${reais(f.valorHora)}`).join(' · ');
    return `<div class="card"><div class="row sp"><h2>${comSelo(q.nome)}</h2>${selo('quadra', q.status)}</div><div class="grid2"><div class="thumbs">${q.fotos.map((f) => `<img alt="Foto" src="${imagem(f)}" style="width:120px;height:80px">`).join('')}</div><div class="muted small">${comSelo(e.nome)} · ${esc(e.documento)}<br>${esc(e.logradouro)}, ${esc(e.numero)} · ${esc(e.bairro)} · ${esc(e.cidade)}-${esc(e.uf)}<br>${esc(q.tipoPiso)} · ${esc(q.dimensoes)} · até ${q.capacidade} jogadores · ${q.comodidades.map((c) => esc(c.nome)).join(', ')}<br>Preços: ${precos}<br>Funcionamento: ${q.horarios.map((h) => `${DIAS[h.diaSemana]} ${h.horaInicio}–${h.horaFim}`).join(' · ')}<br>Descrição: ${esc(q.descricao) || '—'}<br>Regras: ${esc(q.regras) || '—'}</div></div>
      <div class="row"><button class="btn" data-act="abrirQuadra" data-q="${q.id}">Ver a página da quadra</button><button class="btn primary" data-act="aprovar" data-q="${q.id}">Aprovar e publicar</button><button class="btn danger" data-act="recusando" data-q="${q.id}">Recusar com justificativa</button></div>
      ${S.p.recusando === q.id ? `<form class="list" data-form="recusar" data-q="${q.id}">${campo('rj', 'Justificativa (o proprietário verá esta mensagem)', '<textarea id="rj" name="just" required></textarea>')}<div><button class="btn danger">Confirmar recusa</button></div></form>` : ''}</div>`;
  };
  return `<h1>Validação de quadras</h1><div class="kpis">${kpi('Na fila', fila.length)}${kpi('Publicadas', Repositorio.listar('quadras', (q) => q.status === StatusQuadra.PUBLICADA).length)}${kpi('Usuários ativos', Repositorio.listar('usuarios', (x) => x.status === StatusUsuario.ATIVO).length)}</div>
  ${fila.map(cartao).join('') || '<div class="card empty">Nenhuma quadra aguardando validação.</div>'}
  ${historico.length ? `<div class="card"><h2>Histórico de validações</h2><div class="list">${historico.map((v) => `<div class="item row sp"><span>${comSelo(v.quadra.nome)} · ${dataHoraBR(v.data)}${v.justificativa ? ` · ${esc(v.justificativa)}` : ''}</span>${selo('validacao', v.resultado)}</div>`).join('')}</div></div>` : ''}`;
};

/* ----- conta e privacidade ----- */
// [US05 US06 US08 US11 US12 US13 US15 US16 US17 US18]
V.avisos = (u) => {
  if (!u) return telaNegada();
  const lista = NotificacaoService.listar(u);
  return `<div class="row sp"><h1>Avisos</h1><button class="btn" data-act="lerTodas">Marcar todos como lidos</button></div><div class="card">${lista.length ? `<div class="list">${lista.map((n) => `<div class="item"><div class="row sp"><span>${esc(n.mensagem)}</span>${n.lida ? '' : '<span class="chip warn">novo</span>'}</div><div class="muted small">${dataHoraBR(n.data)}</div></div>`).join('')}</div>` : '<div class="empty">Sem avisos.</div>'}</div>`;
};

// [US01 US16 UC02 LGPD]
V.perfil = (u) => {
  if (!u) return telaNegada();
  const pe = u instanceof Jogador ? u.perfilEsportivo : null;
  const aoExcluir = u instanceof Proprietario ? 'Suas quadras saem da busca (cancele antes as reservas futuras)' : 'Reservas futuras serão canceladas (com o reembolso da regra de cancelamento)';
  const excluir = S.p.del ? `<div class="notice bad">Tem certeza? ${aoExcluir} e a conta não poderá ser recuperada.<div class="row" style="margin-top:8px"><button class="btn danger" data-act="excluirConta">Sim, excluir minha conta</button><button class="btn" data-act="delAsk" data-v="">Cancelar</button></div></div>` : '<div><button class="btn danger" data-act="delAsk" data-v="1">Excluir minha conta</button></div>';
  const esportivo = pe ? `${campo('pf-v', 'Nível (1 a 5)', `<select id="pf-v" name="nivel">${[1, 2, 3, 4, 5].map((n) => opcao(n, n, pe.nivel)).join('')}</select>`)}${campo('pf-p', 'Posição preferida', `<select id="pf-p" name="posicao">${Object.values(Posicao).map((x) => opcao(x, x, pe.posicaoPreferida)).join('')}</select>`)}` : '';
  return `<h1>Meu perfil</h1><form class="card" data-form="perfil"><div class="fields">${campo('pf-n', 'Nome', entrada('pf-n', 'nome', u.nome, 'required'))}${campo('pf-t', 'Telefone', entrada('pf-t', 'telefone', u.telefone, 'required'))}${campo('pf-e', `E-mail (${u.emailConfirmado ? 'confirmado' : 'confirmação pendente'})`, `<input id="pf-e" value="${esc(u.email)}" disabled>`)}${esportivo}</div><div><button class="btn primary">Salvar</button></div></form>
  <div class="card"><h2>Privacidade e dados (LGPD)</h2><div class="muted">Você pode ler os <button type="button" class="link" data-act="go" data-view="politica">termos de uso e a política de privacidade</button>${u instanceof Administrador ? '. A conta do administrador não é excluída por esta tela.' : ' e excluir sua conta a qualquer momento. Seus dados pessoais são anonimizados; registros financeiros ficam sem identificação.'}</div>
  ${u instanceof Administrador ? '' : excluir}</div>`;
};

// [LGPD]
V.politica = (u) => `<div class="card" style="max-width:720px;margin:auto"><h2>Termos de uso e política de privacidade (resumo)</h2><p>${TEXTO_TERMOS}</p><p>${TEXTO_POLITICA}</p><div><button class="btn" data-act="go" data-view="${telaInicialDe(u)}">Voltar</button></div></div>`;
