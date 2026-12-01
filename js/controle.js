'use strict';
/* Controle: A = cliques (data-act) e F = formulários (data-form). Só traduzem a tela em chamadas ao modelo. */

const doId = {
  quadra: (id) => Repositorio.consultar('quadras', id),
  reserva: (id) => Repositorio.consultar('reservas', id),
  partida: (id) => Repositorio.consultar('partidas', id),
};
/* Quadra aberta na tela de edição, só se for do proprietário logado (RN4). */
function quadraEmEdicao() {
  const q = doId.quadra(S.p.id);
  exigir(q && AutenticacaoService.verificarPermissao(AutenticacaoService.consultarUsuarioLogado(), q), 'Você só pode alterar as suas quadras.');
  return q;
}
const exigirPerfil = (perfil) => {
  const u = AutenticacaoService.consultarUsuarioLogado();
  exigir(AutenticacaoService.verificarPermissao(u, perfil), 'Entre com o perfil adequado.');
  return u;
};

const A = {
  /* ----- navegação e demonstração ----- */
  // [interface]
  go: (d) => go(d.view, d.p ? JSON.parse(d.p) : {}),
  // [interface]
  aba: (d) => go('auth', { tab: d.t }),
  // [US16 UC17]
  irAuth(d) { S.volta = { view: 'convite', p: S.p }; go('auth', { tab: d.t }); },
  // [demonstração]
  entrarDemo(d) { const u = Usuario.buscarPorEmail(d.e); exigir(u, 'Esta conta de teste foi excluída. Use "Restaurar dados".'); exigir(u.bloqueadoAte <= agora(), 'Conta bloqueada temporariamente por tentativas inválidas.'); AutenticacaoService.abrirSessao(u); depoisDeEntrar(); },
  // [demonstração]
  clock(d) {
    Repositorio.dados.relogio = Number(d.h) ? Repositorio.dados.relogio + Number(d.h) * 3600000 : 0;
    const limite = (minutos) => agora() + minutos * 60000;
    Repositorio.listar('reservas', (r) => r.status === StatusReserva.PRE_RESERVADA).forEach((r) => { r.expiraEm = Math.min(r.expiraEm, limite(Reserva.MINUTOS_RETENCAO)); });
    Repositorio.listar('usuarios').forEach((u) => { u.bloqueadoAte = Math.min(u.bloqueadoAte, limite(Usuario.MINUTOS_BLOQUEIO)); });
    Repositorio.salvar();
    render();
  },
  // [demonstração US12 US13 UC13 UC14]
  alternarGateway() { Repositorio.dados.gatewayForaDoAr = !Repositorio.dados.gatewayForaDoAr; Repositorio.salvar(); avisar(`Gateway de pagamento ${Repositorio.dados.gatewayForaDoAr ? 'fora do ar' : 'no ar'}.`); render(); },
  // [demonstração]
  reset() {
    if (!S.confirmarReset) {
      S.confirmarReset = true;
      setTimeout(() => { S.confirmarReset = false; const botao = $('[data-act="reset"]'); if (botao) botao.textContent = 'Restaurar dados'; }, 5000);
      render();
      return avisar('Isto apaga o que você fez. Clique de novo para restaurar os dados de exemplo.');
    }
    carregarExemplo();
    Repositorio.salvar();
    Repositorio.sessao = null;
    Object.assign(S, { volta: null, filtro: null, confirmarReset: false });
    go('busca');
    return avisar('Dados de exemplo restaurados.');
  },
  // [US01 UC01]
  sair() { AutenticacaoService.logout(); go('busca'); },
  // [US01 US15 UC01 UC02 UC16]
  linkDoEmail(d) {
    const { link } = Repositorio.consultar('emails', d.m);
    if (link.acao === 'confirmarEmail') { Repositorio.consultar('usuarios', link.alvo)?.confirmarEmail(); avisar('E-mail confirmado.'); return render(); }
    if (link.acao === 'abrirRedefinicao') return go('redefinir', { token: link.alvo });
    return go('convite', { codigo: link.alvo });
  },
  // [US18]
  lerTodas() { NotificacaoService.marcarTodasComoLidas(AutenticacaoService.consultarUsuarioLogado()); render(); },

  /* ----- busca e reserva ----- */
  // [US09 UC10]
  dia(d) { S.filtro = new FiltroBusca({ ...S.filtro, data: d.data }); render(); },
  // [US10 UC11]
  dia2(d) { S.p = { ...S.p, data: d.data }; render(); },
  // [US10 UC11]
  foto(d) { S.p = { ...S.p, foto: Number(d.i) }; render(); },
  // [US09 US10 UC10 UC11]
  abrirQuadra: (d) => go('quadra', { id: d.q, data: d.data || hoje() }),
  // [US11 UC12 RN2 RN3]
  reservar(d) {
    const u = AutenticacaoService.consultarUsuarioLogado();
    if (!u) {
      S.volta = { view: 'quadra', p: { id: d.q, data: d.data } };
      go('auth', { tab: 'login' });
      return avisar('Entre ou cadastre-se para reservar.');
    }
    exigir(u instanceof Jogador, 'Somente jogadores reservam horários.');
    try {
      const reserva = u.reservar(doId.quadra(d.q).buscarHorario(d.data, d.ini));
      return go('pagamento', { id: reserva.id });
    } catch (erro) { render(); throw erro; }
  },
  // [US11 UC12]
  desistir(d) {
    const r = doId.reserva(d.r);
    exigir(AutenticacaoService.verificarPermissao(exigirPerfil('JOGADOR'), r), 'Esta reserva é de outro jogador.');
    render(); // a reserva pode ter sido paga ou cancelada em outra aba
    exigir(r.status === StatusReserva.PRE_RESERVADA, 'Esta reserva não está mais aguardando pagamento. Confira em Minhas reservas.');
    r.cancelar();
    go('minhas');
    avisar('Reserva cancelada. O horário foi liberado.');
  },

  /* ----- pagamento ----- */
  // [US12 UC13]
  metodo(d, e) { S.p = { ...S.p, metodo: e.target.value, falha: '' }; render(); },
  // [US12 UC13]
  trocarMetodo() {
    const r = doId.reserva(S.p.id);
    exigir(AutenticacaoService.verificarPermissao(exigirPerfil('JOGADOR'), r), 'Esta reserva é de outro jogador.');
    r.pagamentos.forEach((p) => p.cancelar());
    Repositorio.salvar();
    render();
  },
  // [US12 UC13 RN3 RN8]
  webhookPix(d) { try { gateway.exigirNoAr(); Repositorio.consultar('pagamentos', d.pg).confirmar(); avisar('Pix confirmado pelo gateway. Reserva confirmada!'); } finally { render(); } },
  // [US13 UC14]
  cancelando(d) { S.p = { ...S.p, cancelando: d.r, avaliando: '' }; render(); },
  // [US13 UC14 RN6]
  async confirmarCancel(d) {
    const r = doId.reserva(d.r);
    if (r.calcularReembolso(false) !== Number(d.v)) { render(); exigir(false, 'O prazo gratuito acabou enquanto esta tela estava aberta. Confira o novo valor e confirme de novo.'); }
    const reembolso = await exigirPerfil('JOGADOR').cancelarReserva(r);
    S.p = {};
    render();
    if (!reembolso) return avisar('Reserva cancelada.');
    return avisar(reembolso.status === StatusReembolso.CONCLUIDO ? `Reserva cancelada. Reembolso de ${reais(reembolso.valor)} solicitado.` : `Reserva cancelada. O gateway falhou: o reembolso de ${reais(reembolso.valor)} ficou registrado para análise.`);
  },
  // [US19 UC19]
  avaliando(d) { S.p = { ...S.p, avaliando: d.r, cancelando: '' }; render(); },

  /* ----- partida ----- */
  // [US14 UC15 RN7]
  criarPartida(d) { const { partida, id } = doId.reserva(d.r); return partida ? go('partida', { id: partida.id }) : go('novaPartida', { r: id }); },
  // [US15 UC16]
  copiar(d) { copiarTexto(d.v, 'Código copiado.'); },
  // [US15 UC16]
  copiarLink(d) { copiarTexto(doId.partida(d.p).gerarLink(), 'Link copiado.'); },
  // [US15 UC16]
  rmConvite(d) { const c = Repositorio.consultar('convites', d.c); exigir(c.partida.organizadorId === exigirPerfil('JOGADOR').id, 'Só o organizador remove convites.'); c.excluir(); render(); },
  // [US16 UC17]
  desistirVaga(d) { const c = Repositorio.consultar('convites', d.c); const u = exigirPerfil('JOGADOR'); exigir(c.convidadoId === u.id, 'Este convite é de outro jogador.'); c.recusar(u); go('minhas'); avisar('Você saiu da partida e o organizador foi avisado.'); },
  // [US17 UC18]
  sortear(d) {
    const partida = doId.partida(d.p);
    exigir(partida.organizadorId === exigirPerfil('JOGADOR').id, 'Só o organizador sorteia os times.');
    const times = partida.sortearTimes();
    render();
    if (soma(times.map((t) => t.escalacoes.length)) % 2) avisar('Número ímpar de jogadores: o jogador a mais entrou no time de menor nível total.');
  },
  // [US17 UC18]
  confirmarSorteio(d) { const partida = doId.partida(d.p); exigir(partida.organizadorId === exigirPerfil('JOGADOR').id, 'Só o organizador confirma o sorteio.'); partida.confirmarSorteio(); render(); avisar('Resultado confirmado e jogadores avisados.'); },

  /* ----- proprietário ----- */
  // [US02 US03 US08 US20]
  ptab(d) { go('painel', { tab: d.t }); },
  // [US08 UC09]
  detalhar(d) { S.p = { ...S.p, det: S.p.det === d.r ? '' : d.r }; render(); },
  // [US08 UC09]
  marcar(d) {
    const r = doId.reserva(d.r);
    exigir(AutenticacaoService.verificarPermissao(exigirPerfil('PROPRIETARIO'), r.quadra), 'Esta reserva é de outra quadra.');
    if (d.s === StatusReserva.REALIZADA) r.marcarRealizada(); else r.marcarNaoCompareceu();
    render();
  },
  // [US08 UC09]
  cancP(d) { S.p = { ...S.p, cancP: d.r }; render(); },
  // [US20 UC21]
  periodo(d, e) { S.p = { ...S.p, per: e.target.value }; render(); },
  // [US05 UC06]
  solicitar(d) { exigirPerfil('PROPRIETARIO').solicitarPublicacao(doId.quadra(d.q)); render(); avisar('Publicação solicitada. O administrador vai analisar.'); },
  // [US07 UC08]
  inativar() { quadraEmEdicao().inativar(); render(); },
  // [US07 UC08]
  reativar() { quadraEmEdicao().reativar(); render(); },
  // [US03 US07 UC04]
  fotoExemplo() { const q = quadraEmEdicao(); new FotoQuadra({ quadraId: q.id, url: `svg:${q.fotos.length % 4}` }).adicionar(); render(); },
  // [US07 UC08]
  capa(d) { quadraEmEdicao().fotos.find((f) => f.id === d.f).tornarCapa(); render(); },
  // [US07 UC08]
  rmFoto(d) { quadraEmEdicao().fotos.find((f) => f.id === d.f).remover(); render(); },
  // [US04 US07 UC05]
  rmFunc(d) { quadraEmEdicao().horarios.find((h) => h.id === d.id).excluir(); render(); },
  // [US04 US07 UC05 RN5]
  rmFaixa(d) { quadraEmEdicao().faixas.find((f) => f.id === d.id).excluir(); render(); },
  // [US07 UC08]
  rmBloq(d) { quadraEmEdicao().bloqueios.find((b) => b.id === d.id).excluir(); render(); },

  /* ----- administrador ----- */
  // [US06 UC07 RN1]
  aprovar(d) { exigirPerfil('ADMIN').aprovar(doId.quadra(d.q)); render(); avisar('Quadra publicada.'); },
  // [US06 UC07]
  recusando(d) { S.p = { recusando: d.q }; render(); },

  /* ----- privacidade ----- */
  // [LGPD]
  delAsk(d) { S.p = { del: d.v }; render(); },
  // [LGPD RN6]
  async excluirConta() { await AutenticacaoService.consultarUsuarioLogado().encerrarConta(); AutenticacaoService.logout(); go('busca'); avisar('Conta excluída e dados pessoais anonimizados.'); },
};

const F = {
  // [US09 UC10]
  filtro(fd) {
    const data = fd.get('data') && fd.get('data') >= hoje() ? fd.get('data') : hoje();
    S.filtro = new FiltroBusca({ local: fd.get('local'), data, horaMinima: fd.get('hora'), precoMaximo: fd.get('precoMax'), notaMinima: fd.get('notaMin'), ordem: fd.get('ordem'), comodidadesIds: fd.getAll('comod') });
    render();
  },
  // [US01 US02 UC01 RN10]
  login(fd) { AutenticacaoService.login(fd.get('email'), fd.get('senha')); depoisDeEntrar(); },
  // [US01 UC01]
  recuperar(fd) { AutenticacaoService.recuperarSenha(fd.get('email')); go('auth', { tab: 'login' }); avisar(`Se o e-mail ${fd.get('email')} estiver cadastrado, um link de redefinição foi enviado. Veja em "E-mails simulados".`); },
  // [US01 UC01]
  novaSenha(fd) { const u = Repositorio.listar('usuarios', (x) => S.p.token && x.tokenRedefinicao === S.p.token)[0]; exigir(u, 'Este link não vale mais.'); u.redefinirSenha(fd.get('senha')); go('auth', { tab: 'login' }); avisar('Senha alterada. Entre com a nova senha.'); },
  // [US01 UC02]
  regJog(fd) {
    const jogador = new Jogador({ nome: fd.get('nome'), email: fd.get('email'), telefone: fd.get('telefone'), senha: fd.get('senha'), termosAceitosEm: fd.get('aceite') ? agora() : 0 });
    cadastrarOuRecuperar(() => {
      jogador.cadastrar();
      AutenticacaoService.abrirSessao(jogador);
      depoisDeEntrar();
      avisar('Conta criada. Enviamos um e-mail de confirmação.');
    }, fd.get('email'));
  },
  // [US02 UC03]
  regProp(fd) {
    const proprietario = new Proprietario({ nome: fd.get('nome'), email: fd.get('email'), telefone: fd.get('telefone'), senha: fd.get('senha'), termosAceitosEm: fd.get('aceite') ? agora() : 0 });
    const estabelecimento = new Estabelecimento({ nome: fd.get('enome'), documento: fd.get('doc'), telefone: fd.get('etel'), logradouro: fd.get('logradouro'), numero: fd.get('numero'), bairro: fd.get('bairro'), cidade: fd.get('cidade'), uf: fd.get('uf'), cep: fd.get('cep') });
    estabelecimento.validarCadastro();
    cadastrarOuRecuperar(() => {
      proprietario.cadastrar();
      proprietario.cadastrarEstabelecimento(estabelecimento);
      AutenticacaoService.abrirSessao(proprietario);
      go('painel');
      avisar('Conta de proprietário criada. Cadastre sua primeira quadra.');
    }, fd.get('email'));
  },
  // [US12 UC13 RN3]
  async pagar(fd) {
    const reserva = doId.reserva(S.p.id);
    exigir(AutenticacaoService.verificarPermissao(exigirPerfil('JOGADOR'), reserva), 'Esta reserva é de outro jogador.');
    const metodo = fd.get('metodo');
    const botao = $('#btnpag');
    botao.setAttribute('aria-disabled', 'true'); // continua com o foco do teclado
    botao.textContent = 'Processando…';
    const pagamento = new Pagamento({ reservaId: reserva.id, metodo, valor: reserva.valorTotal });
    const naTela = S.p;
    try {
      const processou = await pagamento.iniciar(new DadosCartao({ numero: fd.get('numero'), validade: fd.get('validade'), cvv: fd.get('cvv') }));
      if (!processou) return;
      const { status, motivoRecusa } = Repositorio.consultar('pagamentos', pagamento.id);
      if (status === StatusPagamento.APROVADO) avisar('Pagamento aprovado. Reserva confirmada!');
      if (S.p === naTela) S.p = { id: reserva.id, metodo, falha: motivoRecusa };
    } catch (erro) {
      if (!(erro instanceof ErroDeNegocio)) throw erro;
      if (S.p === naTela) S.p = { id: reserva.id, metodo, falha: erro.message };
      avisar(erro.message);
    } finally { if (!Pagamento.emAndamento.has(reserva.id)) render(); }
  },
  // [US19 UC19]
  avaliar(fd, f) { exigirPerfil('JOGADOR').avaliar(doId.reserva(f.dataset.r), Number(fd.get('nota')), fd.get('comentario')); S.p = {}; render(); avisar('Avaliação salva. A média da quadra foi atualizada.'); },
  // [US14 UC15 RN7]
  partida(fd, f) {
    try {
      const partida = exigirPerfil('JOGADOR').criarPartida(doId.reserva(f.dataset.r), fd.get('nome'), Number(fd.get('porTime')), fd.get('obs'));
      go('partida', { id: partida.id });
      avisar('Partida criada. Convide os amigos!');
    } catch (erro) {
      if (erro.codigo !== 'PARTIDA_EXISTENTE') throw erro;
      go('partida', { id: doId.reserva(f.dataset.r).partida.id });
    }
  },
  // [US15 UC16]
  convidar(fd) {
    const partida = doId.partida(S.p.id);
    exigir(partida.organizadorId === exigirPerfil('JOGADOR').id, 'Só o organizador convida.');
    const convite = new Convite({ partidaId: partida.id, contato: fd.get('contato') });
    convite.enviar();
    render();
    avisar(convite.convidado ? 'Convite enviado ao usuário.' : 'Convite registrado. Compartilhe também o link da partida.');
  },
  // [US16 UC17]
  codigo: (fd) => go('convite', { codigo: String(fd.get('codigo')).trim().toUpperCase() }),
  // [US16 UC17]
  responder(fd, f, e) {
    const partida = Partida.buscarPorCodigo(f.dataset.codigo);
    const jogador = exigirPerfil('JOGADOR');
    const convite = Convite.buscarOuCriar(partida, jogador);
    if (e.submitter?.value === 'recusar') {
      convite.recusar(jogador);
      go('minhas');
      return avisar('Convite recusado.');
    }
    convite.aceitar(jogador, Number(fd.get('nivel')), fd.get('posicao'));
    go('partida', { id: partida.id });
    return avisar(convite.status === StatusConvite.ESPERA ? 'Partida lotada: você entrou na lista de espera.' : 'Presença confirmada!');
  },
  // [US02 UC03 RN4]
  estab(fd) { exigirPerfil('PROPRIETARIO').estabelecimentos[0].atualizar(Object.fromEntries(fd)); render(); avisar('Estabelecimento atualizado.'); },
  // [US08 UC09]
  frp(fd) { S.p = { ...S.p, fr: { quadraId: fd.get('q'), data: fd.get('data'), status: fd.get('st') } }; render(); },
  // [US08 UC09 RN6]
  async cancProp(fd, f) {
    const reembolso = await exigirPerfil('PROPRIETARIO').cancelarReserva(doId.reserva(f.dataset.r), fd.get('just'));
    S.p = { tab: 'reservas' };
    render();
    avisar(reembolso?.status === StatusReembolso.PENDENTE ? 'Reserva cancelada. O gateway falhou: o reembolso ficou registrado para análise.' : 'Reserva cancelada e reembolso de 100% solicitado.');
  },
  // [US03 US07 UC04 UC08 RN4]
  quadraDados(fd, f) {
    const dados = { nome: fd.get('nome'), tipoPiso: fd.get('tipoPiso'), dimensoes: fd.get('dimensoes'), capacidade: fd.get('capacidade'), descricao: fd.get('descricao'), regras: fd.get('regras'), prazoCancelamentoHoras: fd.get('prazo'), comodidadesIds: fd.getAll('comod') };
    if (f.dataset.id === 'new') {
      const q = new Quadra(dados);
      exigirPerfil('PROPRIETARIO').cadastrarQuadra(q);
      go('quadraEdit', { id: q.id });
      return avisar('Rascunho salvo. Agora adicione fotos, horários e preços.');
    }
    quadraEmEdicao().editar(dados);
    render();
    return avisar('Dados salvos. Reservas já confirmadas não foram alteradas.');
  },
  // [US04 UC05]
  func(fd) {
    const quadraId = quadraEmEdicao().id;
    exigir(fd.getAll('dias').length, 'Escolha ao menos um dia da semana.');
    fd.getAll('dias').forEach((diaSemana) => new HorarioFuncionamento({ quadraId, diaSemana, horaInicio: fd.get('ini'), horaFim: fd.get('fim') }).cadastrar());
    render();
  },
  // [US04 UC05]
  duracao(fd) { quadraEmEdicao().definirDuracao(Number(fd.get('dur'))); render(); avisar('Duração atualizada para novas reservas.'); },
  // [US04 UC05 RN5]
  faixa(fd) { new FaixaPreco({ quadraId: quadraEmEdicao().id, diasSemana: fd.getAll('dias'), horaInicio: fd.get('ini'), horaFim: fd.get('fim'), valorHora: fd.get('valor') }).cadastrar(); render(); },
  // [US04 US07 UC05 UC08 RN9]
  bloq(fd) { new BloqueioHorario({ quadraId: quadraEmEdicao().id, data: fd.get('data'), horaInicio: fd.get('ini'), horaFim: fd.get('fim'), motivo: fd.get('motivo') }).cadastrar(); render(); avisar('Horário bloqueado.'); },
  // [US06 UC07]
  recusar(fd, f) { exigirPerfil('ADMIN').recusar(doId.quadra(f.dataset.q), fd.get('just')); S.p = {}; render(); avisar('Quadra recusada. O proprietário foi avisado.'); },
  // [US01 US16 UC02]
  perfil(fd) {
    const u = AutenticacaoService.consultarUsuarioLogado();
    u.atualizar(fd.get('nome'), fd.get('telefone'));
    if (u instanceof Jogador) u.perfilEsportivo.atualizar(Number(fd.get('nivel')), fd.get('posicao'));
    render();
    avisar('Perfil atualizado.');
  },
};

/* ----- apoio do controle ----- */
/* E-mail já cadastrado: informa e oferece a recuperação de senha (UC02 1a). */
function cadastrarOuRecuperar(cadastro, email) {
  try {
    cadastro();
  } catch (erro) {
    if (erro.codigo !== 'EMAIL_REPETIDO') throw erro;
    go('auth', { tab: 'rec', email });
    avisar(erro.message);
  }
}
async function copiarTexto(texto, mensagem) {
  try {
    await navigator.clipboard.writeText(texto);
    avisar(mensagem);
  } catch {
    avisar(`Copie manualmente: ${texto}`);
  }
}
/* Foto enviada do computador: valida, reduz para 800 px e guarda (UC04 4a). */
// [US03 UC04]
async function enviarFoto(arquivo) {
  if (!arquivo) return;
  const q = quadraEmEdicao();
  exigir(arquivo.size <= FotoQuadra.TAMANHO_MAXIMO, 'Imagem muito grande (máx. 8 MB).');
  const endereco = URL.createObjectURL(arquivo);
  try {
    const img = new Image();
    await new Promise((ok, falhou) => { img.onload = ok; img.onerror = () => falhou(new ErroDeNegocio('Arquivo inválido: envie uma imagem JPG ou PNG.')); img.src = endereco; });
    const k = Math.min(1, 800 / Math.max(img.width, img.height));
    const tela = document.createElement('canvas');
    tela.width = img.width * k;
    tela.height = img.height * k;
    tela.getContext('2d').drawImage(img, 0, 0, tela.width, tela.height);
    new FotoQuadra({ quadraId: q.id, url: tela.toDataURL('image/jpeg', 0.72) }).adicionar();
  } finally { URL.revokeObjectURL(endereco); }
  render();
  avisar('Foto adicionada.');
}
