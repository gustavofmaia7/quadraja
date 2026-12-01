'use strict';
/* Módulo Partida e times. */

class Partida {
  constructor(d) {
    this.id = d.id ?? novoId('pa');
    this.reservaId = d.reservaId;
    this.organizadorId = d.organizadorId;
    this.nome = (d.nome ?? '').trim();
    this.jogadoresPorTime = Number(d.jogadoresPorTime ?? 5);
    this.observacoes = d.observacoes ?? '';
    this.codigoConvite = d.codigoConvite ?? '';
    this.sorteioConfirmado = d.sorteioConfirmado ?? false;
  }

  get reserva() { return Repositorio.consultar('reservas', this.reservaId); }
  get organizador() { return Repositorio.consultar('usuarios', this.organizadorId); }
  get convites() { return Repositorio.listar('convites', (c) => c.partidaId === this.id); }
  get times() { return Repositorio.listar('times', (t) => t.partidaId === this.id); }

  // [US15 US16 UC16 UC17]
  static buscarPorCodigo(codigo) {
    const alvo = String(codigo ?? '').trim().toUpperCase();
    return Repositorio.listar('partidas', (p) => p.codigoConvite === alvo)[0];
  }

  // [US14 UC15 RN7]
  criar() {
    exigir(this.reserva.status === StatusReserva.CONFIRMADA, 'A partida exige uma reserva confirmada.');
    exigir(!this.reserva.partida, 'Esta reserva já tem uma partida.', 'PARTIDA_EXISTENTE');
    exigir(this.reserva.inicio > agora(), 'O horário desta reserva já começou.');
    exigir(this.nome, 'Dê um nome à partida.');
    exigir(this.jogadoresPorTime >= 1, 'Escolha quantos jogam em cada time.');
    exigir(this.calcularCapacidade() <= this.reserva.quadra.capacidade, `Esta quadra comporta até ${this.reserva.quadra.capacidade} jogadores.`);
    this.codigoConvite = this.gerarCodigo();
    Repositorio.cadastrar('partidas', this);
  }

  // [US14 US15 UC15 UC16]
  gerarCodigo() {
    const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let codigo;
    do codigo = Array.from({ length: 6 }, () => letras[Math.floor(Math.random() * letras.length)]).join('');
    while (Partida.buscarPorCodigo(codigo));
    return codigo;
  }

  // [US15 UC16]
  gerarLink() {
    return `${location.href.split('#')[0]}#${this.codigoConvite}`;
  }

  // [US14 US15 US16 UC15 UC16 UC17]
  calcularCapacidade() {
    return this.jogadoresPorTime * 2;
  }

  // [US15 US16 US17 UC16 UC17 UC18]
  estaAberta() {
    return this.reserva.status === StatusReserva.CONFIRMADA && this.reserva.termino >= agora();
  }

  /* O organizador entra como confirmado; os demais entram pelos convites aceitos. */
  // [US16 US17 UC17 UC18]
  listarConfirmados() {
    const perfil = this.organizador.perfilEsportivo;
    const lista = [new Escalacao({ jogadorId: this.organizadorId, nivel: perfil?.nivel, posicao: perfil?.posicaoPreferida })];
    this.convites.filter((c) => c.status === StatusConvite.ACEITO)
      .forEach((c) => lista.push(new Escalacao({ jogadorId: c.convidadoId, nivel: c.nivelInformado, posicao: c.posicaoInformada })));
    return lista;
  }

  // [US17 UC18]
  sortearTimes() {
    const confirmados = this.listarConfirmados();
    exigir(this.estaAberta(), 'Esta partida já aconteceu ou foi cancelada.');
    exigir(confirmados.length >= 2, 'É preciso ao menos 2 jogadores confirmados para sortear.');
    this.times.forEach((t) => t.excluir());
    this.sorteioConfirmado = false;
    const times = SorteioService.sortear(confirmados);
    times.forEach((t) => { t.partidaId = this.id; t.cadastrar(); });
    return times;
  }

  // [US17 UC18]
  confirmarSorteio() {
    exigir(this.estaAberta(), 'Esta partida já aconteceu ou foi cancelada.');
    exigir(this.times.length === 2, 'Sorteie os times antes de confirmar.');
    exigir(!this.precisaSortearDeNovo(), 'A lista de confirmados mudou. Sorteie novamente antes de confirmar.');
    this.sorteioConfirmado = true;
    this.times.flatMap((t) => t.escalacoes).filter((e) => e.jogadorId !== this.organizadorId)
      .forEach((e) => NotificacaoService.notificar(e.jogador, `Times da partida "${this.nome}" sorteados! Abra a partida para ver o seu time.`));
    Repositorio.salvar();
  }

  /* Alguém entrou, saiu ou mudou de nível ou posição depois do sorteio? */
  // [US17 UC18]
  precisaSortearDeNovo() {
    const lista = (x) => x.map((e) => [e.jogadorId, e.nivel, e.posicao].join()).sort().join(' ');
    return this.estaAberta() && this.times.length === 2 && lista(this.times.flatMap((t) => t.escalacoes)) !== lista(this.listarConfirmados());
  }

  /* Vaga aberta: o primeiro da lista de espera entra. */
  // [US16 UC17]
  chamarDaEspera() {
    const proximo = this.convites.find((c) => c.status === StatusConvite.ESPERA);
    if (!proximo || this.listarConfirmados().length >= this.calcularCapacidade()) return;
    proximo.status = StatusConvite.ACEITO;
    NotificacaoService.notificar(proximo.convidado, `Abriu uma vaga: você está confirmado em "${this.nome}".`);
  }

  // [US13 US08 UC14 UC09]
  avisarCancelamento() {
    this.convites.filter((c) => c.convidadoId && c.status !== StatusConvite.RECUSADO)
      .forEach((c) => NotificacaoService.notificar(c.convidado, `A partida "${this.nome}" foi cancelada porque a reserva da quadra foi cancelada.`));
  }
}

class Convite {
  constructor(d) {
    this.id = d.id ?? novoId('c');
    this.partidaId = d.partidaId;
    this.convidadoId = d.convidadoId ?? null;
    this.contato = String(d.contato ?? '').trim();
    this.status = d.status ?? StatusConvite.PENDENTE;
    this.nivelInformado = d.nivelInformado ?? null;
    this.posicaoInformada = d.posicaoInformada ?? null;
  }

  get partida() { return Repositorio.consultar('partidas', this.partidaId); }
  get convidado() { return this.convidadoId ? Repositorio.consultar('usuarios', this.convidadoId) : null; }

  // [US15 UC16]
  enviar() {
    const { partida } = this;
    exigir(partida.estaAberta(), 'Esta partida já aconteceu ou foi cancelada.');
    exigir(emailValido(this.contato) || soDigitos(this.contato).length >= 10, 'Contato inválido. Informe um e-mail ou telefone com DDD.');
    const ocupadas = partida.listarConfirmados().length + partida.convites.filter((c) => c.status === StatusConvite.PENDENTE).length;
    exigir(ocupadas < partida.calcularCapacidade(), 'Limite de jogadores da partida atingido.');
    exigir(!partida.convites.some((c) => mesmoContato(c.contato, this.contato)), 'Este contato já foi convidado.');
    const usuario = emailValido(this.contato) ? Usuario.buscarPorEmail(this.contato) : null;
    exigir(usuario?.id !== partida.organizadorId, 'Você já está na partida como organizador.');
    this.convidadoId = usuario instanceof Jogador ? usuario.id : null;
    Repositorio.cadastrar('convites', this);
    const texto = `${partida.organizador.nome} convidou você para a partida "${partida.nome}".`;
    if (this.convidado) NotificacaoService.notificar(this.convidado, texto);
    if (emailValido(this.contato)) NotificacaoService.enviarEmail(this.contato, `Convite para ${partida.nome}`, `${texto} Código: ${partida.codigoConvite}.`, new LinkEmail({ rotulo: 'Responder ao convite', acao: 'abrirConvite', alvo: partida.codigoConvite }));
  }

  /* Convite do jogador nesta partida; quem chega pelo código ganha um na hora. */
  // [US16 UC17]
  static buscarOuCriar(partida, jogador) {
    const doJogador = partida.convites.find((c) => c.convidadoId === jogador.id)
      ?? partida.convites.find((c) => !c.convidadoId && (mesmoContato(c.contato, jogador.email) || mesmoContato(c.contato, jogador.telefone)));
    if (doJogador) return doJogador;
    return Repositorio.cadastrar('convites', new Convite({ partidaId: partida.id, contato: jogador.email }));
  }

  // [US16 UC17]
  aceitar(jogador, nivel, posicao) {
    const { partida } = this;
    exigir(partida.estaAberta(), 'Convite expirado: a partida já aconteceu ou foi cancelada.');
    exigir(jogador instanceof Jogador, 'Entre com uma conta de jogador para responder.');
    exigir(jogador.id !== partida.organizadorId, 'Você é o organizador desta partida.');
    exigir(![StatusConvite.ACEITO, StatusConvite.ESPERA].includes(this.status), 'Você já respondeu a este convite.');
    jogador.perfilEsportivo.atualizar(nivel, posicao);
    Object.assign(this, { convidadoId: jogador.id, nivelInformado: nivel, posicaoInformada: posicao });
    if (partida.listarConfirmados().length >= partida.calcularCapacidade()) {
      this.entrarEmEspera();
      return;
    }
    this.status = StatusConvite.ACEITO;
    NotificacaoService.notificar(partida.organizador, `${jogador.nome} confirmou presença em "${partida.nome}".`);
    Repositorio.salvar();
  }

  /* Vai para o fim da fila: quem chegou antes é chamado antes. */
  // [US16 UC17]
  entrarEmEspera() {
    this.status = StatusConvite.ESPERA;
    const { convites } = Repositorio.dados;
    convites.push(...convites.splice(convites.indexOf(this), 1));
    NotificacaoService.notificar(this.partida.organizador, `${this.convidado.nome} entrou na lista de espera de "${this.partida.nome}".`);
    Repositorio.salvar();
  }

  // [US16 UC17]
  recusar(jogador) {
    this.convidadoId = jogador.id;
    this.status = StatusConvite.RECUSADO;
    NotificacaoService.notificar(this.partida.organizador, `${jogador.nome} não vai participar de "${this.partida.nome}".`);
    this.partida.chamarDaEspera();
    Repositorio.salvar();
  }

  // [US15 UC16]
  excluir() {
    exigir(this.status === StatusConvite.PENDENTE, 'Só dá para remover convite ainda sem resposta.');
    Repositorio.excluir('convites', this.id);
  }
}

/* Classe de associação entre Time e Jogador. */
class Escalacao {
  constructor(d) {
    this.jogadorId = d.jogadorId;
    this.nivel = d.nivel ?? 3;
    this.posicao = d.posicao ?? Posicao.MEIO;
  }

  get jogador() { return Repositorio.consultar('usuarios', this.jogadorId); }

  // [US17 UC18]
  verificarGoleiro() {
    return this.posicao === Posicao.GOLEIRO;
  }
}

class Time {
  constructor(d) {
    this.id = d.id ?? novoId('t');
    this.partidaId = d.partidaId;
    this.nome = d.nome;
    this.escalacoes = (d.escalacoes ?? []).map((e) => new Escalacao(e));
  }

  get nivelTotal() { return this.calcularNivelTotal(); }

  // [US17 UC18]
  cadastrar() {
    Repositorio.cadastrar('times', this);
  }

  // [US17 UC18]
  adicionarJogador(escalacao) {
    this.escalacoes.push(escalacao);
  }

  // [US17 UC18]
  calcularNivelTotal() {
    return soma(this.escalacoes.map((e) => e.nivel));
  }

  // [US17 UC18]
  excluir() {
    Repositorio.excluir('times', this.id);
  }
}
