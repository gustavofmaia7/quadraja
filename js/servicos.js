'use strict';
/* Serviços: regras que atravessam várias classes. */

class AutenticacaoService {
  // [US01 US02 UC01 RN10]
  static login(email, senha) {
    const usuario = Usuario.buscarPorEmail(email);
    exigir(usuario && usuario.autenticar(senha), 'E-mail ou senha incorretos. Confira e tente de novo.');
    AutenticacaoService.abrirSessao(usuario);
    return usuario;
  }

  // [US01 US02 UC01 UC02 UC03]
  static abrirSessao(usuario) {
    Repositorio.sessao = usuario.id;
  }

  // [US01 UC01]
  static logout() {
    Repositorio.sessao = null;
  }

  // [US01 UC01]
  static consultarUsuarioLogado() {
    const usuario = Repositorio.sessao ? Repositorio.consultar('usuarios', Repositorio.sessao) : null;
    return usuario?.status === StatusUsuario.ATIVO ? usuario : null;
  }

  /* A resposta é a mesma quando o e-mail não existe, para não revelar quem tem conta. */
  // [US01 UC01]
  static recuperarSenha(email) {
    const usuario = Usuario.buscarPorEmail(email);
    if (!usuario) return;
    usuario.tokenRedefinicao = novoId('rs');
    NotificacaoService.enviarEmail(usuario.email, 'Redefinição de senha do QuadraJá', `Olá, ${usuario.nome}! Use o link para criar uma nova senha.`, new LinkEmail({ rotulo: 'Criar nova senha', acao: 'abrirRedefinicao', alvo: usuario.tokenRedefinicao }));
    Repositorio.salvar();
  }

  // [US03 US05 US07 US08 US11 US12 UC04 UC06 UC08 UC09 UC12 UC13 RN4]
  static verificarPermissao(usuario, recurso) {
    if (!usuario) return false;
    if (recurso instanceof Quadra) return recurso.estabelecimento.proprietarioId === usuario.id;
    if (recurso instanceof Estabelecimento) return recurso.proprietarioId === usuario.id;
    if (recurso instanceof Reserva) return recurso.jogadorId === usuario.id;
    if (recurso instanceof Partida) return recurso.organizadorId === usuario.id || recurso.convites.some((c) => c.convidadoId === usuario.id && [StatusConvite.ACEITO, StatusConvite.ESPERA].includes(c.status));
    return usuario.perfil === recurso;
  }
}

class FiltroBusca {
  static LOCAL_PADRAO = 'Uberlândia';

  constructor(d = {}) {
    this.local = (d.local ?? '').trim() || FiltroBusca.LOCAL_PADRAO;
    this.data = d.data || hoje();
    this.horaMinima = d.horaMinima ?? '';
    this.precoMaximo = d.precoMaximo ?? '';
    this.notaMinima = d.notaMinima ?? '';
    this.comodidadesIds = d.comodidadesIds ?? [];
    this.ordem = d.ordem || 'preco';
  }
}

class BuscaService {
  /* Só quadras PUBLICADAS e com horário livre entram no resultado. */
  // [US09 UC10 RN1]
  static buscar(filtro) {
    const achadas = Repositorio.listar('quadras', (q) => q.status === StatusQuadra.PUBLICADA)
      .filter((q) => {
        const e = q.estabelecimento;
        return semAcento(`${e.cidade} ${e.bairro} ${e.logradouro} ${q.nome} ${e.nome}`).includes(semAcento(filtro.local));
      })
      .filter((q) => filtro.comodidadesIds.every((id) => q.comodidadesIds.includes(id)))
      .filter((q) => !filtro.notaMinima || q.calcularMediaAvaliacoes() >= Number(filtro.notaMinima))
      .filter((q) => BuscaService.listarHorarios(q, filtro).length);
    return BuscaService.ordenar(achadas, filtro);
  }

  // [US09 UC10]
  static listarHorarios(quadra, filtro) {
    return quadra.gerarHorarios(filtro.data).filter((h) => h.estaLivre()
      && (!filtro.horaMinima || h.horaInicio >= filtro.horaMinima)
      && (!filtro.precoMaximo || h.valor <= Number(filtro.precoMaximo)));
  }

  // [US09 UC10]
  static ordenar(quadras, filtro) {
    const menorPreco = (q) => Math.min(...BuscaService.listarHorarios(q, filtro).map((h) => h.valor));
    return [...quadras].sort((a, b) => (filtro.ordem === 'nota' ? b.calcularMediaAvaliacoes() - a.calcularMediaAvaliacoes() : menorPreco(a) - menorPreco(b)));
  }
}

class FiltroReserva {
  constructor(d = {}) {
    this.quadraId = d.quadraId ?? '';
    this.data = d.data ?? '';
    this.status = d.status ?? '';
  }

  // [US08 UC09]
  aceita(r) {
    return (!this.quadraId || r.quadraId === this.quadraId) && (!this.data || r.data === this.data) && (!this.status || r.status === this.status);
  }
}

class ReservaService {
  /* Retém o horário por 10 minutos; recusa se outro jogador chegou antes. */
  // [US11 UC12 RN2 RN3 RN5]
  static segurarHorario(horario, jogador) {
    exigir(jogador instanceof Jogador, 'Somente jogadores reservam horários.');
    ReservaService.liberarHorariosExpirados();
    exigir(horario && horario.quadra.estaDisponivel(horario), 'Esse horário acabou de ficar indisponível. Escolha outro.');
    const { quadraId, data, horaInicio, horaFim, valor } = horario;
    const reserva = new Reserva({ jogadorId: jogador.id, quadraId, data, horaInicio, horaFim, valorTotal: valor });
    reserva.criarPreReserva();
    return reserva;
  }

  // [US11 US12 UC12 UC13 RN3]
  static liberarHorariosExpirados() {
    const vencidas = Repositorio.listar('reservas', (r) => r.status === StatusReserva.PRE_RESERVADA && r.expiraEm <= agora());
    vencidas.forEach((r) => r.expirar());
    if (vencidas.length) Repositorio.salvar();
    return vencidas.length;
  }
}

/* Dados do cartão: usados na cobrança e nunca gravados. */
class DadosCartao {
  constructor(d = {}) {
    this.numero = soDigitos(d.numero);
    this.validade = d.validade ?? '';
    this.cvv = d.cvv ?? '';
  }

  // [US12 UC13]
  buscarErro() {
    if (!luhnValido(this.numero)) return 'Número de cartão inválido.';
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(this.validade)) return 'Validade inválida (use MM/AA).';
    const [mes, ano] = this.validade.split('/').map(Number);
    if (new Date(2000 + ano, mes, 1).getTime() <= agora()) return 'Cartão vencido.';
    if (!/^\d{3,4}$/.test(this.cvv)) return 'Código de segurança inválido.';
    return '';
  }
}

/* O que o gateway responde a uma cobrança ou a um estorno. */
class RespostaGateway {
  constructor(d) {
    this.id = d.id ?? '';
    this.status = d.status;
    this.motivo = d.motivo ?? '';
    this.codigoPix = d.codigoPix ?? '';
    this.finalCartao = d.finalCartao ?? '';
  }
}

/* Interface do gateway de pagamento («interface» no diagrama). */
class PagamentoGateway {
  // [US12 UC13]
  async criarCobranca(pagamento, cartao) { throw new TypeError('criarCobranca() deve ser implementado.'); }

  // [US08 US13 UC09 UC14]
  async estornar(reembolso) { throw new TypeError('estornar() deve ser implementado.'); }
}

/* Realização usada no MVP: imita as respostas de um gateway real, sem rede e sem dinheiro. */
class GatewaySimulado extends PagamentoGateway {
  static CARTAO_RECUSADO = '4000000000000002';

  // [US12 UC13]
  async criarCobranca(pagamento, cartao) {
    await espera(500);
    this.exigirNoAr();
    const id = `MP-TEST-${novoId('').toUpperCase()}`;
    if (pagamento.metodo === MetodoPagamento.PIX) {
      const valor = pagamento.valor.toFixed(2);
      const codigoPix = `00020126580014BR.GOV.BCB.PIX0136quadraja-${id}520400005303986540${valor.length}${valor}5802BR5909QUADRAJA 6009UBERLANDIA62070503***6304D1A9`;
      return new RespostaGateway({ id, status: StatusPagamento.PENDENTE, codigoPix });
    }
    const erro = cartao.buscarErro();
    if (erro) return new RespostaGateway({ status: StatusPagamento.RECUSADO, motivo: erro });
    if (cartao.numero === GatewaySimulado.CARTAO_RECUSADO) return new RespostaGateway({ status: StatusPagamento.RECUSADO, motivo: 'Pagamento recusado pelo emissor (cartão de teste sem saldo).' });
    return new RespostaGateway({ id, status: StatusPagamento.APROVADO, finalCartao: cartao.numero.slice(-4) });
  }

  // [US08 US13 UC09 UC14]
  async estornar(reembolso) {
    await espera(300);
    this.exigirNoAr();
    return new RespostaGateway({ id: `RF-${reembolso.pagamento.idTransacaoGateway}`, status: StatusReembolso.CONCLUIDO });
  }

  // [US08 US12 US13 UC09 UC13 UC14]
  exigirNoAr() {
    if (Repositorio.dados.gatewayForaDoAr) throw new ErroDeGateway('O gateway de pagamento está fora do ar. Seu horário continua retido até o fim do prazo.');
  }
}
const gateway = new GatewaySimulado();

class SorteioService {
  /* Divide os confirmados em dois times de força parecida:
     1) ordena por nível (empates embaralhados); com número ímpar, guarda o último de linha;
     2) separa os goleiros; 3) põe cada jogador no time menor ou, no empate, no mais fraco;
     4) o jogador a mais entra no time de menor nível total; 5) troca pares enquanto a diferença diminuir. */
  // [US17 UC18]
  static sortear(confirmados) {
    const ordem = embaralhar(confirmados).sort((x, y) => y.nivel - x.nivel);
    const ultimoDeLinha = ordem.findLastIndex((e) => !e.verificarGoleiro());
    const excedente = ordem.length % 2 ? ordem.splice(ultimoDeLinha < 0 ? ordem.length - 1 : ultimoDeLinha, 1)[0] : null;
    const a = new Time({ nome: 'Time A' });
    const b = new Time({ nome: 'Time B' });
    ordem.filter((e) => e.verificarGoleiro()).forEach((e, i) => (i % 2 ? b : a).adicionarJogador(e));
    ordem.filter((e) => !e.verificarGoleiro()).forEach((e) => {
      const empate = a.escalacoes.length === b.escalacoes.length;
      const vaiParaA = a.escalacoes.length < b.escalacoes.length || (empate && a.calcularNivelTotal() <= b.calcularNivelTotal());
      (vaiParaA ? a : b).adicionarJogador(e);
    });
    if (excedente) (a.calcularNivelTotal() <= b.calcularNivelTotal() ? a : b).adicionarJogador(excedente);
    while (SorteioService.trocarPar(a, b));
    return [a, b];
  }

  // [US17 UC18]
  static trocarPar(a, b) {
    const diferenca = a.calcularNivelTotal() - b.calcularNivelTotal();
    for (let i = 0; i < a.escalacoes.length; i++) {
      for (let j = 0; j < b.escalacoes.length; j++) {
        const [x, y] = [a.escalacoes[i], b.escalacoes[j]];
        if (x.verificarGoleiro() || y.verificarGoleiro()) continue;
        if (Math.abs(diferenca - 2 * (x.nivel - y.nivel)) < Math.abs(diferenca)) {
          a.escalacoes[i] = y;
          b.escalacoes[j] = x;
          return true;
        }
      }
    }
    return false;
  }
}

class NotificacaoService {
  // [US05 US06 US08 US11 US12 US13 US15 US16 US17 UC06 UC07 UC09 UC12 UC13 UC14 UC16 UC17 UC18]
  static notificar(usuario, mensagem) {
    if (usuario && usuario.status === StatusUsuario.ATIVO) new Notificacao({ usuarioId: usuario.id, mensagem }).registrar();
  }

  // [US01 US02 US15 UC01 UC02 UC03 UC16]
  static enviarEmail(destinatario, assunto, texto, link) {
    new EmailSimulado({ destinatario, assunto, texto, link }).registrar();
  }

  // [US18]
  static listar(usuario) {
    return Repositorio.listar('notificacoes', (n) => n.usuarioId === usuario.id).sort((a, b) => b.data - a.data);
  }

  // [US18]
  static marcarTodasComoLidas(usuario) {
    NotificacaoService.listar(usuario).forEach((n) => n.marcarComoLida());
  }
}
