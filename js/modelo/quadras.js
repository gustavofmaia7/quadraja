'use strict';
/* Módulo Quadra e agenda. */

class Estabelecimento {
  constructor(d) {
    this.id = d.id ?? novoId('e');
    this.proprietarioId = d.proprietarioId;
    this.nome = (d.nome ?? '').trim();
    this.documento = soDigitos(d.documento);
    for (const campo of ['telefone', 'logradouro', 'numero', 'bairro', 'cidade', 'uf', 'cep']) this[campo] = String(d[campo] ?? '').trim();
    this.uf = this.uf.toUpperCase();
    this.latitude = d.latitude ?? null;
    this.longitude = d.longitude ?? null;
  }

  get proprietario() {
    return Repositorio.consultar('usuarios', this.proprietarioId);
  }

  // [US02 UC03]
  validarDocumento() {
    return this.documento.length === 11 ? cpfValido(this.documento) : cnpjValido(this.documento);
  }

  // [US02 UC03]
  validarCadastro() {
    exigir(this.nome && telefoneValido(this.telefone), 'Informe o nome e o telefone com DDD do estabelecimento.');
    exigir(this.temEnderecoCompleto(), 'Complete o endereço do estabelecimento.');
    exigir(this.validarDocumento(), 'CNPJ ou CPF inválido. Confira os números.');
    exigir(!Repositorio.listar('estabelecimentos', (e) => e.id !== this.id && e.documento === this.documento).length, 'Este documento já está cadastrado.');
  }

  // [US02 US05 UC03 UC06]
  temEnderecoCompleto() {
    return [this.logradouro, this.numero, this.bairro, this.cidade, this.uf, this.cep].every(Boolean);
  }

  // [US02 UC03 RN4]
  atualizar(dados) {
    const antes = { ...this };
    for (const campo of ['nome', 'telefone', 'logradouro', 'numero', 'bairro', 'cidade']) if (dados[campo] !== undefined) this[campo] = dados[campo].trim();
    try { this.validarCadastro(); } catch (e) { Object.assign(this, antes); throw e; }
    Repositorio.salvar();
  }

  // [US03 UC04 RN4]
  listarQuadras() {
    return Repositorio.listar('quadras', (q) => q.estabelecimentoId === this.id);
  }
}

class Comodidade {
  constructor(d) {
    this.id = d.id ?? novoId('co');
    this.nome = d.nome;
  }

  // [US03 US09]
  static listar() {
    return Repositorio.listar('comodidades');
  }
}

class Quadra {
  constructor(d) {
    this.id = d.id ?? novoId('q');
    this.estabelecimentoId = d.estabelecimentoId;
    this.nome = (d.nome ?? '').trim();
    this.tipoPiso = d.tipoPiso ?? 'Sintético';
    this.dimensoes = d.dimensoes ?? '';
    this.capacidade = Number(d.capacidade ?? 14);
    this.descricao = d.descricao ?? '';
    this.regras = d.regras ?? '';
    this.prazoCancelamentoHoras = Number(d.prazoCancelamentoHoras ?? 24);
    this.duracaoPeriodoMin = Number(d.duracaoPeriodoMin ?? 60);
    this.status = d.status ?? StatusQuadra.RASCUNHO;
    this.comodidadesIds = d.comodidadesIds ?? [];
  }

  get estabelecimento() { return Repositorio.consultar('estabelecimentos', this.estabelecimentoId); }
  get proprietario() { return this.estabelecimento.proprietario; }
  get comodidades() { return Comodidade.listar().filter((c) => this.comodidadesIds.includes(c.id)); }
  get fotos() { return Repositorio.listar('fotos', (f) => f.quadraId === this.id).sort((a, b) => a.ordem - b.ordem); }
  get horarios() { return Repositorio.listar('horarios', (h) => h.quadraId === this.id).sort((a, b) => a.diaSemana - b.diaSemana); }
  get faixas() { return Repositorio.listar('faixas', (f) => f.quadraId === this.id); }
  get bloqueios() { return Repositorio.listar('bloqueios', (b) => b.quadraId === this.id).sort((a, b) => (a.data + a.horaInicio).localeCompare(b.data + b.horaInicio)); }
  get validacoes() { return Repositorio.listar('validacoes', (v) => v.quadraId === this.id).sort((a, b) => b.data - a.data); }
  get reservas() { return Repositorio.listar('reservas', (r) => r.quadraId === this.id); }
  get avaliacoes() { return Repositorio.listar('avaliacoes', (a) => a.quadraId === this.id).sort((a, b) => b.data - a.data); }

  // [US03 US07 UC04 UC08]
  validarDados() {
    exigir(this.nome, 'Informe o nome da quadra.');
    exigir(this.capacidade > 0, 'Informe uma capacidade maior que zero.');
    exigir(this.prazoCancelamentoHoras >= 0, 'O prazo de cancelamento não pode ser negativo.');
  }

  // [US03 US07 UC08]
  editar(dados) {
    const antes = { ...this };
    Object.assign(this, new Quadra({ ...this, ...dados, id: this.id, estabelecimentoId: this.estabelecimentoId, status: this.status }));
    try { this.validarDados(); } catch (e) { Object.assign(this, antes); throw e; }
    Repositorio.salvar();
  }

  // [US04 UC05]
  definirDuracao(minutos) {
    exigir([60, 90].includes(minutos), 'Escolha 60 ou 90 minutos.');
    this.duracaoPeriodoMin = minutos;
    Repositorio.salvar();
  }

  // [US05 US06 US07 UC06 UC07 UC08]
  validarCompletude() {
    const faltas = [];
    if (!this.nome) faltas.push('Nome da quadra');
    if (!(this.capacidade > 0)) faltas.push('Capacidade');
    if (!this.fotos.length) faltas.push('Ao menos uma foto');
    if (!this.estabelecimento.temEnderecoCompleto()) faltas.push('Endereço do estabelecimento');
    if (!this.horarios.length) faltas.push('Horários de funcionamento');
    if (!this.faixas.length) faltas.push('Faixas de preço');
    else if (this.horarios.length && !DIAS.some((_, i) => this.gerarHorarios(somarDias(hoje(), i)).length)) faltas.push('Preço que cubra algum horário de funcionamento');
    return faltas;
  }

  /* ----- estados: RASCUNHO/RECUSADA → EM_VALIDACAO → PUBLICADA/RECUSADA; PUBLICADA ↔ INATIVA ----- */
  // [US05 UC06]
  enviarParaValidacao() {
    exigir([StatusQuadra.RASCUNHO, StatusQuadra.RECUSADA].includes(this.status), 'Esta quadra não está em rascunho nem recusada.');
    const faltas = this.validarCompletude();
    exigir(!faltas.length, `Faltam itens: ${faltas.join(', ')}`);
    this.status = StatusQuadra.EM_VALIDACAO;
    Repositorio.salvar();
  }

  // [US06 UC07 RN1]
  publicar() {
    exigir(this.status === StatusQuadra.EM_VALIDACAO, 'Só é possível publicar quadra em validação.');
    exigir(!this.validarCompletude().length, 'O cadastro da quadra está incompleto.');
    this.status = StatusQuadra.PUBLICADA;
    Repositorio.salvar();
  }

  // [US06 UC07]
  recusar() {
    exigir(this.status === StatusQuadra.EM_VALIDACAO, 'Só é possível recusar quadra em validação.');
    this.status = StatusQuadra.RECUSADA;
    Repositorio.salvar();
  }

  // [US07 UC08]
  inativar() {
    exigir(!this.temReservaFutura(), `Há reservas futuras. Cancele as confirmadas antes de inativar; as que estão em pagamento são pagas ou liberadas em até ${Reserva.MINUTOS_RETENCAO} minutos.`);
    exigir(this.status === StatusQuadra.PUBLICADA, 'Só é possível inativar quadra publicada.');
    this.status = StatusQuadra.INATIVA;
    Repositorio.salvar();
  }

  // [US07 UC08]
  temReservaFutura() {
    return this.reservas.some((r) => r.estaAtiva() && r.inicio > agora() && [StatusReserva.PRE_RESERVADA, StatusReserva.CONFIRMADA].includes(r.status));
  }

  /* Quadra publicada ou em validação não pode perder o último item obrigatório. */
  // [US05 US07 UC06 UC08]
  exigirItemRestante(quantidade, item) {
    const visivel = [StatusQuadra.PUBLICADA, StatusQuadra.EM_VALIDACAO].includes(this.status);
    exigir(!visivel || quantidade > 1, `Quadra publicada ou em validação precisa de ao menos ${item}.`);
  }

  // [US07 UC08]
  reativar() {
    exigir(this.status === StatusQuadra.INATIVA, 'Esta quadra não está inativa.');
    const faltas = this.validarCompletude();
    exigir(!faltas.length, `Complete o cadastro antes de reativar: ${faltas.join(', ')}`);
    this.status = StatusQuadra.PUBLICADA;
    Repositorio.salvar();
  }

  // [US04 US09 US10 US11 UC05 UC10 UC11 UC12]
  gerarHorarios(data) {
    if (!dataValida(data)) return [];
    const dia = diaDaSemana(data);
    const duracao = this.duracaoPeriodoMin;
    const lista = [];
    for (const h of this.horarios.filter((x) => x.diaSemana === dia)) {
      for (let m = emMinutos(h.horaInicio); m + duracao <= emMinutos(h.horaFim); m += duracao) {
        const faixa = this.faixas.findLast((f) => f.abrange(dia, emHora(m))); // se duas se cruzam, vale a mais recente
        if (!faixa) continue;
        const horario = new HorarioDisponivel({ quadraId: this.id, data, horaInicio: emHora(m), horaFim: emHora(m + duracao), valor: faixa.calcularValor(duracao) });
        horario.situacao = this.verificarSituacao(horario);
        lista.push(horario);
      }
    }
    return lista.sort((a, b) => a.horaInicio.localeCompare(b.horaInicio));
  }

  // [US04 US09 US10 US11 UC05 UC10 UC11 UC12 RN2 RN3 RN9]
  verificarSituacao(horario) {
    if (this.bloqueios.some((b) => b.abrange(horario))) return SituacaoHorario.BLOQUEADO;
    const ocupado = this.reservas.some((r) => r.estaAtiva() && r.data === horario.data && sobrepoe(r.horaInicio, r.horaFim, horario.horaInicio, horario.horaFim));
    if (ocupado) return SituacaoHorario.RESERVADO;
    return horario.inicio < agora() ? SituacaoHorario.ENCERRADO : SituacaoHorario.LIVRE;
  }

  // [US11 UC12 RN1 RN2]
  estaDisponivel(horario) {
    return this.status === StatusQuadra.PUBLICADA && this.verificarSituacao(horario) === SituacaoHorario.LIVRE;
  }

  // [US10 US11 UC11 UC12]
  buscarHorario(data, horaInicio) {
    return this.gerarHorarios(data).find((h) => h.horaInicio === horaInicio);
  }

  // [US09 US10 UC10 UC11]
  buscarProximaDataLivre(data) {
    for (let i = 1; i <= 14; i++) {
      const d = somarDias(data, i);
      if (this.gerarHorarios(d).some((h) => h.estaLivre())) return d;
    }
    return '';
  }

  // [US09 US10 US19 UC11 UC19]
  calcularMediaAvaliacoes() {
    const notas = this.avaliacoes.map((a) => a.nota);
    return notas.length ? soma(notas) / notas.length : 0;
  }
}

class FotoQuadra {
  static TAMANHO_MAXIMO = 8e6;

  constructor(d) {
    this.id = d.id ?? novoId('ft');
    this.quadraId = d.quadraId;
    this.url = d.url;
    this.ordem = d.ordem ?? 0;
  }

  get quadra() { return Repositorio.consultar('quadras', this.quadraId); }

  // [US03 US07 UC04]
  adicionar() {
    this.ordem = this.quadra.fotos.length;
    Repositorio.cadastrar('fotos', this);
  }

  // [US07 UC08]
  tornarCapa() {
    const outras = this.quadra.fotos.filter((f) => f.id !== this.id);
    [this, ...outras].forEach((f, i) => { f.ordem = i; });
    Repositorio.salvar();
  }

  // [US07 UC08]
  remover() {
    this.quadra.exigirItemRestante(this.quadra.fotos.length, 'uma foto');
    Repositorio.excluir('fotos', this.id);
    this.quadra.fotos.forEach((f, i) => { f.ordem = i; });
    Repositorio.salvar();
  }
}

class HorarioFuncionamento {
  constructor(d) {
    this.id = d.id ?? novoId('h');
    this.quadraId = d.quadraId;
    this.diaSemana = Number(d.diaSemana);
    this.horaInicio = d.horaInicio;
    this.horaFim = d.horaFim;
  }

  get quadra() { return Repositorio.consultar('quadras', this.quadraId); }

  // [US04 UC05]
  validarIntervalo() {
    return horaValida(this.horaInicio) && horaValida(this.horaFim) && this.horaFim > this.horaInicio;
  }

  /* Um dia pode ter mais de um turno; turno que cruza outro o substitui. */
  // [US04 UC05]
  cadastrar() {
    exigir(this.validarIntervalo(), 'O horário de fechamento deve ser depois da abertura.');
    Repositorio.listar('horarios', (h) => h.quadraId === this.quadraId && h.diaSemana === this.diaSemana && sobrepoe(h.horaInicio, h.horaFim, this.horaInicio, this.horaFim)).forEach((h) => Repositorio.excluir('horarios', h.id));
    Repositorio.cadastrar('horarios', this);
  }

  // [US04 US07 UC05]
  excluir() {
    this.quadra.exigirItemRestante(this.quadra.horarios.length, 'um horário de funcionamento');
    Repositorio.excluir('horarios', this.id);
  }
}

class FaixaPreco {
  constructor(d) {
    this.id = d.id ?? novoId('fx');
    this.quadraId = d.quadraId;
    this.diasSemana = (d.diasSemana ?? []).map(Number);
    this.horaInicio = d.horaInicio;
    this.horaFim = d.horaFim;
    this.valorHora = Number(d.valorHora);
  }

  get quadra() { return Repositorio.consultar('quadras', this.quadraId); }

  // [US04 US07 UC05 UC08]
  validarIntervalo() {
    return horaValida(this.horaInicio) && horaValida(this.horaFim) && this.horaFim > this.horaInicio;
  }

  // [US04 US07 UC05 UC08 RN5]
  cadastrar() {
    exigir(this.diasSemana.length, 'Escolha ao menos um dia da semana.');
    exigir(this.validarIntervalo(), 'O horário final deve ser depois do inicial.');
    exigir(this.valorHora > 0, 'O valor deve ser maior que zero.');
    Repositorio.cadastrar('faixas', this);
  }

  // [US04 US09 US10 UC05 UC10 UC11]
  abrange(diaSemana, hora) {
    return this.diasSemana.includes(diaSemana) && this.horaInicio <= hora && hora < this.horaFim;
  }

  // [US04 US09 US10 UC05 UC10 UC11]
  calcularValor(duracaoMin) {
    return centavos((this.valorHora * duracaoMin) / 60);
  }

  // [US04 US07 UC05 RN5]
  excluir() {
    this.quadra.exigirItemRestante(this.quadra.faixas.length, 'uma faixa de preço');
    Repositorio.excluir('faixas', this.id);
  }
}

class BloqueioHorario {
  constructor(d) {
    this.id = d.id ?? novoId('b');
    this.quadraId = d.quadraId;
    this.data = d.data;
    this.horaInicio = d.horaInicio;
    this.horaFim = d.horaFim;
    this.motivo = d.motivo ?? '';
  }

  get quadra() { return Repositorio.consultar('quadras', this.quadraId); }

  // [US04 US07 UC05 UC08]
  validarIntervalo() {
    return dataValida(this.data) && horaValida(this.horaInicio) && horaValida(this.horaFim) && this.horaFim > this.horaInicio;
  }

  // [US04 US07 UC05 UC08 RN9]
  buscarConflito() {
    return this.quadra.reservas.find((r) => r.estaAtiva() && r.data === this.data && sobrepoe(r.horaInicio, r.horaFim, this.horaInicio, this.horaFim));
  }

  // [US04 US07 UC05 UC08 RN9]
  cadastrar() {
    exigir(this.validarIntervalo(), 'O horário final deve ser depois do inicial.');
    const conflito = this.buscarConflito();
    const emPagamento = conflito?.status === StatusReserva.PRE_RESERVADA;
    exigir(!conflito, `Há uma reserva ${emPagamento ? 'em pagamento' : 'confirmada'} em ${dataBR(this.data)} às ${conflito?.horaInicio}. ${emPagamento ? `Aguarde até ${Reserva.MINUTOS_RETENCAO} minutos: ela será paga ou liberada.` : 'Cancele-a em Reservas antes de bloquear.'}`);
    Repositorio.cadastrar('bloqueios', this);
  }

  // [US04 UC05 RN9]
  abrange(horario) {
    return this.data === horario.data && sobrepoe(this.horaInicio, this.horaFim, horario.horaInicio, horario.horaFim);
  }

  // [US07 UC08]
  excluir() {
    Repositorio.excluir('bloqueios', this.id);
  }
}

class ValidacaoQuadra {
  constructor(d) {
    this.id = d.id ?? novoId('v');
    this.quadraId = d.quadraId;
    this.administradorId = d.administradorId;
    this.resultado = d.resultado;
    this.justificativa = d.justificativa ?? '';
    this.data = d.data ?? agora();
  }

  get quadra() { return Repositorio.consultar('quadras', this.quadraId); }

  // [US06 UC07]
  registrar() {
    Repositorio.cadastrar('validacoes', this);
  }
}

/* Horário calculado a partir da agenda; não é gravado. */
class HorarioDisponivel {
  constructor(d) {
    this.quadraId = d.quadraId;
    this.data = d.data;
    this.horaInicio = d.horaInicio;
    this.horaFim = d.horaFim;
    this.valor = d.valor;
    this.situacao = d.situacao ?? SituacaoHorario.LIVRE;
  }

  get quadra() { return Repositorio.consultar('quadras', this.quadraId); }
  get inicio() { return new Date(`${this.data}T${this.horaInicio}:00`).getTime(); }

  // [US09 US10 US11 UC11 UC12]
  estaLivre() {
    return this.situacao === SituacaoHorario.LIVRE;
  }
}
