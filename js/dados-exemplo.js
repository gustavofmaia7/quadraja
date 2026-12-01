'use strict';
/* Carga inicial. Todos os dados são fictícios; a senha das contas de teste é demo123. */
function carregarExemplo() {
  Repositorio.esvaziar();
  const dominio = '@quadraja.demo';
  const base = { telefone: '(34) 99999-0000', senha: 'demo123', emailConfirmado: true, termosAceitosEm: agora() };
  const todosOsDias = [0, 1, 2, 3, 4, 5, 6];

  ['Vestiário', 'Estacionamento', 'Iluminação', 'Churrasqueira', 'Bar', 'Wi-Fi', 'Arquibancada']
    .forEach((nome, i) => Repositorio.cadastrar('comodidades', new Comodidade({ id: `co${i + 1}`, nome })));
  const ids = (...nomes) => Comodidade.listar().filter((c) => nomes.includes(c.nome)).map((c) => c.id);

  new Administrador({ ...base, id: 'u_admin', nome: 'Marina (administradora)', email: `marina${dominio}` }).cadastrar();
  const antonio = new Proprietario({ ...base, id: 'u_antonio', nome: 'Seu Antônio', email: `antonio${dominio}` });
  const lucia = new Proprietario({ ...base, id: 'u_lucia', nome: 'Dona Lúcia', email: `lucia${dominio}` });
  antonio.cadastrar();
  lucia.cadastrar();
  const amigos = [['rafael', 'Rafael', 4, 'MEIO'], ['camila', 'Camila', 3, 'DEFESA'], ['ana', 'Ana', 3, 'MEIO'], ['beto', 'Beto', 4, 'ATAQUE'], ['carla', 'Carla', 2, 'DEFESA'],
    ['diego', 'Diego', 5, 'ATAQUE'], ['edu', 'Edu', 3, 'GOLEIRO'], ['fabi', 'Fabi', 4, 'MEIO'], ['gui', 'Gui', 3, 'DEFESA']];
  amigos.forEach(([id, nome, nivel, posicao]) => {
    const j = new Jogador({ ...base, id: `u_${id}`, nome, email: id + dominio });
    j.cadastrar();
    j.perfilEsportivo.atualizar(nivel, Posicao[posicao]);
  });

  antonio.cadastrarEstabelecimento(new Estabelecimento({ id: 'e1', nome: `${SELO_FICTICIO} Arena Boa Bola`, documento: cnpjCompleto('123456780001'), telefone: '(34) 3200-0001', logradouro: 'Av. das Palmeiras', numero: '1200', bairro: 'Santa Mônica', cidade: 'Uberlândia', uf: 'MG', cep: '38400-000', latitude: -18.9186, longitude: -48.2566 }));
  lucia.cadastrarEstabelecimento(new Estabelecimento({ id: 'e2', nome: `${SELO_FICTICIO} Society do Bairro`, documento: cnpjCompleto('987654320001'), telefone: '(34) 3200-0002', logradouro: 'Rua Goiás', numero: '88', bairro: 'Centro', cidade: 'Uberlândia', uf: 'MG', cep: '38400-100', latitude: -18.9146, longitude: -48.2754 }));

  function novaQuadra(dono, dados, { fotos, abre, fecha, faixas, status }) {
    const q = new Quadra({ regras: 'Proibido calçado com trava de alumínio. Chegue 10 minutos antes.', ...dados, nome: `${SELO_FICTICIO} ${dados.nome}` });
    dono.cadastrarQuadra(q);
    fotos.forEach((n) => new FotoQuadra({ quadraId: q.id, url: `svg:${n}` }).adicionar());
    todosOsDias.forEach((diaSemana) => new HorarioFuncionamento({ quadraId: q.id, diaSemana, horaInicio: abre, horaFim: fecha }).cadastrar());
    faixas.forEach(([diasSemana, horaInicio, horaFim, valorHora]) => new FaixaPreco({ quadraId: q.id, diasSemana, horaInicio, horaFim, valorHora }).cadastrar());
    q.status = status;
  }
  const tresFaixas = (tarde, noite, fimDeSemana) => [[[1, 2, 3, 4, 5], '17:00', '19:00', tarde], [[1, 2, 3, 4, 5], '19:00', '23:00', noite], [[0, 6], '17:00', '23:00', fimDeSemana]];
  const { PUBLICADA, EM_VALIDACAO } = StatusQuadra;
  novaQuadra(antonio, { id: 'q1', nome: 'Quadra 1 · Sintético', tipoPiso: 'Sintético', dimensoes: '40 x 20 m', capacidade: 14, descricao: 'Gramado sintético de última geração, drenagem completa e iluminação LED.', comodidadesIds: ids('Vestiário', 'Estacionamento', 'Iluminação', 'Bar') }, { fotos: [0, 1, 2], abre: '17:00', fecha: '23:00', faixas: tresFaixas(90, 130, 150), status: PUBLICADA });
  novaQuadra(antonio, { id: 'q2', nome: 'Quadra 2 · Grama natural', tipoPiso: 'Grama natural', dimensoes: '42 x 22 m', capacidade: 14, descricao: 'Grama natural bem cuidada, ideal para jogos de fim de semana.', prazoCancelamentoHoras: 12, comodidadesIds: ids('Vestiário', 'Iluminação', 'Churrasqueira') }, { fotos: [3, 1], abre: '18:00', fecha: '23:00', faixas: [[todosOsDias, '18:00', '23:00', 110]], status: PUBLICADA });
  novaQuadra(antonio, { id: 'q3', nome: 'Quadra 3 · Coberta', tipoPiso: 'Sintético', dimensoes: '38 x 18 m', capacidade: 12, descricao: 'Quadra coberta, joga até na chuva.', comodidadesIds: ids('Vestiário', 'Iluminação') }, { fotos: [2], abre: '17:00', fecha: '22:00', faixas: tresFaixas(100, 140, 160), status: EM_VALIDACAO });
  novaQuadra(lucia, { id: 'q4', nome: 'Society Centro', tipoPiso: 'Sintético', dimensoes: '36 x 18 m', capacidade: 12, descricao: 'Quadra no centro, fácil acesso.', comodidadesIds: ids('Iluminação', 'Estacionamento', 'Wi-Fi') }, { fotos: [1, 0], abre: '18:00', fecha: '22:00', faixas: [[todosOsDias, '18:00', '22:00', 100]], status: PUBLICADA });

  function novaReserva(jogadorId, quadraId, dias, hora, status) {
    const h = Repositorio.consultar('quadras', quadraId).buscarHorario(somarDias(hoje(), dias), hora);
    const r = Repositorio.cadastrar('reservas', new Reserva({ jogadorId, quadraId, data: h.data, horaInicio: h.horaInicio, horaFim: h.horaFim, valorTotal: h.valor, status, prazoCancelamentoHoras: h.quadra.prazoCancelamentoHoras, criadaEm: h.inicio - 5 * 864e5 }));
    const p = Repositorio.cadastrar('pagamentos', new Pagamento({ reservaId: r.id, metodo: MetodoPagamento.PIX, valor: h.valor, status: StatusPagamento.APROVADO, idTransacaoGateway: `MP-TEST-${novoId('').toUpperCase()}`, criadoEm: h.inicio - 5 * 864e5, pagoEm: h.inicio - 5 * 864e5 }));
    p.valorComissao = p.calcularComissao();
    return r;
  }
  const { REALIZADA, CONFIRMADA } = StatusReserva;
  novaReserva('u_rafael', 'q1', -3, '19:00', REALIZADA);
  const rAna = novaReserva('u_ana', 'q1', -5, '20:00', REALIZADA);
  const rBeto = novaReserva('u_beto', 'q1', -8, '21:00', REALIZADA);
  const rCamila = novaReserva('u_camila', 'q2', -2, '20:00', REALIZADA);
  rAna.jogador.avaliar(rAna, 5, 'Gramado ótimo e iluminação perfeita.');
  rBeto.jogador.avaliar(rBeto, 4, 'Boa estrutura, vestiário limpo.');
  rCamila.jogador.avaliar(rCamila, 5, 'Grama natural impecável.');

  const futura = novaReserva('u_rafael', 'q1', 2, '20:00', CONFIRMADA);
  const partida = Repositorio.cadastrar('partidas', new Partida({ id: 'pa1', reservaId: futura.id, organizadorId: 'u_rafael', nome: 'Pelada dos amigos', jogadoresPorTime: 6, observacoes: 'Cada um leva uma camisa branca e uma preta.', codigoConvite: 'AMIGOS7' }));
  amigos.slice(2).forEach(([id, , nivel, posicao]) => Repositorio.cadastrar('convites', new Convite({ partidaId: partida.id, convidadoId: `u_${id}`, contato: id + dominio, status: StatusConvite.ACEITO, nivelInformado: nivel, posicaoInformada: Posicao[posicao] })));
  Repositorio.cadastrar('convites', new Convite({ partidaId: partida.id, convidadoId: 'u_camila', contato: `camila${dominio}` }));
  Repositorio.cadastrar('convites', new Convite({ partidaId: partida.id, contato: '(34) 98888-7777' }));

  Repositorio.dados.notificacoes = [];
  Repositorio.dados.emails = [];
  NotificacaoService.notificar(Repositorio.consultar('usuarios', 'u_camila'), 'Rafael convidou você para a partida "Pelada dos amigos".');
  NotificacaoService.notificar(Repositorio.consultar('usuarios', 'u_admin'), 'Nova quadra aguardando validação: Quadra 3 · Coberta.');
}
