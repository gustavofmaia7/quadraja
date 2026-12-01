// Modelo de classes de projeto: fonte única do diagrama, das tabelas e do teste de conformidade (testes/conformidade.mjs).
// vis nome: Tipo = inicial {marcas}   |   vis nome(param: Tipo): Retorno {marcas}
// fk = campos do código que implementam associações (não são desenhados como atributos).
export const ENUMERACOES = {
  PerfilUsuario: ['JOGADOR', 'PROPRIETARIO', 'ADMIN'],
  StatusUsuario: ['ATIVO', 'EXCLUIDO'],
  Posicao: ['GOLEIRO', 'DEFESA', 'MEIO', 'ATAQUE'],
  StatusQuadra: ['RASCUNHO', 'EM_VALIDACAO', 'PUBLICADA', 'RECUSADA', 'INATIVA'],
  ResultadoValidacao: ['APROVADA', 'RECUSADA'],
  SituacaoHorario: ['LIVRE', 'RESERVADO', 'BLOQUEADO', 'ENCERRADO'],
  StatusReserva: ['PRE_RESERVADA', 'CONFIRMADA', 'CANCELADA', 'REALIZADA', 'NAO_COMPARECEU', 'EXPIRADA'],
  MetodoPagamento: ['PIX', 'CARTAO'],
  StatusPagamento: ['PENDENTE', 'APROVADO', 'RECUSADO', 'CANCELADO'],
  StatusReembolso: ['PENDENTE', 'CONCLUIDO'],
  StatusConvite: ['PENDENTE', 'ACEITO', 'RECUSADO', 'ESPERA'],
};

const c = (nome, modulo, op) => ({ nome, modulo, estereotipo: 'persistent', atributos: [], metodos: [], fk: [], ...op });
export const CLASSES = [
  /* ===== Usuários ===== */
  c('Usuario', 'usuarios', { abstrata: true, atributos: ['+ LIMITE_FALHAS: int = 5 {static}', '+ MINUTOS_BLOQUEIO: int = 15 {static}', '# id: String', '# nome: String', '# email: String', '# telefone: String', '# senhaHash: String', '# perfil: PerfilUsuario', '# status: StatusUsuario = ATIVO', '# emailConfirmado: boolean = false', '# termosAceitosEm: DateTime', '# tentativasFalhas: int = 0', '# bloqueadoAte: DateTime [0..1]', '# tokenRedefinicao: String [0..1]', '# criadoEm: DateTime'],
    metodos: ['+ identificarClasse(perfil: PerfilUsuario): Class {static}', '+ buscarPorEmail(email: String): Usuario [0..1] {static}', '+ cadastrar(): void {abstract}', '# validarCadastro(): void', '# solicitarConfirmacaoDeEmail(): void', '+ confirmarEmail(): void', '+ autenticar(senha: String): boolean', '- registrarFalhaLogin(): void', '+ redefinirSenha(novaSenha: String): void', '+ atualizar(nome: String, telefone: String): void', '+ encerrarConta(): void'] }),
  c('Jogador', 'usuarios', { super: 'Usuario', metodos: ['+ cadastrar(): void', '- vincularConvites(): void', '+ reservar(horario: HorarioDisponivel): Reserva', '+ cancelarReserva(reserva: Reserva): Reembolso [0..1]', '+ criarPartida(reserva: Reserva, nome: String, jogadoresPorTime: int, observacoes: String): Partida', '+ consultarHistorico(): Reserva [0..*]', '+ consultarPartidas(): Convite [0..*]', '+ consultarConvitesPendentes(): Convite [0..*]', '+ avaliar(reserva: Reserva, nota: int, comentario: String): Avaliacao', '+ encerrarConta(): void'] }),
  c('PerfilEsportivo', 'usuarios', { fk: ['jogadorId'], atributos: ['- id: String', '- nivel: int = 3 {1..5}', '- posicaoPreferida: Posicao = MEIO'], metodos: ['+ cadastrar(): void', '+ atualizar(nivel: int, posicao: Posicao): void'] }),
  c('Proprietario', 'usuarios', { super: 'Usuario', metodos: ['+ cadastrar(): void', '+ cadastrarEstabelecimento(estabelecimento: Estabelecimento): void', '+ cadastrarQuadra(quadra: Quadra): void', '+ solicitarPublicacao(quadra: Quadra): void', '+ listarReservas(filtro: FiltroReserva): Reserva [0..*]', '+ cancelarReserva(reserva: Reserva, justificativa: String): Reembolso [0..1]', '+ consultarResumoFinanceiro(dias: int): ResumoFinanceiro', '+ encerrarConta(): void'] }),
  c('Administrador', 'usuarios', { super: 'Usuario', metodos: ['+ cadastrar(): void', '+ listarQuadrasEmValidacao(): Quadra [0..*]', '+ aprovar(quadra: Quadra): ValidacaoQuadra', '+ recusar(quadra: Quadra, justificativa: String): ValidacaoQuadra', '+ encerrarConta(): void'] }),
  c('Notificacao', 'usuarios', { fk: ['usuarioId'], atributos: ['- id: String', '- mensagem: String', '- data: DateTime', '- lida: boolean = false'], metodos: ['+ registrar(): void', '+ marcarComoLida(): void'] }),
  c('EmailSimulado', 'usuarios', { atributos: ['- id: String', '- destinatario: String', '- assunto: String', '- texto: String', '- link: LinkEmail [0..1]', '- data: DateTime'], metodos: ['+ registrar(): void'] }),
  c('LinkEmail', 'usuarios', { estereotipo: 'dataType', atributos: ['- rotulo: String', '- acao: String', '- alvo: String'] }),
  /* ===== Quadra e agenda ===== */
  c('Estabelecimento', 'quadras', { fk: ['proprietarioId'], atributos: ['- id: String', '- nome: String', '- documento: String', '- telefone: String', '- logradouro: String', '- numero: String', '- bairro: String', '- cidade: String', '- uf: String', '- cep: String', '- latitude: double [0..1]', '- longitude: double [0..1]'], metodos: ['+ validarDocumento(): boolean', '+ validarCadastro(): void', '+ temEnderecoCompleto(): boolean', '+ atualizar(dados: Estabelecimento): void', '+ listarQuadras(): Quadra [0..*]'] }),
  c('Quadra', 'quadras', { fk: ['estabelecimentoId', 'comodidadesIds'], atributos: ['- id: String', '- nome: String', '- tipoPiso: String', '- dimensoes: String', '- capacidade: int', '- descricao: String', '- regras: String', '- prazoCancelamentoHoras: int = 24', '- duracaoPeriodoMin: int = 60', '- status: StatusQuadra = RASCUNHO'],
    metodos: ['+ validarDados(): void', '+ editar(dados: Quadra): void', '+ definirDuracao(minutos: int): void', '+ validarCompletude(): String [0..*]', '+ enviarParaValidacao(): void', '+ publicar(): void', '+ recusar(): void', '+ inativar(): void', '+ reativar(): void', '+ temReservaFutura(): boolean', '+ exigirItemRestante(quantidade: int, item: String): void', '+ gerarHorarios(data: Date): HorarioDisponivel [0..*]', '- verificarSituacao(horario: HorarioDisponivel): SituacaoHorario', '+ estaDisponivel(horario: HorarioDisponivel): boolean', '+ buscarHorario(data: Date, horaInicio: Hora): HorarioDisponivel [0..1]', '+ buscarProximaDataLivre(data: Date): Date [0..1]', '+ calcularMediaAvaliacoes(): double'] }),
  c('FotoQuadra', 'quadras', { fk: ['quadraId'], atributos: ['+ TAMANHO_MAXIMO: int = 8000000 {static}', '- id: String', '- url: String', '- ordem: int'], metodos: ['+ adicionar(): void', '+ tornarCapa(): void', '+ remover(): void'] }),
  c('Comodidade', 'quadras', { atributos: ['- id: String', '- nome: String'], metodos: ['+ listar(): Comodidade [0..*] {static}'] }),
  c('HorarioFuncionamento', 'quadras', { fk: ['quadraId'], atributos: ['- id: String', '- diaSemana: int {0..6}', '- horaInicio: Hora', '- horaFim: Hora'], metodos: ['+ validarIntervalo(): boolean', '+ cadastrar(): void', '+ excluir(): void'] }),
  c('FaixaPreco', 'quadras', { fk: ['quadraId'], atributos: ['- id: String', '- diasSemana: int [1..7]', '- horaInicio: Hora', '- horaFim: Hora', '- valorHora: double'], metodos: ['+ validarIntervalo(): boolean', '+ cadastrar(): void', '+ abrange(diaSemana: int, hora: Hora): boolean', '+ calcularValor(duracaoMin: int): double', '+ excluir(): void'] }),
  c('BloqueioHorario', 'quadras', { fk: ['quadraId'], atributos: ['- id: String', '- data: Date', '- horaInicio: Hora', '- horaFim: Hora', '- motivo: String'], metodos: ['+ validarIntervalo(): boolean', '+ buscarConflito(): Reserva [0..1]', '+ cadastrar(): void', '+ abrange(horario: HorarioDisponivel): boolean', '+ excluir(): void'] }),
  c('ValidacaoQuadra', 'quadras', { fk: ['quadraId', 'administradorId'], atributos: ['- id: String', '- resultado: ResultadoValidacao', '- justificativa: String [0..1]', '- data: DateTime'], metodos: ['+ registrar(): void'] }),
  c('HorarioDisponivel', 'quadras', { estereotipo: '', fk: ['quadraId'], atributos: ['- data: Date', '- horaInicio: Hora', '- horaFim: Hora', '- valor: double', '- situacao: SituacaoHorario = LIVRE'], metodos: ['+ estaLivre(): boolean'] }),
  /* ===== Reserva e pagamento ===== */
  c('Reserva', 'reservas', { fk: ['jogadorId', 'quadraId'], atributos: ['+ MINUTOS_RETENCAO: int = 10 {static}', '- id: String', '- data: Date', '- horaInicio: Hora', '- horaFim: Hora', '- valorTotal: double', '- prazoCancelamentoHoras: int', '- status: StatusReserva = PRE_RESERVADA', '- expiraEm: DateTime [0..1]', '- criadaEm: DateTime'],
    metodos: ['+ estaAtiva(): boolean', '+ criarPreReserva(): void', '+ confirmar(): void', '+ cancelar(): void', '+ expirar(): void', '+ marcarRealizada(): void', '+ marcarNaoCompareceu(): void', '- exigirJogoIniciado(): void', '+ estaNoPrazoGratuito(): boolean', '+ calcularReembolso(peloProprietario: boolean): double'] }),
  c('Pagamento', 'reservas', { fk: ['reservaId'], internos: ['emAndamento'], atributos: ['+ TAXA_COMISSAO: double = 0.1 {static}', '- id: String', '- metodo: MetodoPagamento', '- valor: double', '- valorComissao: double = 0', '- status: StatusPagamento = PENDENTE', '- idTransacaoGateway: String', '- codigoPix: String [0..1]', '- finalCartao: String [0..1]', '- motivoRecusa: String [0..1]', '- criadoEm: DateTime', '- pagoEm: DateTime [0..1]'],
    metodos: ['+ iniciar(cartao: DadosCartao): boolean', '- processarResposta(resposta: RespostaGateway): void', '+ confirmar(): void', '+ recusar(motivo: String): void', '+ cancelar(): void', '+ calcularTotalReembolsado(): double', '+ calcularComissao(): double'] }),
  c('Reembolso', 'reservas', { fk: ['pagamentoId'], atributos: ['- id: String', '- valor: double', '- status: StatusReembolso = PENDENTE', '- data: DateTime'], metodos: ['+ solicitar(): void', '- registrar(): void'] }),
  c('Avaliacao', 'reservas', { fk: ['reservaId', 'jogadorId', 'quadraId'], atributos: ['- id: String', '- nota: int {1..5}', '- comentario: String', '- data: DateTime'], metodos: ['- validarNota(): void', '+ registrar(): void', '+ editar(nota: int, comentario: String): void'] }),
  c('LinhaResumo', 'reservas', { estereotipo: '', fk: ['quadra'], atributos: ['- quantidade: int', '- totalPago: double', '- reembolsos: double', '- comissao: double', '- aReceber: double'] }),
  c('ResumoFinanceiro', 'reservas', { estereotipo: '', fk: ['linhas'], metodos: ['+ totalizar(campo: String): double', '+ temMovimento(): boolean'] }),
  /* ===== Partida e times ===== */
  c('Partida', 'partidas', { fk: ['reservaId', 'organizadorId'], atributos: ['- id: String', '- nome: String', '- jogadoresPorTime: int = 5', '- observacoes: String', '- codigoConvite: String', '- sorteioConfirmado: boolean = false'],
    metodos: ['+ buscarPorCodigo(codigo: String): Partida [0..1] {static}', '+ criar(): void', '- gerarCodigo(): String', '+ gerarLink(): String', '+ calcularCapacidade(): int', '+ estaAberta(): boolean', '+ listarConfirmados(): Escalacao [1..*]', '+ sortearTimes(): Time [2]', '+ confirmarSorteio(): void', '+ precisaSortearDeNovo(): boolean', '+ chamarDaEspera(): void', '+ avisarCancelamento(): void'] }),
  c('Convite', 'partidas', { fk: ['partidaId', 'convidadoId'], atributos: ['- id: String', '- contato: String', '- status: StatusConvite = PENDENTE', '- nivelInformado: int [0..1] {1..5}', '- posicaoInformada: Posicao [0..1]'], metodos: ['+ enviar(): void', '+ buscarOuCriar(partida: Partida, jogador: Jogador): Convite {static}', '+ aceitar(jogador: Jogador, nivel: int, posicao: Posicao): void', '- entrarEmEspera(): void', '+ recusar(jogador: Jogador): void', '+ excluir(): void'] }),
  c('Time', 'partidas', { fk: ['partidaId', 'escalacoes'], atributos: ['- id: String', '- nome: String', '- /nivelTotal: int'], metodos: ['+ cadastrar(): void', '+ adicionarJogador(escalacao: Escalacao): void', '+ calcularNivelTotal(): int', '+ excluir(): void'] }),
  c('Escalacao', 'partidas', { fk: ['jogadorId'], atributos: ['- nivel: int {1..5}', '- posicao: Posicao'], metodos: ['+ verificarGoleiro(): boolean'] }),
  /* ===== Serviços, gateway e persistência ===== */
  c('AutenticacaoService', 'servicos', { estereotipo: 'service', metodos: ['+ login(email: String, senha: String): Usuario {static}', '+ abrirSessao(usuario: Usuario): void {static}', '+ logout(): void {static}', '+ consultarUsuarioLogado(): Usuario [0..1] {static}', '+ recuperarSenha(email: String): void {static}', '+ verificarPermissao(usuario: Usuario, recurso: Object): boolean {static}'] }),
  c('BuscaService', 'servicos', { estereotipo: 'service', metodos: ['+ buscar(filtro: FiltroBusca): Quadra [0..*] {static}', '+ listarHorarios(quadra: Quadra, filtro: FiltroBusca): HorarioDisponivel [0..*] {static}', '- ordenar(quadras: Quadra [0..*], filtro: FiltroBusca): Quadra [0..*] {static}'] }),
  c('FiltroBusca', 'servicos', { estereotipo: 'dataType', fk: [], atributos: ['+ LOCAL_PADRAO: String = Uberlândia {static}', '- local: String', '- data: Date', '- horaMinima: Hora [0..1]', '- precoMaximo: double [0..1]', '- notaMinima: double [0..1]', '- comodidadesIds: String [0..*]', '- ordem: String = preco'] }),
  c('FiltroReserva', 'servicos', { estereotipo: 'dataType', atributos: ['- quadraId: String [0..1]', '- data: Date [0..1]', '- status: StatusReserva [0..1]'], metodos: ['+ aceita(r: Reserva): boolean'] }),
  c('ReservaService', 'servicos', { estereotipo: 'service', metodos: ['+ segurarHorario(horario: HorarioDisponivel, jogador: Jogador): Reserva {static}', '+ liberarHorariosExpirados(): int {static}'] }),
  c('PagamentoGateway', 'servicos', { estereotipo: 'interface', metodos: ['+ criarCobranca(pagamento: Pagamento, cartao: DadosCartao): RespostaGateway', '+ estornar(reembolso: Reembolso): RespostaGateway'] }),
  c('GatewaySimulado', 'servicos', { estereotipo: '', realiza: 'PagamentoGateway', atributos: ['+ CARTAO_RECUSADO: String {static}'], metodos: ['+ criarCobranca(pagamento: Pagamento, cartao: DadosCartao): RespostaGateway', '+ estornar(reembolso: Reembolso): RespostaGateway', '+ exigirNoAr(): void'] }),
  c('RespostaGateway', 'servicos', { estereotipo: 'dataType', atributos: ['- id: String', '- status: String', '- motivo: String', '- codigoPix: String', '- finalCartao: String'] }),
  c('DadosCartao', 'servicos', { estereotipo: 'dataType', atributos: ['- numero: String', '- validade: String', '- cvv: String'], metodos: ['+ buscarErro(): String'] }),
  c('SorteioService', 'servicos', { estereotipo: 'service', metodos: ['+ sortear(confirmados: Escalacao [2..*]): Time [2] {static}', '- trocarPar(a: Time, b: Time): boolean {static}'] }),
  c('NotificacaoService', 'servicos', { estereotipo: 'service', metodos: ['+ notificar(usuario: Usuario, mensagem: String): void {static}', '+ enviarEmail(destinatario: String, assunto: String, texto: String, link: LinkEmail): void {static}', '+ listar(usuario: Usuario): Notificacao [0..*] {static}', '+ marcarTodasComoLidas(usuario: Usuario): void {static}'] }),
  c('Repositorio', 'servicos', { estereotipo: 'service', internos: ['CHAVE', 'CHAVE_SESSAO', 'dados', 'gravado', 'sessao', 'CLASSES', 'sessaoNaMemoria'], metodos: ['+ esvaziar(): void {static}', '+ carregar(): boolean {static}', '+ sincronizar(): boolean {static}', '+ salvar(): void {static}', '+ cadastrar(colecao: String, objeto: Object): Object {static}', '+ consultar(colecao: String, id: String): Object [0..1] {static}', '+ listar(colecao: String, filtro: Function): Object [0..*] {static}', '+ excluir(colecao: String, id: String): void {static}'] }),
];

// tipo: associacao | agregacao | composicao (losango em "de"); a leitura vai de "de" para "para".
// ida = membro de "de" que chega a "para"; volta = membro de "para" que chega a "de". Só ida ou só volta: seta no diagrama; os dois: sem seta.
const a = (de, mDe, nome, mPara, para, tipo, ida, volta, op = {}) => ({ de, mDe, nome, mPara, para, tipo, ida, volta, ...op });
export const ASSOCIACOES = [
  a('Jogador', '1', 'possui', '1', 'PerfilEsportivo', 'composicao', 'perfilEsportivo', ''),
  a('Usuario', '1', 'recebe', '0..*', 'Notificacao', 'composicao', 'notificacoes', ''),
  a('Proprietario', '1', 'administra', '1..*', 'Estabelecimento', 'associacao', 'estabelecimentos', 'proprietario'),
  a('Estabelecimento', '1', 'oferece', '0..*', 'Quadra', 'composicao', 'listarQuadras', 'estabelecimento'),
  a('Quadra', '1', 'exibe', '0..*', 'FotoQuadra', 'composicao', 'fotos', 'quadra'),
  a('Quadra', '1', 'abre em', '0..*', 'HorarioFuncionamento', 'composicao', 'horarios', 'quadra'),
  a('Quadra', '1', 'cobra por', '0..*', 'FaixaPreco', 'composicao', 'faixas', 'quadra'),
  a('Quadra', '1', 'fecha em', '0..*', 'BloqueioHorario', 'composicao', 'bloqueios', 'quadra'),
  a('Quadra', '0..*', 'inclui', '0..*', 'Comodidade', 'agregacao', 'comodidades', ''),
  a('Quadra', '1', 'calcula', '0..*', 'HorarioDisponivel', 'associacao', 'gerarHorarios', 'quadra'),
  a('Administrador', '1', 'registra', '0..*', 'ValidacaoQuadra', 'associacao', 'aprovar', ''),
  a('ValidacaoQuadra', '0..*', 'valida', '1', 'Quadra', 'associacao', 'quadra', 'validacoes'),
  a('Jogador', '1', 'faz', '0..*', 'Reserva', 'associacao', 'consultarHistorico', 'jogador'),
  a('Reserva', '0..*', 'ocupa', '1', 'Quadra', 'associacao', 'quadra', 'reservas'),
  a('Reserva', '1', 'gera', '0..*', 'Pagamento', 'composicao', 'pagamentos', 'reserva'),
  a('Pagamento', '1', 'origina', '0..*', 'Reembolso', 'composicao', 'reembolsos', 'pagamento'),
  a('Reserva', '1', 'recebe', '0..1', 'Avaliacao', 'associacao', 'avaliacao', 'reserva'),
  a('Jogador', '1', 'escreve', '0..*', 'Avaliacao', 'associacao', 'avaliar', 'jogador'),
  a('Avaliacao', '0..*', 'avalia', '1', 'Quadra', 'associacao', '', 'avaliacoes'),
  a('Reserva', '1', 'sedia', '0..1', 'Partida', 'associacao', 'partida', 'reserva'),
  a('Jogador', '1', 'organiza', '0..*', 'Partida', 'associacao', 'criarPartida', 'organizador', { papelDe: 'organizador' }),
  a('Partida', '1', 'envia', '0..*', 'Convite', 'composicao', 'convites', 'partida'),
  a('Jogador', '0..1', 'responde', '0..*', 'Convite', 'associacao', 'consultarPartidas', 'convidado', { papelDe: 'convidado' }),
  a('Partida', '1', 'forma', '0..2', 'Time', 'composicao', 'times', ''),
  a('Time', '0..*', 'escala', '1..*', 'Jogador', 'agregacao', 'escalacoes', '', { classe: 'Escalacao' }),
  a('ResumoFinanceiro', '1', 'agrupa', '0..*', 'LinhaResumo', 'composicao', 'linhas', ''),
  a('LinhaResumo', '0..*', 'resume', '1', 'Quadra', 'associacao', 'quadra', ''),
];
// dependências («use») dos serviços e entre classes
export const DEPENDENCIAS = [
  ['AutenticacaoService', 'Usuario'], ['BuscaService', 'Quadra'], ['BuscaService', 'FiltroBusca'], ['Proprietario', 'FiltroReserva'], ['Proprietario', 'ResumoFinanceiro'],
  ['Jogador', 'ReservaService'], ['ReservaService', 'Reserva'], ['Pagamento', 'PagamentoGateway'], ['Reembolso', 'PagamentoGateway'], ['PagamentoGateway', 'DadosCartao'], ['PagamentoGateway', 'RespostaGateway'],
  ['Partida', 'SorteioService'], ['SorteioService', 'Time'], ['NotificacaoService', 'Notificacao'], ['NotificacaoService', 'EmailSimulado'], ['Proprietario', 'AutenticacaoService'], ['Pagamento', 'ReservaService'],
  ...['Usuario', 'Jogador', 'Proprietario', 'Administrador', 'Reserva', 'Pagamento', 'Partida', 'Convite', 'AutenticacaoService'].map((x) => [x, 'NotificacaoService']),
];
