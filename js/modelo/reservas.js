'use strict';
/* Módulo Reserva e pagamento. */

class Reserva {
  static MINUTOS_RETENCAO = 10;

  constructor(d) {
    this.id = d.id ?? novoId('r');
    this.jogadorId = d.jogadorId;
    this.quadraId = d.quadraId;
    this.data = d.data;
    this.horaInicio = d.horaInicio;
    this.horaFim = d.horaFim;
    this.valorTotal = d.valorTotal;
    this.prazoCancelamentoHoras = d.prazoCancelamentoHoras; // congelado na reserva: mudar a quadra não muda o que foi combinado
    this.status = d.status ?? StatusReserva.PRE_RESERVADA;
    this.expiraEm = d.expiraEm ?? 0;
    this.criadaEm = d.criadaEm ?? agora();
  }

  get quadra() { return Repositorio.consultar('quadras', this.quadraId); }
  get jogador() { return Repositorio.consultar('usuarios', this.jogadorId); }
  get pagamentos() { return Repositorio.listar('pagamentos', (p) => p.reservaId === this.id); }
  get pagamentoAprovado() { return this.pagamentos.find((p) => p.status === StatusPagamento.APROVADO); }
  get partida() { return Repositorio.listar('partidas', (p) => p.reservaId === this.id)[0]; }
  get avaliacao() { return Repositorio.listar('avaliacoes', (a) => a.reservaId === this.id)[0]; }
  get inicio() { return new Date(`${this.data}T${this.horaInicio}:00`).getTime(); }
  get termino() { return new Date(`${this.data}T${this.horaFim}:00`).getTime(); }

  // [US11 UC12 RN2 RN3]
  estaAtiva() {
    const { CONFIRMADA, REALIZADA, NAO_COMPARECEU, PRE_RESERVADA } = StatusReserva;
    return [CONFIRMADA, REALIZADA, NAO_COMPARECEU].includes(this.status) || (this.status === PRE_RESERVADA && this.expiraEm > agora());
  }

  // [US11 UC12 RN3]
  criarPreReserva() {
    this.status = StatusReserva.PRE_RESERVADA;
    this.criadaEm = agora();
    this.expiraEm = Math.min(agora() + Reserva.MINUTOS_RETENCAO * 60000, this.inicio);
    this.prazoCancelamentoHoras = this.quadra.prazoCancelamentoHoras;
    Repositorio.cadastrar('reservas', this);
  }

  // [US11 US12 UC12 UC13]
  confirmar() {
    exigir(this.status === StatusReserva.PRE_RESERVADA, 'A pré-reserva já expirou.');
    this.status = StatusReserva.CONFIRMADA;
    this.expiraEm = 0;
    Repositorio.salvar();
  }

  // [US11 US13 US08 UC12 UC14 UC09]
  cancelar() {
    exigir([StatusReserva.PRE_RESERVADA, StatusReserva.CONFIRMADA].includes(this.status), 'Esta reserva não pode mais ser cancelada.');
    this.status = StatusReserva.CANCELADA;
    this.expiraEm = 0;
    this.pagamentos.filter((p) => p.status === StatusPagamento.PENDENTE).forEach((p) => p.cancelar());
    this.partida?.avisarCancelamento();
    Repositorio.salvar();
  }

  // [US11 US12 UC12 UC13 RN3]
  expirar() {
    this.status = StatusReserva.EXPIRADA;
    this.pagamentos.filter((p) => p.status === StatusPagamento.PENDENTE).forEach((p) => p.cancelar());
    NotificacaoService.notificar(this.jogador, `Sua pré-reserva na ${semSelo(this.quadra.nome)} expirou e o horário foi liberado.`);
  }

  // [US08 UC09]
  marcarRealizada() {
    this.exigirJogoIniciado();
    this.status = StatusReserva.REALIZADA;
    NotificacaoService.notificar(this.jogador, `Como foi o jogo na ${semSelo(this.quadra.nome)}? Avalie a quadra em Minhas reservas.`);
    Repositorio.salvar();
  }

  // [US08 UC09]
  marcarNaoCompareceu() {
    this.exigirJogoIniciado();
    this.status = StatusReserva.NAO_COMPARECEU;
    Repositorio.salvar();
  }

  // [US08 UC09]
  exigirJogoIniciado() {
    exigir(this.status === StatusReserva.CONFIRMADA, 'Só reservas confirmadas podem ser marcadas.');
    exigir(this.inicio <= agora(), 'Só é possível marcar depois do início do jogo.');
  }

  // [US13 UC14 RN6]
  estaNoPrazoGratuito() {
    return (this.inicio - agora()) / 3600000 >= this.prazoCancelamentoHoras;
  }

  // [US13 US08 UC14 UC09 RN6]
  calcularReembolso(peloProprietario) {
    const pago = this.pagamentoAprovado?.valor ?? 0;
    return centavos(peloProprietario || this.estaNoPrazoGratuito() ? pago : pago * 0.5);
  }
}

class Pagamento {
  static TAXA_COMISSAO = 0.10;
  static emAndamento = new Set(); // evita cobrança dupla no clique duplo

  constructor(d) {
    this.id = d.id ?? novoId('pg');
    this.reservaId = d.reservaId;
    this.metodo = d.metodo;
    this.valor = d.valor;
    this.valorComissao = d.valorComissao ?? 0;
    this.status = d.status ?? StatusPagamento.PENDENTE;
    this.idTransacaoGateway = d.idTransacaoGateway ?? '';
    this.codigoPix = d.codigoPix ?? '';
    this.finalCartao = d.finalCartao ?? '';
    this.motivoRecusa = d.motivoRecusa ?? '';
    this.criadoEm = d.criadoEm ?? agora();
    this.pagoEm = d.pagoEm ?? 0;
  }

  get reserva() { return Repositorio.consultar('reservas', this.reservaId); }
  get reembolsos() { return Repositorio.listar('reembolsos', (r) => r.pagamentoId === this.id); }

  // [US12 UC13 RN3]
  async iniciar(cartao) {
    if (Pagamento.emAndamento.has(this.reservaId)) return false;
    exigir(this.reserva.status === StatusReserva.PRE_RESERVADA, 'A pré-reserva já expirou.');
    Pagamento.emAndamento.add(this.reservaId);
    Repositorio.cadastrar('pagamentos', this);
    try {
      const resposta = await gateway.criarCobranca(this, cartao);
      Repositorio.sincronizar();
      Repositorio.consultar('pagamentos', this.id).processarResposta(resposta);
      return true;
    } catch (erro) {
      Repositorio.consultar('pagamentos', this.id).cancelar();
      throw erro;
    } finally {
      Pagamento.emAndamento.delete(this.reservaId);
      Repositorio.salvar();
    }
  }

  // [US12 UC13 RN3]
  processarResposta(resposta) {
    ReservaService.liberarHorariosExpirados();
    exigir(this.reserva.status === StatusReserva.PRE_RESERVADA, 'A pré-reserva terminou enquanto o pagamento era processado. Nada foi cobrado.');
    this.idTransacaoGateway = resposta.id;
    this.codigoPix = resposta.codigoPix;
    this.finalCartao = resposta.finalCartao;
    if (resposta.status === StatusPagamento.RECUSADO) this.recusar(resposta.motivo);
    if (resposta.status === StatusPagamento.APROVADO) this.confirmar();
  }

  /* Aviso do gateway (webhook): aprova o pagamento e confirma a reserva. */
  // [US12 UC13 RN8]
  confirmar() {
    ReservaService.liberarHorariosExpirados();
    exigir(this.status === StatusPagamento.PENDENTE, 'Este pagamento não está mais pendente.');
    this.reserva.confirmar();
    this.status = StatusPagamento.APROVADO;
    this.reserva.pagamentos.forEach((p) => p.cancelar()); // outras tentativas que ficaram pendentes
    this.pagoEm = agora();
    this.valorComissao = this.calcularComissao();
    const { quadra, jogador, data, horaInicio } = this.reserva;
    NotificacaoService.notificar(jogador, `Reserva confirmada: ${semSelo(quadra.nome)}, ${dataBR(data)} às ${horaInicio}.`);
    NotificacaoService.notificar(quadra.proprietario, `Nova reserva confirmada em ${semSelo(quadra.nome)}: ${dataBR(data)} às ${horaInicio}.`);
    Repositorio.salvar();
  }

  // [US12 UC13]
  recusar(motivo) {
    this.status = StatusPagamento.RECUSADO;
    this.motivoRecusa = motivo;
  }

  // [US12 UC13 RN3]
  cancelar() {
    if (this.status === StatusPagamento.PENDENTE) this.status = StatusPagamento.CANCELADO;
  }

  // [US13 US20 UC14 UC21 RN6]
  calcularTotalReembolsado() {
    return centavos(soma(this.reembolsos.map((r) => r.valor)));
  }

  // [US12 US20 UC13 UC21 RN8]
  calcularComissao() {
    return centavos((this.valor - this.calcularTotalReembolsado()) * Pagamento.TAXA_COMISSAO);
  }
}

class Reembolso {
  constructor(d) {
    this.id = d.id ?? novoId('rf');
    this.pagamentoId = d.pagamentoId;
    this.valor = d.valor;
    this.status = d.status ?? StatusReembolso.PENDENTE;
    this.data = d.data ?? agora();
  }

  get pagamento() { return Repositorio.consultar('pagamentos', this.pagamentoId); }

  /* Se o gateway falhar, o reembolso fica PENDENTE para análise. */
  // [US13 US08 UC14 UC09 RN6]
  async solicitar() {
    this.registrar();
    try {
      await gateway.estornar(this);
      this.status = StatusReembolso.CONCLUIDO;
    } catch (erro) {
      if (!(erro instanceof ErroDeGateway)) throw erro;
      this.status = StatusReembolso.PENDENTE;
    }
    Repositorio.sincronizar();
    Repositorio.consultar('reembolsos', this.id).status = this.status;
    this.pagamento.valorComissao = this.pagamento.calcularComissao();
    Repositorio.salvar();
  }

  // [US08 US13 UC09 UC14 RN6]
  registrar() {
    const restante = centavos(this.pagamento.valor - this.pagamento.calcularTotalReembolsado());
    exigir(this.valor <= restante, 'O reembolso passa do valor pago.');
    Repositorio.cadastrar('reembolsos', this);
  }
}

class Avaliacao {
  constructor(d) {
    this.id = d.id ?? novoId('a');
    this.reservaId = d.reservaId;
    this.jogadorId = d.jogadorId;
    this.quadraId = d.quadraId;
    this.nota = Number(d.nota);
    this.comentario = d.comentario ?? '';
    this.data = d.data ?? agora();
  }

  get reserva() { return Repositorio.consultar('reservas', this.reservaId); }
  get jogador() { return Repositorio.consultar('usuarios', this.jogadorId); }

  // [US19 UC19]
  validarNota() {
    exigir(Number.isInteger(this.nota) && this.nota >= 1 && this.nota <= 5, 'A nota vai de 1 a 5.');
  }

  // [US19 UC19]
  registrar() {
    exigir(this.reserva.status === StatusReserva.REALIZADA, 'Só é possível avaliar reservas concluídas.');
    this.validarNota();
    Repositorio.cadastrar('avaliacoes', this);
  }

  // [US19 UC19]
  editar(nota, comentario) {
    new Avaliacao({ nota }).validarNota();
    this.nota = Number(nota);
    this.comentario = comentario;
    this.data = agora();
    Repositorio.salvar();
  }
}

/* Resumo calculado; não é gravado. */
class LinhaResumo {
  // [US20 UC21 RN8]
  constructor(quadra, pagamentos) {
    this.quadra = quadra;
    this.quantidade = pagamentos.length;
    this.totalPago = centavos(soma(pagamentos.map((p) => p.valor)));
    this.reembolsos = centavos(soma(pagamentos.map((p) => p.calcularTotalReembolsado())));
    this.comissao = centavos(soma(pagamentos.map((p) => p.calcularComissao())));
    this.aReceber = centavos(this.totalPago - this.reembolsos - this.comissao);
  }
}

class ResumoFinanceiro {
  // [US20 UC21 RN8]
  constructor(quadras, dias) {
    const desde = dias ? agora() - dias * 864e5 : 0;
    const pagos = (q) => q.reservas.flatMap((r) => r.pagamentos).filter((p) => p.status === StatusPagamento.APROVADO && p.pagoEm >= desde);
    this.linhas = quadras.map((q) => new LinhaResumo(q, pagos(q)));
  }

  // [US20 UC21]
  totalizar(campo) {
    return centavos(soma(this.linhas.map((l) => l[campo])));
  }

  // [US20 UC21]
  temMovimento() {
    return this.linhas.some((l) => l.quantidade > 0);
  }
}
