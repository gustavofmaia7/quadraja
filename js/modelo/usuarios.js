'use strict';
/* Módulo Usuários. As marcas [US.. UC.. RN..] ligam cada método ao requisito que ele implementa. */

class Usuario {
  static LIMITE_FALHAS = 5;
  static MINUTOS_BLOQUEIO = 15;

  constructor(d) {
    if (new.target === Usuario) throw new TypeError('Usuario é uma classe abstrata.');
    exigir(d.senha === undefined || d.senha.length >= 6, 'A senha precisa de pelo menos 6 caracteres.');
    this.id = d.id ?? novoId('u');
    this.nome = (d.nome ?? '').trim();
    this.email = (d.email ?? '').trim();
    this.telefone = d.telefone ?? '';
    this.senhaHash = d.senhaHash ?? (d.senha ? resumirSenha(d.senha) : '');
    this.perfil = d.perfil;
    this.status = d.status ?? StatusUsuario.ATIVO;
    this.emailConfirmado = d.emailConfirmado ?? false;
    this.termosAceitosEm = d.termosAceitosEm ?? 0;
    this.tentativasFalhas = d.tentativasFalhas ?? 0;
    this.bloqueadoAte = d.bloqueadoAte ?? 0;
    this.tokenRedefinicao = d.tokenRedefinicao ?? '';
    this.criadoEm = d.criadoEm ?? agora();
  }

  get notificacoes() {
    return NotificacaoService.listar(this);
  }

  // [US01 US02 UC01]
  static identificarClasse(perfil) {
    return { JOGADOR: Jogador, PROPRIETARIO: Proprietario, ADMIN: Administrador }[perfil];
  }

  // [US01 US02 UC01 UC02 UC03]
  static buscarPorEmail(email) {
    const alvo = String(email).trim().toLowerCase();
    return Repositorio.listar('usuarios', (u) => u.status === StatusUsuario.ATIVO && u.email.toLowerCase() === alvo)[0];
  }

  /* Método abstrato: cada subclasse cadastra a si mesma. */
  // [US01 US02 UC02 UC03]
  cadastrar() {
    throw new TypeError('cadastrar() é abstrato em Usuario.');
  }

  // [US01 US02 UC02 UC03]
  validarCadastro() {
    exigir(this.nome, 'Preencha o nome.');
    exigir(telefoneValido(this.telefone), 'Informe um telefone com DDD.');
    exigir(emailValido(this.email), 'Informe um e-mail válido.');
    exigir(this.termosAceitosEm, 'Aceite os termos de uso e a política de privacidade.');
    exigir(!Usuario.buscarPorEmail(this.email), 'Este e-mail já tem cadastro. Entre ou recupere a senha.', 'EMAIL_REPETIDO');
  }

  // [US01 US02 UC02 UC03]
  solicitarConfirmacaoDeEmail() {
    NotificacaoService.enviarEmail(this.email, 'Confirme seu e-mail no QuadraJá', `Olá, ${this.nome}! Confirme seu e-mail para receber os avisos das suas reservas.`, new LinkEmail({ rotulo: 'Confirmar meu e-mail', acao: 'confirmarEmail', alvo: this.id }));
  }

  // [US01 UC02]
  confirmarEmail() {
    this.emailConfirmado = true;
    Repositorio.salvar();
  }

  // [US01 US02 UC01 RN10]
  autenticar(senha) {
    exigir(this.bloqueadoAte <= agora(), `Conta bloqueada temporariamente por tentativas inválidas. Tente em ${Usuario.MINUTOS_BLOQUEIO} minutos.`);
    if (this.senhaHash !== resumirSenha(senha)) {
      this.registrarFalhaLogin();
      return false;
    }
    this.tentativasFalhas = 0;
    Repositorio.salvar();
    return true;
  }

  // [US01 UC01 RN10]
  registrarFalhaLogin() {
    this.tentativasFalhas += 1;
    const bloquear = this.tentativasFalhas >= Usuario.LIMITE_FALHAS;
    if (bloquear) {
      this.bloqueadoAte = agora() + Usuario.MINUTOS_BLOQUEIO * 60000;
      this.tentativasFalhas = 0;
    }
    Repositorio.salvar();
    exigir(!bloquear, `Cinco falhas seguidas: conta bloqueada por ${Usuario.MINUTOS_BLOQUEIO} minutos.`);
  }

  // [US01 UC01]
  redefinirSenha(novaSenha) {
    exigir(String(novaSenha).length >= 6, 'A senha precisa de pelo menos 6 caracteres.');
    this.senhaHash = resumirSenha(novaSenha);
    this.tokenRedefinicao = '';
    this.tentativasFalhas = 0;
    this.bloqueadoAte = 0;
    Repositorio.salvar();
  }

  // [US01 US02]
  atualizar(nome, telefone) {
    exigir(nome.trim(), 'Informe o nome.');
    exigir(telefoneValido(telefone), 'Informe um telefone com DDD.');
    this.nome = nome.trim();
    this.telefone = telefone;
    Repositorio.salvar();
  }

  /* Privacidade (LGPD): os dados pessoais são apagados; os registros financeiros ficam sem identificação. */
  // [LGPD]
  async encerrarConta() {
    this.notificacoes.forEach((n) => Repositorio.excluir('notificacoes', n.id));
    Repositorio.listar('emails', (m) => mesmoContato(m.destinatario, this.email)).forEach((m) => Repositorio.excluir('emails', m.id));
    const citacao = new RegExp(`^${this.nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} (?=confirmou|entrou na lista|não vai participar|convidou)`);
    Repositorio.listar('notificacoes').forEach((n) => { n.mensagem = n.mensagem.replace(citacao, 'Usuário excluído '); });
    Repositorio.listar('emails').forEach((m) => { m.texto = m.texto.replace(citacao, 'Usuário excluído '); });
    Object.assign(this, { nome: 'Usuário excluído', email: '', telefone: '', senhaHash: '', tokenRedefinicao: '', status: StatusUsuario.EXCLUIDO });
    Repositorio.salvar();
  }
}

class Jogador extends Usuario {
  constructor(d) {
    super({ ...d, perfil: PerfilUsuario.JOGADOR });
  }

  get perfilEsportivo() {
    return Repositorio.listar('perfis', (p) => p.jogadorId === this.id)[0];
  }

  // [US01 UC02]
  cadastrar() {
    this.validarCadastro();
    Repositorio.cadastrar('usuarios', this);
    new PerfilEsportivo({ jogadorId: this.id }).cadastrar();
    this.vincularConvites();
    this.solicitarConfirmacaoDeEmail();
  }

  /* Convites enviados para este e-mail ou telefone antes do cadastro passam a ser do jogador. */
  // [US15 US16 UC02 UC17]
  vincularConvites() {
    Repositorio.listar('convites', (c) => !c.convidadoId && (mesmoContato(c.contato, this.email) || mesmoContato(c.contato, this.telefone))).forEach((c) => { c.convidadoId = this.id; });
    Repositorio.salvar();
  }

  // [US11 UC12 RN2]
  reservar(horario) {
    return ReservaService.segurarHorario(horario, this);
  }

  // [US13 UC14 RN6]
  async cancelarReserva(reserva) {
    exigir(reserva.jogadorId === this.id, 'Esta reserva é de outro jogador.');
    exigir(reserva.inicio > agora(), 'O horário da reserva já começou.');
    const pagamento = reserva.pagamentoAprovado;
    const valor = reserva.calcularReembolso(false);
    reserva.cancelar();
    NotificacaoService.notificar(reserva.quadra.proprietario, `Reserva cancelada em ${semSelo(reserva.quadra.nome)}: ${dataBR(reserva.data)} às ${reserva.horaInicio}. O horário voltou a ficar livre.`);
    if (!pagamento) return null;
    const reembolso = new Reembolso({ pagamentoId: pagamento.id, valor });
    await reembolso.solicitar();
    return reembolso;
  }

  // [US14 UC15 RN7]
  criarPartida(reserva, nome, jogadoresPorTime, observacoes) {
    exigir(reserva.jogadorId === this.id, 'Esta reserva é de outro jogador.');
    const partida = new Partida({ reservaId: reserva.id, organizadorId: this.id, nome, jogadoresPorTime, observacoes });
    partida.criar();
    return partida;
  }

  // [US18 UC20]
  consultarHistorico() {
    return Repositorio.listar('reservas', (r) => r.jogadorId === this.id).sort((a, b) => b.inicio - a.inicio);
  }

  // [US18 UC20]
  consultarPartidas() {
    return Repositorio.listar('convites', (c) => c.convidadoId === this.id && [StatusConvite.ACEITO, StatusConvite.ESPERA].includes(c.status))
      .sort((a, b) => b.partida.reserva.inicio - a.partida.reserva.inicio);
  }

  // [US16 UC17]
  consultarConvitesPendentes() {
    return Repositorio.listar('convites', (c) => c.convidadoId === this.id && c.status === StatusConvite.PENDENTE && c.partida.estaAberta());
  }

  // [US19 UC19]
  avaliar(reserva, nota, comentario) {
    exigir(reserva.jogadorId === this.id, 'Esta reserva é de outro jogador.');
    if (reserva.avaliacao) {
      reserva.avaliacao.editar(nota, comentario);
      return reserva.avaliacao;
    }
    const avaliacao = new Avaliacao({ reservaId: reserva.id, jogadorId: this.id, quadraId: reserva.quadraId, nota, comentario });
    avaliacao.registrar();
    return avaliacao;
  }

  // [LGPD RN6]
  async encerrarConta() {
    const estornos = []; // tudo muda de uma vez; só a resposta do gateway é esperada no fim
    for (const r of Repositorio.listar('reservas', (x) => x.jogadorId === this.id)) {
      if (r.status === StatusReserva.PRE_RESERVADA) r.cancelar();
      else if (r.status === StatusReserva.CONFIRMADA && r.inicio > agora()) estornos.push(this.cancelarReserva(r));
    }
    for (const c of this.consultarPartidas()) if (c.partida.estaAberta()) c.recusar(this);
    Repositorio.listar('convites', (c) => c.convidadoId === this.id && c.status === StatusConvite.PENDENTE).forEach((c) => c.excluir());
    Repositorio.listar('convites', (c) => c.convidadoId === this.id).forEach((c) => { c.contato = ''; });
    if (this.perfilEsportivo) Repositorio.excluir('perfis', this.perfilEsportivo.id);
    await Promise.all([super.encerrarConta(), ...estornos]);
  }
}

class PerfilEsportivo {
  constructor(d) {
    this.id = d.id ?? novoId('pe');
    this.jogadorId = d.jogadorId;
    this.nivel = d.nivel ?? 3;
    this.posicaoPreferida = d.posicaoPreferida ?? Posicao.MEIO;
  }

  // [US01 UC02]
  cadastrar() {
    Repositorio.cadastrar('perfis', this);
  }

  // [US16 UC17]
  atualizar(nivel, posicao) {
    exigir(Number.isInteger(nivel) && nivel >= 1 && nivel <= 5, 'O nível vai de 1 a 5.');
    exigir(Object.values(Posicao).includes(posicao), 'Escolha uma posição válida.');
    this.nivel = nivel;
    this.posicaoPreferida = posicao;
    Repositorio.salvar();
  }
}

class Proprietario extends Usuario {
  constructor(d) {
    super({ ...d, perfil: PerfilUsuario.PROPRIETARIO });
  }

  get estabelecimentos() {
    return Repositorio.listar('estabelecimentos', (e) => e.proprietarioId === this.id);
  }

  get quadras() {
    return this.estabelecimentos.flatMap((e) => e.listarQuadras());
  }

  // [US02 UC03]
  cadastrar() {
    this.validarCadastro();
    Repositorio.cadastrar('usuarios', this);
    this.solicitarConfirmacaoDeEmail();
  }

  // [US02 UC03]
  cadastrarEstabelecimento(estabelecimento) {
    estabelecimento.proprietarioId = this.id;
    estabelecimento.validarCadastro();
    Repositorio.cadastrar('estabelecimentos', estabelecimento);
  }

  // [US03 UC04 RN4]
  cadastrarQuadra(quadra) {
    quadra.estabelecimentoId = this.estabelecimentos[0].id;
    quadra.validarDados();
    Repositorio.cadastrar('quadras', quadra);
  }

  // [US05 UC06 RN4]
  solicitarPublicacao(quadra) {
    exigir(AutenticacaoService.verificarPermissao(this, quadra), 'Você só pode publicar as suas quadras.');
    quadra.enviarParaValidacao();
    Repositorio.listar('usuarios', (u) => u instanceof Administrador && u.status === StatusUsuario.ATIVO)
      .forEach((adm) => NotificacaoService.notificar(adm, `Nova quadra aguardando validação: ${semSelo(quadra.nome)}.`));
  }

  // [US08 UC09 RN4]
  listarReservas(filtro) {
    const minhas = this.quadras.map((q) => q.id);
    return Repositorio.listar('reservas', (r) => minhas.includes(r.quadraId) && r.status !== StatusReserva.EXPIRADA && filtro.aceita(r))
      .sort((a, b) => b.inicio - a.inicio);
  }

  // [US08 UC09 RN4 RN6]
  async cancelarReserva(reserva, justificativa) {
    exigir(AutenticacaoService.verificarPermissao(this, reserva.quadra), 'Esta reserva é de outra quadra.');
    exigir(justificativa.trim(), 'Informe a justificativa do cancelamento.');
    exigir(reserva.inicio > agora(), 'O horário já começou: marque a reserva como realizada ou como ausência.');
    const pagamento = reserva.pagamentoAprovado;
    const valor = reserva.calcularReembolso(true);
    reserva.cancelar();
    NotificacaoService.notificar(reserva.jogador, `Sua reserva na ${semSelo(reserva.quadra.nome)} (${dataBR(reserva.data)} ${reserva.horaInicio}) foi cancelada pelo proprietário: ${justificativa}. Reembolso integral solicitado.`);
    if (!pagamento) return null;
    const reembolso = new Reembolso({ pagamentoId: pagamento.id, valor });
    await reembolso.solicitar();
    return reembolso;
  }

  // [US20 UC21 RN4 RN8]
  consultarResumoFinanceiro(dias) {
    return new ResumoFinanceiro(this.quadras, dias);
  }

  // [LGPD]
  async encerrarConta() {
    exigir(!this.quadras.some((q) => q.temReservaFutura()), 'Há reservas futuras nas suas quadras. Cancele-as antes de excluir a conta.');
    this.quadras.forEach((q) => { q.status = StatusQuadra.INATIVA; });
    this.estabelecimentos.forEach((e) => Object.assign(e, { nome: 'Estabelecimento encerrado', documento: '', telefone: '', logradouro: '', numero: '', bairro: '', cep: '', latitude: null, longitude: null }));
    await super.encerrarConta();
  }
}

class Administrador extends Usuario {
  constructor(d) {
    super({ ...d, perfil: PerfilUsuario.ADMIN });
  }

  /* A conta de administrador só nasce na carga inicial; não há tela pública de cadastro. */
  // [US06]
  cadastrar() {
    this.validarCadastro();
    Repositorio.cadastrar('usuarios', this);
  }

  // [US06 UC07]
  listarQuadrasEmValidacao() {
    return Repositorio.listar('quadras', (q) => q.status === StatusQuadra.EM_VALIDACAO);
  }

  // [US06 UC07 RN1]
  aprovar(quadra) {
    quadra.publicar();
    const validacao = new ValidacaoQuadra({ quadraId: quadra.id, administradorId: this.id, resultado: ResultadoValidacao.APROVADA });
    validacao.registrar();
    NotificacaoService.notificar(quadra.proprietario, `Sua quadra ${semSelo(quadra.nome)} foi aprovada e já aparece na busca.`);
    return validacao;
  }

  // [US06 UC07]
  recusar(quadra, justificativa) {
    exigir(justificativa.trim(), 'Informe a justificativa da recusa.');
    quadra.recusar();
    const validacao = new ValidacaoQuadra({ quadraId: quadra.id, administradorId: this.id, resultado: ResultadoValidacao.RECUSADA, justificativa });
    validacao.registrar();
    NotificacaoService.notificar(quadra.proprietario, `Sua quadra ${semSelo(quadra.nome)} foi recusada: ${justificativa}`);
    return validacao;
  }

  // [LGPD]
  async encerrarConta() {
    exigir(false, 'A conta do administrador não pode ser excluída por esta tela.');
  }
}
