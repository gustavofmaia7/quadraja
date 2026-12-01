# Rastreabilidade

Gerado por `node testes/rastreabilidade.mjs --gravar` a partir das marcas `[US.. UC.. RN..]` do código. US = história de usuário, UC = caso de uso, RN = regra de negócio.

## Do requisito para o código

| Requisito | Telas | Ações e formulários | Métodos do modelo | Testes |
|---|---|---|---|---|
| US01 | [`V.auth`](../js/telas.js#L137), [`V.redefinir`](../js/telas.js#L156), [`V.emails`](../js/telas.js#L161), [`V.perfil`](../js/telas.js#L421) | [`A.sair`](../js/controle.js#L57), [`A.linkDoEmail`](../js/controle.js#L59), [`F.login`](../js/controle.js#L198), [`F.recuperar`](../js/controle.js#L200), [`F.novaSenha`](../js/controle.js#L202), [`F.regJog`](../js/controle.js#L204), [`F.perfil`](../js/controle.js#L325) | [`AutenticacaoService.login`](../js/servicos.js#L6), [`AutenticacaoService.abrirSessao`](../js/servicos.js#L14), [`AutenticacaoService.logout`](../js/servicos.js#L19), [`AutenticacaoService.consultarUsuarioLogado`](../js/servicos.js#L24), [`AutenticacaoService.recuperarSenha`](../js/servicos.js#L31), [`NotificacaoService.enviarEmail`](../js/servicos.js#L249), [`Usuario.identificarClasse`](../js/modelo/usuarios.js#L25), [`Usuario.buscarPorEmail`](../js/modelo/usuarios.js#L30), [`Usuario.cadastrar`](../js/modelo/usuarios.js#L37), [`Usuario.validarCadastro`](../js/modelo/usuarios.js#L42), [`Usuario.solicitarConfirmacaoDeEmail`](../js/modelo/usuarios.js#L50), [`Usuario.confirmarEmail`](../js/modelo/usuarios.js#L55), [`Usuario.autenticar`](../js/modelo/usuarios.js#L61), [`Usuario.registrarFalhaLogin`](../js/modelo/usuarios.js#L72), [`Usuario.redefinirSenha`](../js/modelo/usuarios.js#L84), [`Usuario.atualizar`](../js/modelo/usuarios.js#L94), [`Jogador.cadastrar`](../js/modelo/usuarios.js#L122), [`PerfilEsportivo.cadastrar`](../js/modelo/usuarios.js#L214), [`EmailSimulado.registrar`](../js/modelo/notificacoes.js#L36) | T1, T2, T4, T38, T39, T40 |
| US02 | [`V.auth`](../js/telas.js#L137), [`V.painel`](../js/telas.js#L358) | [`A.ptab`](../js/controle.js#L144), [`F.login`](../js/controle.js#L198), [`F.regProp`](../js/controle.js#L214), [`F.estab`](../js/controle.js#L286) | [`AutenticacaoService.login`](../js/servicos.js#L6), [`AutenticacaoService.abrirSessao`](../js/servicos.js#L14), [`Usuario.identificarClasse`](../js/modelo/usuarios.js#L25), [`Usuario.buscarPorEmail`](../js/modelo/usuarios.js#L30), [`Usuario.cadastrar`](../js/modelo/usuarios.js#L37), [`Usuario.validarCadastro`](../js/modelo/usuarios.js#L42), [`Usuario.autenticar`](../js/modelo/usuarios.js#L61), [`Usuario.atualizar`](../js/modelo/usuarios.js#L94), [`Proprietario.cadastrar`](../js/modelo/usuarios.js#L242), [`Proprietario.cadastrarEstabelecimento`](../js/modelo/usuarios.js#L249), [`Estabelecimento.validarDocumento`](../js/modelo/quadras.js#L26), [`Estabelecimento.validarCadastro`](../js/modelo/quadras.js#L31), [`Estabelecimento.atualizar`](../js/modelo/quadras.js#L39), [`EmailSimulado.registrar`](../js/modelo/notificacoes.js#L36) | T5 |
| US03 | [`V.painel`](../js/telas.js#L358), [`V.quadraEdit`](../js/telas.js#L366) | [`A.ptab`](../js/controle.js#L144), [`A.fotoExemplo`](../js/controle.js#L165), [`F.quadraDados`](../js/controle.js#L297), [`enviarFoto`](../js/controle.js#L355) | [`Proprietario.cadastrarQuadra`](../js/modelo/usuarios.js#L256), [`Estabelecimento.listarQuadras`](../js/modelo/quadras.js#L45), [`Comodidade.listar`](../js/modelo/quadras.js#L57), [`Quadra.validarDados`](../js/modelo/quadras.js#L90), [`Quadra.editar`](../js/modelo/quadras.js#L97), [`FotoQuadra.adicionar`](../js/modelo/quadras.js#L240) | T6, T7 |
| US04 | [`V.quadraEdit`](../js/telas.js#L366) | [`A.rmFunc`](../js/controle.js#L171), [`A.rmFaixa`](../js/controle.js#L173), [`F.func`](../js/controle.js#L310), [`F.duracao`](../js/controle.js#L317), [`F.faixa`](../js/controle.js#L319), [`F.bloq`](../js/controle.js#L321) | [`Quadra.definirDuracao`](../js/modelo/quadras.js#L105), [`Quadra.gerarHorarios`](../js/modelo/quadras.js#L177), [`HorarioFuncionamento.validarIntervalo`](../js/modelo/quadras.js#L273), [`HorarioFuncionamento.cadastrar`](../js/modelo/quadras.js#L279), [`HorarioFuncionamento.excluir`](../js/modelo/quadras.js#L286), [`FaixaPreco.validarIntervalo`](../js/modelo/quadras.js#L305), [`FaixaPreco.cadastrar`](../js/modelo/quadras.js#L310), [`FaixaPreco.abrange`](../js/modelo/quadras.js#L318), [`FaixaPreco.calcularValor`](../js/modelo/quadras.js#L323), [`FaixaPreco.excluir`](../js/modelo/quadras.js#L328), [`BloqueioHorario.validarIntervalo`](../js/modelo/quadras.js#L347), [`BloqueioHorario.buscarConflito`](../js/modelo/quadras.js#L352), [`BloqueioHorario.cadastrar`](../js/modelo/quadras.js#L357), [`BloqueioHorario.abrange`](../js/modelo/quadras.js#L365) | T8 |
| US05 | [`V.quadraEdit`](../js/telas.js#L366) | [`A.solicitar`](../js/controle.js#L159) | [`NotificacaoService.notificar`](../js/servicos.js#L244), [`Proprietario.solicitarPublicacao`](../js/modelo/usuarios.js#L263), [`Quadra.validarCompletude`](../js/modelo/quadras.js#L112), [`Quadra.enviarParaValidacao`](../js/modelo/quadras.js#L126), [`Quadra.exigirItemRestante`](../js/modelo/quadras.js#L164), [`Notificacao.registrar`](../js/modelo/notificacoes.js#L14) | T9, T56 |
| US06 | [`V.admin`](../js/telas.js#L395), [`V.avisos`](../js/telas.js#L414) | [`A.aprovar`](../js/controle.js#L179), [`A.recusando`](../js/controle.js#L181), [`F.recusar`](../js/controle.js#L323) | [`NotificacaoService.notificar`](../js/servicos.js#L244), [`Administrador.cadastrar`](../js/modelo/usuarios.js#L313), [`Administrador.listarQuadrasEmValidacao`](../js/modelo/usuarios.js#L319), [`Administrador.aprovar`](../js/modelo/usuarios.js#L324), [`Administrador.recusar`](../js/modelo/usuarios.js#L333), [`Quadra.publicar`](../js/modelo/quadras.js#L135), [`Quadra.recusar`](../js/modelo/quadras.js#L143), [`ValidacaoQuadra.registrar`](../js/modelo/quadras.js#L388), [`Notificacao.registrar`](../js/modelo/notificacoes.js#L14) | T10, T11 |
| US07 | [`V.quadraEdit`](../js/telas.js#L366) | [`A.inativar`](../js/controle.js#L161), [`A.reativar`](../js/controle.js#L163), [`A.fotoExemplo`](../js/controle.js#L165), [`A.capa`](../js/controle.js#L167), [`A.rmFoto`](../js/controle.js#L169), [`A.rmFunc`](../js/controle.js#L171), [`A.rmFaixa`](../js/controle.js#L173), [`A.rmBloq`](../js/controle.js#L175), [`F.quadraDados`](../js/controle.js#L297), [`F.bloq`](../js/controle.js#L321) | [`AutenticacaoService.verificarPermissao`](../js/servicos.js#L40), [`Quadra.editar`](../js/modelo/quadras.js#L97), [`Quadra.inativar`](../js/modelo/quadras.js#L150), [`Quadra.temReservaFutura`](../js/modelo/quadras.js#L158), [`Quadra.exigirItemRestante`](../js/modelo/quadras.js#L164), [`Quadra.reativar`](../js/modelo/quadras.js#L170), [`FotoQuadra.adicionar`](../js/modelo/quadras.js#L240), [`FotoQuadra.tornarCapa`](../js/modelo/quadras.js#L246), [`FotoQuadra.remover`](../js/modelo/quadras.js#L253), [`HorarioFuncionamento.excluir`](../js/modelo/quadras.js#L286), [`FaixaPreco.excluir`](../js/modelo/quadras.js#L328), [`BloqueioHorario.buscarConflito`](../js/modelo/quadras.js#L352), [`BloqueioHorario.cadastrar`](../js/modelo/quadras.js#L357), [`BloqueioHorario.excluir`](../js/modelo/quadras.js#L370) | T12, T54 |
| US08 | [`V.painel`](../js/telas.js#L358), [`V.avisos`](../js/telas.js#L414) | [`A.ptab`](../js/controle.js#L144), [`A.detalhar`](../js/controle.js#L146), [`A.marcar`](../js/controle.js#L148), [`A.cancP`](../js/controle.js#L155), [`F.frp`](../js/controle.js#L288), [`F.cancProp`](../js/controle.js#L290) | [`AutenticacaoService.verificarPermissao`](../js/servicos.js#L40), [`FiltroReserva.aceita`](../js/servicos.js#L101), [`NotificacaoService.notificar`](../js/servicos.js#L244), [`Proprietario.listarReservas`](../js/modelo/usuarios.js#L271), [`Proprietario.cancelarReserva`](../js/modelo/usuarios.js#L278), [`Reserva.cancelar`](../js/modelo/reservas.js#L54), [`Reserva.marcarRealizada`](../js/modelo/reservas.js#L71), [`Reserva.marcarNaoCompareceu`](../js/modelo/reservas.js#L79), [`Reserva.exigirJogoIniciado`](../js/modelo/reservas.js#L86), [`Reserva.calcularReembolso`](../js/modelo/reservas.js#L97), [`Reembolso.solicitar`](../js/modelo/reservas.js#L205), [`Partida.avisarCancelamento`](../js/modelo/partidas.js#L110), [`Notificacao.registrar`](../js/modelo/notificacoes.js#L14) | T15, T16, T41 |
| US09 | [`V.busca`](../js/telas.js#L73) | [`A.dia`](../js/controle.js#L70), [`A.abrirQuadra`](../js/controle.js#L76), [`F.filtro`](../js/controle.js#L192) | [`BuscaService.buscar`](../js/servicos.js#L67), [`BuscaService.listarHorarios`](../js/servicos.js#L80), [`BuscaService.ordenar`](../js/servicos.js#L87), [`Comodidade.listar`](../js/modelo/quadras.js#L57), [`Quadra.gerarHorarios`](../js/modelo/quadras.js#L177), [`Quadra.estaDisponivel`](../js/modelo/quadras.js#L202), [`Quadra.buscarProximaDataLivre`](../js/modelo/quadras.js#L212), [`Quadra.calcularMediaAvaliacoes`](../js/modelo/quadras.js#L221), [`HorarioDisponivel.estaLivre`](../js/modelo/quadras.js#L408) | T17, T42, T43, T57 |
| US10 | [`V.quadra`](../js/telas.js#L108) | [`A.dia2`](../js/controle.js#L72), [`A.foto`](../js/controle.js#L74), [`A.abrirQuadra`](../js/controle.js#L76) | [`Quadra.gerarHorarios`](../js/modelo/quadras.js#L177), [`Quadra.buscarHorario`](../js/modelo/quadras.js#L207), [`Quadra.buscarProximaDataLivre`](../js/modelo/quadras.js#L212), [`Quadra.calcularMediaAvaliacoes`](../js/modelo/quadras.js#L221), [`FaixaPreco.abrange`](../js/modelo/quadras.js#L318), [`FaixaPreco.calcularValor`](../js/modelo/quadras.js#L323), [`HorarioDisponivel.estaLivre`](../js/modelo/quadras.js#L408) | T18, T44 |
| US11 | [`V.quadra`](../js/telas.js#L108), [`V.pagamento`](../js/telas.js#L192) | [`A.reservar`](../js/controle.js#L78), [`A.desistir`](../js/controle.js#L92) | [`ReservaService.segurarHorario`](../js/servicos.js#L109), [`ReservaService.liberarHorariosExpirados`](../js/servicos.js#L120), [`NotificacaoService.notificar`](../js/servicos.js#L244), [`Jogador.reservar`](../js/modelo/usuarios.js#L138), [`Quadra.verificarSituacao`](../js/modelo/quadras.js#L194), [`Quadra.estaDisponivel`](../js/modelo/quadras.js#L202), [`Quadra.buscarHorario`](../js/modelo/quadras.js#L207), [`HorarioDisponivel.estaLivre`](../js/modelo/quadras.js#L408), [`Reserva.estaAtiva`](../js/modelo/reservas.js#L31), [`Reserva.criarPreReserva`](../js/modelo/reservas.js#L37), [`Reserva.confirmar`](../js/modelo/reservas.js#L46), [`Reserva.cancelar`](../js/modelo/reservas.js#L54), [`Reserva.expirar`](../js/modelo/reservas.js#L64), [`Notificacao.registrar`](../js/modelo/notificacoes.js#L14) | T19, T21 |
| US12 | [`V.pagamento`](../js/telas.js#L192), [`V.avisos`](../js/telas.js#L414) | [`A.alternarGateway`](../js/controle.js#L40), [`A.metodo`](../js/controle.js#L96), [`A.trocarMetodo`](../js/controle.js#L98), [`A.webhookPix`](../js/controle.js#L106), [`F.pagar`](../js/controle.js#L227) | [`ReservaService.liberarHorariosExpirados`](../js/servicos.js#L120), [`DadosCartao.buscarErro`](../js/servicos.js#L137), [`PagamentoGateway.criarCobranca`](../js/servicos.js#L161), [`GatewaySimulado.criarCobranca`](../js/servicos.js#L172), [`GatewaySimulado.exigirNoAr`](../js/servicos.js#L195), [`NotificacaoService.notificar`](../js/servicos.js#L244), [`Reserva.confirmar`](../js/modelo/reservas.js#L46), [`Reserva.expirar`](../js/modelo/reservas.js#L64), [`Pagamento.iniciar`](../js/modelo/reservas.js#L126), [`Pagamento.processarResposta`](../js/modelo/reservas.js#L146), [`Pagamento.confirmar`](../js/modelo/reservas.js#L158), [`Pagamento.recusar`](../js/modelo/reservas.js#L171), [`Pagamento.cancelar`](../js/modelo/reservas.js#L177), [`Pagamento.calcularComissao`](../js/modelo/reservas.js#L187), [`Notificacao.registrar`](../js/modelo/notificacoes.js#L14) | T22, T23, T24, T45, T58 |
| US13 | [`V.minhas`](../js/telas.js#L235), [`V.avisos`](../js/telas.js#L414) | [`A.alternarGateway`](../js/controle.js#L40), [`A.cancelando`](../js/controle.js#L108), [`A.confirmarCancel`](../js/controle.js#L110) | [`PagamentoGateway.estornar`](../js/servicos.js#L164), [`GatewaySimulado.estornar`](../js/servicos.js#L188), [`GatewaySimulado.exigirNoAr`](../js/servicos.js#L195), [`NotificacaoService.notificar`](../js/servicos.js#L244), [`Jogador.cancelarReserva`](../js/modelo/usuarios.js#L143), [`Reserva.cancelar`](../js/modelo/reservas.js#L54), [`Reserva.estaNoPrazoGratuito`](../js/modelo/reservas.js#L92), [`Reserva.calcularReembolso`](../js/modelo/reservas.js#L97), [`Pagamento.calcularTotalReembolsado`](../js/modelo/reservas.js#L182), [`Reembolso.solicitar`](../js/modelo/reservas.js#L205), [`Reembolso.registrar`](../js/modelo/reservas.js#L221), [`Partida.avisarCancelamento`](../js/modelo/partidas.js#L110), [`Notificacao.registrar`](../js/modelo/notificacoes.js#L14) | T26, T27, T28, T46, T47 |
| US14 | [`V.novaPartida`](../js/telas.js#L271), [`V.partida`](../js/telas.js#L279) | [`A.criarPartida`](../js/controle.js#L122), [`F.partida`](../js/controle.js#L250) | [`Jogador.criarPartida`](../js/modelo/usuarios.js#L157), [`Partida.criar`](../js/modelo/partidas.js#L28), [`Partida.gerarCodigo`](../js/modelo/partidas.js#L39) | T29, T59 |
| US15 | [`V.emails`](../js/telas.js#L161), [`V.partida`](../js/telas.js#L279), [`V.avisos`](../js/telas.js#L414) | [`A.linkDoEmail`](../js/controle.js#L59), [`A.copiar`](../js/controle.js#L124), [`A.copiarLink`](../js/controle.js#L126), [`A.rmConvite`](../js/controle.js#L128), [`F.convidar`](../js/controle.js#L261) | [`NotificacaoService.notificar`](../js/servicos.js#L244), [`NotificacaoService.enviarEmail`](../js/servicos.js#L249), [`Jogador.vincularConvites`](../js/modelo/usuarios.js#L132), [`Partida.buscarPorCodigo`](../js/modelo/partidas.js#L22), [`Partida.gerarCodigo`](../js/modelo/partidas.js#L39), [`Partida.gerarLink`](../js/modelo/partidas.js#L48), [`Partida.calcularCapacidade`](../js/modelo/partidas.js#L53), [`Convite.enviar`](../js/modelo/partidas.js#L131), [`Convite.excluir`](../js/modelo/partidas.js#L189), [`Notificacao.registrar`](../js/modelo/notificacoes.js#L14), [`EmailSimulado.registrar`](../js/modelo/notificacoes.js#L36) | T30, T31, T50, T61 |
| US16 | [`V.codigo`](../js/telas.js#L249), [`V.convite`](../js/telas.js#L252), [`V.avisos`](../js/telas.js#L414), [`V.perfil`](../js/telas.js#L421) | [`A.irAuth`](../js/controle.js#L28), [`A.desistirVaga`](../js/controle.js#L130), [`F.codigo`](../js/controle.js#L270), [`F.responder`](../js/controle.js#L272), [`F.perfil`](../js/controle.js#L325) | [`NotificacaoService.notificar`](../js/servicos.js#L244), [`Jogador.vincularConvites`](../js/modelo/usuarios.js#L132), [`Jogador.consultarConvitesPendentes`](../js/modelo/usuarios.js#L176), [`PerfilEsportivo.atualizar`](../js/modelo/usuarios.js#L219), [`Partida.buscarPorCodigo`](../js/modelo/partidas.js#L22), [`Partida.calcularCapacidade`](../js/modelo/partidas.js#L53), [`Partida.estaAberta`](../js/modelo/partidas.js#L58), [`Partida.listarConfirmados`](../js/modelo/partidas.js#L64), [`Partida.chamarDaEspera`](../js/modelo/partidas.js#L102), [`Convite.buscarOuCriar`](../js/modelo/partidas.js#L148), [`Convite.aceitar`](../js/modelo/partidas.js#L156), [`Convite.entrarEmEspera`](../js/modelo/partidas.js#L173), [`Convite.recusar`](../js/modelo/partidas.js#L180), [`Notificacao.registrar`](../js/modelo/notificacoes.js#L14) | T32, T33, T51, T60 |
| US17 | [`V.partida`](../js/telas.js#L279), [`V.avisos`](../js/telas.js#L414) | [`A.sortear`](../js/controle.js#L132), [`A.confirmarSorteio`](../js/controle.js#L140) | [`SorteioService.sortear`](../js/servicos.js#L207), [`SorteioService.trocarPar`](../js/servicos.js#L225), [`NotificacaoService.notificar`](../js/servicos.js#L244), [`Partida.listarConfirmados`](../js/modelo/partidas.js#L64), [`Partida.sortearTimes`](../js/modelo/partidas.js#L73), [`Partida.confirmarSorteio`](../js/modelo/partidas.js#L85), [`Partida.precisaSortearDeNovo`](../js/modelo/partidas.js#L95), [`Escalacao.verificarGoleiro`](../js/modelo/partidas.js#L206), [`Time.cadastrar`](../js/modelo/partidas.js#L222), [`Time.adicionarJogador`](../js/modelo/partidas.js#L227), [`Time.calcularNivelTotal`](../js/modelo/partidas.js#L232), [`Time.excluir`](../js/modelo/partidas.js#L237), [`Notificacao.registrar`](../js/modelo/notificacoes.js#L14) | T34, T53, T62 |
| US18 | [`V.minhas`](../js/telas.js#L235) | [`A.lerTodas`](../js/controle.js#L66) | [`NotificacaoService.listar`](../js/servicos.js#L254), [`NotificacaoService.marcarTodasComoLidas`](../js/servicos.js#L259), [`Jogador.consultarHistorico`](../js/modelo/usuarios.js#L165), [`Jogador.consultarPartidas`](../js/modelo/usuarios.js#L170), [`Notificacao.marcarComoLida`](../js/modelo/notificacoes.js#L19) | T35, T63 |
| US19 | [`V.minhas`](../js/telas.js#L235) | [`A.avaliando`](../js/controle.js#L118), [`F.avaliar`](../js/controle.js#L248) | [`Jogador.avaliar`](../js/modelo/usuarios.js#L181), [`Quadra.calcularMediaAvaliacoes`](../js/modelo/quadras.js#L221), [`Avaliacao.validarNota`](../js/modelo/reservas.js#L243), [`Avaliacao.registrar`](../js/modelo/reservas.js#L248), [`Avaliacao.editar`](../js/modelo/reservas.js#L255) | T36 |
| US20 | [`V.painel`](../js/telas.js#L358) | [`A.ptab`](../js/controle.js#L144), [`A.periodo`](../js/controle.js#L157) | [`Proprietario.consultarResumoFinanceiro`](../js/modelo/usuarios.js#L293), [`Pagamento.calcularTotalReembolsado`](../js/modelo/reservas.js#L182), [`Pagamento.calcularComissao`](../js/modelo/reservas.js#L187), [`LinhaResumo.new`](../js/modelo/reservas.js#L267), [`ResumoFinanceiro.new`](../js/modelo/reservas.js#L279), [`ResumoFinanceiro.totalizar`](../js/modelo/reservas.js#L286), [`ResumoFinanceiro.temMovimento`](../js/modelo/reservas.js#L291) | T37 |
| RN1 | [`V.busca`](../js/telas.js#L73) | [`A.aprovar`](../js/controle.js#L179) | [`BuscaService.buscar`](../js/servicos.js#L67), [`Administrador.aprovar`](../js/modelo/usuarios.js#L324), [`Quadra.publicar`](../js/modelo/quadras.js#L135), [`Quadra.estaDisponivel`](../js/modelo/quadras.js#L202) | T10 |
| RN2 | — | [`A.reservar`](../js/controle.js#L78) | [`ReservaService.segurarHorario`](../js/servicos.js#L109), [`Jogador.reservar`](../js/modelo/usuarios.js#L138), [`Quadra.verificarSituacao`](../js/modelo/quadras.js#L194), [`Quadra.estaDisponivel`](../js/modelo/quadras.js#L202), [`Reserva.estaAtiva`](../js/modelo/reservas.js#L31) | T19, T48 |
| RN3 | [`V.pagamento`](../js/telas.js#L192) | [`A.reservar`](../js/controle.js#L78), [`A.webhookPix`](../js/controle.js#L106), [`F.pagar`](../js/controle.js#L227) | [`ReservaService.segurarHorario`](../js/servicos.js#L109), [`ReservaService.liberarHorariosExpirados`](../js/servicos.js#L120), [`Quadra.verificarSituacao`](../js/modelo/quadras.js#L194), [`Reserva.estaAtiva`](../js/modelo/reservas.js#L31), [`Reserva.criarPreReserva`](../js/modelo/reservas.js#L37), [`Reserva.expirar`](../js/modelo/reservas.js#L64), [`Pagamento.iniciar`](../js/modelo/reservas.js#L126), [`Pagamento.processarResposta`](../js/modelo/reservas.js#L146), [`Pagamento.cancelar`](../js/modelo/reservas.js#L177) | T20, T25 |
| RN4 | [`V.painel`](../js/telas.js#L358), [`V.quadraEdit`](../js/telas.js#L366) | [`F.estab`](../js/controle.js#L286), [`F.quadraDados`](../js/controle.js#L297) | [`AutenticacaoService.verificarPermissao`](../js/servicos.js#L40), [`Proprietario.cadastrarQuadra`](../js/modelo/usuarios.js#L256), [`Proprietario.solicitarPublicacao`](../js/modelo/usuarios.js#L263), [`Proprietario.listarReservas`](../js/modelo/usuarios.js#L271), [`Proprietario.cancelarReserva`](../js/modelo/usuarios.js#L278), [`Proprietario.consultarResumoFinanceiro`](../js/modelo/usuarios.js#L293), [`Estabelecimento.atualizar`](../js/modelo/quadras.js#L39), [`Estabelecimento.listarQuadras`](../js/modelo/quadras.js#L45) | T14, T49 |
| RN5 | [`V.quadraEdit`](../js/telas.js#L366) | [`A.rmFaixa`](../js/controle.js#L173), [`F.quadraDados`](../js/controle.js#L297), [`F.faixa`](../js/controle.js#L319) | [`Quadra.editar`](../js/modelo/quadras.js#L97), [`FaixaPreco.excluir`](../js/modelo/quadras.js#L328) | T12 |
| RN6 | — | [`A.confirmarCancel`](../js/controle.js#L110), [`A.excluirConta`](../js/controle.js#L187), [`F.cancProp`](../js/controle.js#L290) | [`Jogador.cancelarReserva`](../js/modelo/usuarios.js#L143), [`Jogador.encerrarConta`](../js/modelo/usuarios.js#L193), [`Proprietario.cancelarReserva`](../js/modelo/usuarios.js#L278), [`Reserva.estaNoPrazoGratuito`](../js/modelo/reservas.js#L92), [`Reserva.calcularReembolso`](../js/modelo/reservas.js#L97), [`Pagamento.calcularTotalReembolsado`](../js/modelo/reservas.js#L182), [`Reembolso.solicitar`](../js/modelo/reservas.js#L205) | T16, T26, T27, T52, T67 |
| RN7 | [`V.novaPartida`](../js/telas.js#L271) | [`A.criarPartida`](../js/controle.js#L122), [`F.partida`](../js/controle.js#L250) | [`Jogador.criarPartida`](../js/modelo/usuarios.js#L157), [`Partida.criar`](../js/modelo/partidas.js#L28) | T29 |
| RN8 | — | [`A.webhookPix`](../js/controle.js#L106) | [`Proprietario.consultarResumoFinanceiro`](../js/modelo/usuarios.js#L293), [`Pagamento.confirmar`](../js/modelo/reservas.js#L158), [`Pagamento.calcularComissao`](../js/modelo/reservas.js#L187), [`LinhaResumo.new`](../js/modelo/reservas.js#L267), [`ResumoFinanceiro.new`](../js/modelo/reservas.js#L279) | T37 |
| RN9 | [`V.quadraEdit`](../js/telas.js#L366) | [`F.bloq`](../js/controle.js#L321) | [`Quadra.verificarSituacao`](../js/modelo/quadras.js#L194), [`BloqueioHorario.buscarConflito`](../js/modelo/quadras.js#L352), [`BloqueioHorario.cadastrar`](../js/modelo/quadras.js#L357), [`BloqueioHorario.abrange`](../js/modelo/quadras.js#L365) | T13, T55 |
| RN10 | — | [`F.login`](../js/controle.js#L198) | [`AutenticacaoService.login`](../js/servicos.js#L6), [`Usuario.autenticar`](../js/modelo/usuarios.js#L61), [`Usuario.registrarFalhaLogin`](../js/modelo/usuarios.js#L72) | T3 |

## Do código para o requisito

| Código | Arquivo | Requisitos |
|---|---|---|
| [`V.busca`](../js/telas.js#L73) | js/telas.js:73 | US09, UC10, RN1 |
| [`V.quadra`](../js/telas.js#L108) | js/telas.js:108 | US10, US11, UC11 |
| [`V.auth`](../js/telas.js#L137) | js/telas.js:137 | US01, US02, UC01, UC02, UC03 |
| [`V.redefinir`](../js/telas.js#L156) | js/telas.js:156 | US01, UC01 |
| [`V.emails`](../js/telas.js#L161) | js/telas.js:161 | US01, US15, UC01, UC02, UC16 |
| [`V.pagamento`](../js/telas.js#L192) | js/telas.js:192 | US11, US12, UC12, UC13, RN3 |
| [`V.minhas`](../js/telas.js#L235) | js/telas.js:235 | US13, US18, US19, UC14, UC19, UC20 |
| [`V.codigo`](../js/telas.js#L249) | js/telas.js:249 | US16, UC17 |
| [`V.convite`](../js/telas.js#L252) | js/telas.js:252 | US16, UC17 |
| [`V.novaPartida`](../js/telas.js#L271) | js/telas.js:271 | US14, UC15, RN7 |
| [`V.partida`](../js/telas.js#L279) | js/telas.js:279 | US14, US15, US17, UC15, UC16, UC18 |
| [`V.painel`](../js/telas.js#L358) | js/telas.js:358 | US02, US03, US08, US20, UC03, UC09, UC21, RN4 |
| [`V.quadraEdit`](../js/telas.js#L366) | js/telas.js:366 | US03, US04, US05, US07, UC04, UC05, UC06, UC08, RN4, RN5, RN9 |
| [`V.admin`](../js/telas.js#L395) | js/telas.js:395 | US06, UC07 |
| [`V.avisos`](../js/telas.js#L414) | js/telas.js:414 | US06, US08, US12, US13, US15, US16, US17 |
| [`V.perfil`](../js/telas.js#L421) | js/telas.js:421 | US01, US16, UC02, LGPD |
| [`V.politica`](../js/telas.js#L431) | js/telas.js:431 | LGPD |
| [`A.go`](../js/controle.js#L24) | js/controle.js:24 | interface |
| [`A.aba`](../js/controle.js#L26) | js/controle.js:26 | interface |
| [`A.irAuth`](../js/controle.js#L28) | js/controle.js:28 | US16, UC17 |
| [`A.entrarDemo`](../js/controle.js#L30) | js/controle.js:30 | demonstração |
| [`A.clock`](../js/controle.js#L32) | js/controle.js:32 | demonstração |
| [`A.alternarGateway`](../js/controle.js#L40) | js/controle.js:40 | demonstração, US12, US13, UC13, UC14 |
| [`A.reset`](../js/controle.js#L42) | js/controle.js:42 | demonstração |
| [`A.sair`](../js/controle.js#L57) | js/controle.js:57 | US01, UC01 |
| [`A.linkDoEmail`](../js/controle.js#L59) | js/controle.js:59 | US01, US15, UC01, UC02, UC16 |
| [`A.lerTodas`](../js/controle.js#L66) | js/controle.js:66 | US18 |
| [`A.dia`](../js/controle.js#L70) | js/controle.js:70 | US09, UC10 |
| [`A.dia2`](../js/controle.js#L72) | js/controle.js:72 | US10, UC11 |
| [`A.foto`](../js/controle.js#L74) | js/controle.js:74 | US10, UC11 |
| [`A.abrirQuadra`](../js/controle.js#L76) | js/controle.js:76 | US09, US10, UC10, UC11 |
| [`A.reservar`](../js/controle.js#L78) | js/controle.js:78 | US11, UC12, RN2, RN3 |
| [`A.desistir`](../js/controle.js#L92) | js/controle.js:92 | US11, UC12 |
| [`A.metodo`](../js/controle.js#L96) | js/controle.js:96 | US12, UC13 |
| [`A.trocarMetodo`](../js/controle.js#L98) | js/controle.js:98 | US12, UC13 |
| [`A.webhookPix`](../js/controle.js#L106) | js/controle.js:106 | US12, UC13, RN3, RN8 |
| [`A.cancelando`](../js/controle.js#L108) | js/controle.js:108 | US13, UC14 |
| [`A.confirmarCancel`](../js/controle.js#L110) | js/controle.js:110 | US13, UC14, RN6 |
| [`A.avaliando`](../js/controle.js#L118) | js/controle.js:118 | US19, UC19 |
| [`A.criarPartida`](../js/controle.js#L122) | js/controle.js:122 | US14, UC15, RN7 |
| [`A.copiar`](../js/controle.js#L124) | js/controle.js:124 | US15, UC16 |
| [`A.copiarLink`](../js/controle.js#L126) | js/controle.js:126 | US15, UC16 |
| [`A.rmConvite`](../js/controle.js#L128) | js/controle.js:128 | US15, UC16 |
| [`A.desistirVaga`](../js/controle.js#L130) | js/controle.js:130 | US16, UC17 |
| [`A.sortear`](../js/controle.js#L132) | js/controle.js:132 | US17, UC18 |
| [`A.confirmarSorteio`](../js/controle.js#L140) | js/controle.js:140 | US17, UC18 |
| [`A.ptab`](../js/controle.js#L144) | js/controle.js:144 | US02, US03, US08, US20 |
| [`A.detalhar`](../js/controle.js#L146) | js/controle.js:146 | US08, UC09 |
| [`A.marcar`](../js/controle.js#L148) | js/controle.js:148 | US08, UC09 |
| [`A.cancP`](../js/controle.js#L155) | js/controle.js:155 | US08, UC09 |
| [`A.periodo`](../js/controle.js#L157) | js/controle.js:157 | US20, UC21 |
| [`A.solicitar`](../js/controle.js#L159) | js/controle.js:159 | US05, UC06 |
| [`A.inativar`](../js/controle.js#L161) | js/controle.js:161 | US07, UC08 |
| [`A.reativar`](../js/controle.js#L163) | js/controle.js:163 | US07, UC08 |
| [`A.fotoExemplo`](../js/controle.js#L165) | js/controle.js:165 | US03, US07, UC04 |
| [`A.capa`](../js/controle.js#L167) | js/controle.js:167 | US07, UC08 |
| [`A.rmFoto`](../js/controle.js#L169) | js/controle.js:169 | US07, UC08 |
| [`A.rmFunc`](../js/controle.js#L171) | js/controle.js:171 | US04, US07, UC05 |
| [`A.rmFaixa`](../js/controle.js#L173) | js/controle.js:173 | US04, US07, UC05, RN5 |
| [`A.rmBloq`](../js/controle.js#L175) | js/controle.js:175 | US07, UC08 |
| [`A.aprovar`](../js/controle.js#L179) | js/controle.js:179 | US06, UC07, RN1 |
| [`A.recusando`](../js/controle.js#L181) | js/controle.js:181 | US06, UC07 |
| [`A.delAsk`](../js/controle.js#L185) | js/controle.js:185 | LGPD |
| [`A.excluirConta`](../js/controle.js#L187) | js/controle.js:187 | LGPD, RN6 |
| [`F.filtro`](../js/controle.js#L192) | js/controle.js:192 | US09, UC10 |
| [`F.login`](../js/controle.js#L198) | js/controle.js:198 | US01, US02, UC01, RN10 |
| [`F.recuperar`](../js/controle.js#L200) | js/controle.js:200 | US01, UC01 |
| [`F.novaSenha`](../js/controle.js#L202) | js/controle.js:202 | US01, UC01 |
| [`F.regJog`](../js/controle.js#L204) | js/controle.js:204 | US01, UC02 |
| [`F.regProp`](../js/controle.js#L214) | js/controle.js:214 | US02, UC03 |
| [`F.pagar`](../js/controle.js#L227) | js/controle.js:227 | US12, UC13, RN3 |
| [`F.avaliar`](../js/controle.js#L248) | js/controle.js:248 | US19, UC19 |
| [`F.partida`](../js/controle.js#L250) | js/controle.js:250 | US14, UC15, RN7 |
| [`F.convidar`](../js/controle.js#L261) | js/controle.js:261 | US15, UC16 |
| [`F.codigo`](../js/controle.js#L270) | js/controle.js:270 | US16, UC17 |
| [`F.responder`](../js/controle.js#L272) | js/controle.js:272 | US16, UC17 |
| [`F.estab`](../js/controle.js#L286) | js/controle.js:286 | US02, UC03, RN4 |
| [`F.frp`](../js/controle.js#L288) | js/controle.js:288 | US08, UC09 |
| [`F.cancProp`](../js/controle.js#L290) | js/controle.js:290 | US08, UC09, RN6 |
| [`F.quadraDados`](../js/controle.js#L297) | js/controle.js:297 | US03, US07, UC04, UC08, RN4, RN5 |
| [`F.func`](../js/controle.js#L310) | js/controle.js:310 | US04, UC05 |
| [`F.duracao`](../js/controle.js#L317) | js/controle.js:317 | US04, UC05 |
| [`F.faixa`](../js/controle.js#L319) | js/controle.js:319 | US04, UC05, RN5 |
| [`F.bloq`](../js/controle.js#L321) | js/controle.js:321 | US04, US07, UC05, UC08, RN9 |
| [`F.recusar`](../js/controle.js#L323) | js/controle.js:323 | US06, UC07 |
| [`F.perfil`](../js/controle.js#L325) | js/controle.js:325 | US01, US16, UC02 |
| [`enviarFoto`](../js/controle.js#L355) | js/controle.js:355 | US03, UC04 |
| [`AutenticacaoService.login`](../js/servicos.js#L6) | js/servicos.js:6 | US01, US02, UC01, RN10 |
| [`AutenticacaoService.abrirSessao`](../js/servicos.js#L14) | js/servicos.js:14 | US01, US02, UC01, UC02, UC03 |
| [`AutenticacaoService.logout`](../js/servicos.js#L19) | js/servicos.js:19 | US01, UC01 |
| [`AutenticacaoService.consultarUsuarioLogado`](../js/servicos.js#L24) | js/servicos.js:24 | US01, UC01 |
| [`AutenticacaoService.recuperarSenha`](../js/servicos.js#L31) | js/servicos.js:31 | US01, UC01 |
| [`AutenticacaoService.verificarPermissao`](../js/servicos.js#L40) | js/servicos.js:40 | US07, US08, UC08, UC09, RN4 |
| [`BuscaService.buscar`](../js/servicos.js#L67) | js/servicos.js:67 | US09, UC10, RN1 |
| [`BuscaService.listarHorarios`](../js/servicos.js#L80) | js/servicos.js:80 | US09, UC10 |
| [`BuscaService.ordenar`](../js/servicos.js#L87) | js/servicos.js:87 | US09, UC10 |
| [`FiltroReserva.aceita`](../js/servicos.js#L101) | js/servicos.js:101 | US08, UC09 |
| [`ReservaService.segurarHorario`](../js/servicos.js#L109) | js/servicos.js:109 | US11, UC12, RN2, RN3 |
| [`ReservaService.liberarHorariosExpirados`](../js/servicos.js#L120) | js/servicos.js:120 | US11, US12, UC12, UC13, RN3 |
| [`DadosCartao.buscarErro`](../js/servicos.js#L137) | js/servicos.js:137 | US12, UC13 |
| [`PagamentoGateway.criarCobranca`](../js/servicos.js#L161) | js/servicos.js:161 | US12, UC13 |
| [`PagamentoGateway.estornar`](../js/servicos.js#L164) | js/servicos.js:164 | US13, UC14 |
| [`GatewaySimulado.criarCobranca`](../js/servicos.js#L172) | js/servicos.js:172 | US12, UC13 |
| [`GatewaySimulado.estornar`](../js/servicos.js#L188) | js/servicos.js:188 | US13, UC14 |
| [`GatewaySimulado.exigirNoAr`](../js/servicos.js#L195) | js/servicos.js:195 | US12, US13, UC13, UC14 |
| [`SorteioService.sortear`](../js/servicos.js#L207) | js/servicos.js:207 | US17, UC18 |
| [`SorteioService.trocarPar`](../js/servicos.js#L225) | js/servicos.js:225 | US17, UC18 |
| [`NotificacaoService.notificar`](../js/servicos.js#L244) | js/servicos.js:244 | US05, US06, US08, US11, US12, US13, US15, US16, US17, UC06, UC07, UC09, UC12, UC13, UC14, UC16, UC17, UC18 |
| [`NotificacaoService.enviarEmail`](../js/servicos.js#L249) | js/servicos.js:249 | US01, US15, UC01, UC02, UC16 |
| [`NotificacaoService.listar`](../js/servicos.js#L254) | js/servicos.js:254 | US18 |
| [`NotificacaoService.marcarTodasComoLidas`](../js/servicos.js#L259) | js/servicos.js:259 | US18 |
| [`Usuario.identificarClasse`](../js/modelo/usuarios.js#L25) | js/modelo/usuarios.js:25 | US01, US02, UC01 |
| [`Usuario.buscarPorEmail`](../js/modelo/usuarios.js#L30) | js/modelo/usuarios.js:30 | US01, US02, UC01, UC02, UC03 |
| [`Usuario.cadastrar`](../js/modelo/usuarios.js#L37) | js/modelo/usuarios.js:37 | US01, US02, UC02, UC03 |
| [`Usuario.validarCadastro`](../js/modelo/usuarios.js#L42) | js/modelo/usuarios.js:42 | US01, US02, UC02, UC03 |
| [`Usuario.solicitarConfirmacaoDeEmail`](../js/modelo/usuarios.js#L50) | js/modelo/usuarios.js:50 | US01, UC02 |
| [`Usuario.confirmarEmail`](../js/modelo/usuarios.js#L55) | js/modelo/usuarios.js:55 | US01, UC02 |
| [`Usuario.autenticar`](../js/modelo/usuarios.js#L61) | js/modelo/usuarios.js:61 | US01, US02, UC01, RN10 |
| [`Usuario.registrarFalhaLogin`](../js/modelo/usuarios.js#L72) | js/modelo/usuarios.js:72 | US01, UC01, RN10 |
| [`Usuario.redefinirSenha`](../js/modelo/usuarios.js#L84) | js/modelo/usuarios.js:84 | US01, UC01 |
| [`Usuario.atualizar`](../js/modelo/usuarios.js#L94) | js/modelo/usuarios.js:94 | US01, US02 |
| [`Usuario.encerrarConta`](../js/modelo/usuarios.js#L104) | js/modelo/usuarios.js:104 | LGPD |
| [`Jogador.cadastrar`](../js/modelo/usuarios.js#L122) | js/modelo/usuarios.js:122 | US01, UC02 |
| [`Jogador.vincularConvites`](../js/modelo/usuarios.js#L132) | js/modelo/usuarios.js:132 | US15, US16, UC02, UC17 |
| [`Jogador.reservar`](../js/modelo/usuarios.js#L138) | js/modelo/usuarios.js:138 | US11, UC12, RN2 |
| [`Jogador.cancelarReserva`](../js/modelo/usuarios.js#L143) | js/modelo/usuarios.js:143 | US13, UC14, RN6 |
| [`Jogador.criarPartida`](../js/modelo/usuarios.js#L157) | js/modelo/usuarios.js:157 | US14, UC15, RN7 |
| [`Jogador.consultarHistorico`](../js/modelo/usuarios.js#L165) | js/modelo/usuarios.js:165 | US18, UC20 |
| [`Jogador.consultarPartidas`](../js/modelo/usuarios.js#L170) | js/modelo/usuarios.js:170 | US18, UC20 |
| [`Jogador.consultarConvitesPendentes`](../js/modelo/usuarios.js#L176) | js/modelo/usuarios.js:176 | US16, UC17 |
| [`Jogador.avaliar`](../js/modelo/usuarios.js#L181) | js/modelo/usuarios.js:181 | US19, UC19 |
| [`Jogador.encerrarConta`](../js/modelo/usuarios.js#L193) | js/modelo/usuarios.js:193 | LGPD, RN6 |
| [`PerfilEsportivo.cadastrar`](../js/modelo/usuarios.js#L214) | js/modelo/usuarios.js:214 | US01, UC02 |
| [`PerfilEsportivo.atualizar`](../js/modelo/usuarios.js#L219) | js/modelo/usuarios.js:219 | US16, UC17 |
| [`Proprietario.cadastrar`](../js/modelo/usuarios.js#L242) | js/modelo/usuarios.js:242 | US02, UC03 |
| [`Proprietario.cadastrarEstabelecimento`](../js/modelo/usuarios.js#L249) | js/modelo/usuarios.js:249 | US02, UC03 |
| [`Proprietario.cadastrarQuadra`](../js/modelo/usuarios.js#L256) | js/modelo/usuarios.js:256 | US03, UC04, RN4 |
| [`Proprietario.solicitarPublicacao`](../js/modelo/usuarios.js#L263) | js/modelo/usuarios.js:263 | US05, UC06, RN4 |
| [`Proprietario.listarReservas`](../js/modelo/usuarios.js#L271) | js/modelo/usuarios.js:271 | US08, UC09, RN4 |
| [`Proprietario.cancelarReserva`](../js/modelo/usuarios.js#L278) | js/modelo/usuarios.js:278 | US08, UC09, RN4, RN6 |
| [`Proprietario.consultarResumoFinanceiro`](../js/modelo/usuarios.js#L293) | js/modelo/usuarios.js:293 | US20, UC21, RN4, RN8 |
| [`Proprietario.encerrarConta`](../js/modelo/usuarios.js#L298) | js/modelo/usuarios.js:298 | LGPD |
| [`Administrador.cadastrar`](../js/modelo/usuarios.js#L313) | js/modelo/usuarios.js:313 | US06 |
| [`Administrador.listarQuadrasEmValidacao`](../js/modelo/usuarios.js#L319) | js/modelo/usuarios.js:319 | US06, UC07 |
| [`Administrador.aprovar`](../js/modelo/usuarios.js#L324) | js/modelo/usuarios.js:324 | US06, UC07, RN1 |
| [`Administrador.recusar`](../js/modelo/usuarios.js#L333) | js/modelo/usuarios.js:333 | US06, UC07 |
| [`Administrador.encerrarConta`](../js/modelo/usuarios.js#L343) | js/modelo/usuarios.js:343 | LGPD |
| [`Estabelecimento.validarDocumento`](../js/modelo/quadras.js#L26) | js/modelo/quadras.js:26 | US02, UC03 |
| [`Estabelecimento.validarCadastro`](../js/modelo/quadras.js#L31) | js/modelo/quadras.js:31 | US02, UC03 |
| [`Estabelecimento.atualizar`](../js/modelo/quadras.js#L39) | js/modelo/quadras.js:39 | US02, UC03, RN4 |
| [`Estabelecimento.listarQuadras`](../js/modelo/quadras.js#L45) | js/modelo/quadras.js:45 | US03, UC04, RN4 |
| [`Comodidade.listar`](../js/modelo/quadras.js#L57) | js/modelo/quadras.js:57 | US03, US09 |
| [`Quadra.validarDados`](../js/modelo/quadras.js#L90) | js/modelo/quadras.js:90 | US03, UC04 |
| [`Quadra.editar`](../js/modelo/quadras.js#L97) | js/modelo/quadras.js:97 | US03, US07, UC08, RN5 |
| [`Quadra.definirDuracao`](../js/modelo/quadras.js#L105) | js/modelo/quadras.js:105 | US04, UC05 |
| [`Quadra.validarCompletude`](../js/modelo/quadras.js#L112) | js/modelo/quadras.js:112 | US05, UC06 |
| [`Quadra.enviarParaValidacao`](../js/modelo/quadras.js#L126) | js/modelo/quadras.js:126 | US05, UC06 |
| [`Quadra.publicar`](../js/modelo/quadras.js#L135) | js/modelo/quadras.js:135 | US06, UC07, RN1 |
| [`Quadra.recusar`](../js/modelo/quadras.js#L143) | js/modelo/quadras.js:143 | US06, UC07 |
| [`Quadra.inativar`](../js/modelo/quadras.js#L150) | js/modelo/quadras.js:150 | US07, UC08 |
| [`Quadra.temReservaFutura`](../js/modelo/quadras.js#L158) | js/modelo/quadras.js:158 | US07, UC08 |
| [`Quadra.exigirItemRestante`](../js/modelo/quadras.js#L164) | js/modelo/quadras.js:164 | US05, US07, UC06, UC08 |
| [`Quadra.reativar`](../js/modelo/quadras.js#L170) | js/modelo/quadras.js:170 | US07, UC08 |
| [`Quadra.gerarHorarios`](../js/modelo/quadras.js#L177) | js/modelo/quadras.js:177 | US04, US09, US10, UC05, UC10, UC11 |
| [`Quadra.verificarSituacao`](../js/modelo/quadras.js#L194) | js/modelo/quadras.js:194 | US11, UC12, RN2, RN3, RN9 |
| [`Quadra.estaDisponivel`](../js/modelo/quadras.js#L202) | js/modelo/quadras.js:202 | US09, US11, UC12, RN1, RN2 |
| [`Quadra.buscarHorario`](../js/modelo/quadras.js#L207) | js/modelo/quadras.js:207 | US10, US11, UC11, UC12 |
| [`Quadra.buscarProximaDataLivre`](../js/modelo/quadras.js#L212) | js/modelo/quadras.js:212 | US09, US10, UC10, UC11 |
| [`Quadra.calcularMediaAvaliacoes`](../js/modelo/quadras.js#L221) | js/modelo/quadras.js:221 | US09, US10, US19, UC11, UC19 |
| [`FotoQuadra.adicionar`](../js/modelo/quadras.js#L240) | js/modelo/quadras.js:240 | US03, US07, UC04 |
| [`FotoQuadra.tornarCapa`](../js/modelo/quadras.js#L246) | js/modelo/quadras.js:246 | US07, UC08 |
| [`FotoQuadra.remover`](../js/modelo/quadras.js#L253) | js/modelo/quadras.js:253 | US07, UC08 |
| [`HorarioFuncionamento.validarIntervalo`](../js/modelo/quadras.js#L273) | js/modelo/quadras.js:273 | US04, UC05 |
| [`HorarioFuncionamento.cadastrar`](../js/modelo/quadras.js#L279) | js/modelo/quadras.js:279 | US04, UC05 |
| [`HorarioFuncionamento.excluir`](../js/modelo/quadras.js#L286) | js/modelo/quadras.js:286 | US04, US07, UC05 |
| [`FaixaPreco.validarIntervalo`](../js/modelo/quadras.js#L305) | js/modelo/quadras.js:305 | US04, UC05 |
| [`FaixaPreco.cadastrar`](../js/modelo/quadras.js#L310) | js/modelo/quadras.js:310 | US04, UC05 |
| [`FaixaPreco.abrange`](../js/modelo/quadras.js#L318) | js/modelo/quadras.js:318 | US04, US10, UC05 |
| [`FaixaPreco.calcularValor`](../js/modelo/quadras.js#L323) | js/modelo/quadras.js:323 | US04, US10, UC05 |
| [`FaixaPreco.excluir`](../js/modelo/quadras.js#L328) | js/modelo/quadras.js:328 | US04, US07, UC05, RN5 |
| [`BloqueioHorario.validarIntervalo`](../js/modelo/quadras.js#L347) | js/modelo/quadras.js:347 | US04, UC05 |
| [`BloqueioHorario.buscarConflito`](../js/modelo/quadras.js#L352) | js/modelo/quadras.js:352 | US04, US07, UC05, UC08, RN9 |
| [`BloqueioHorario.cadastrar`](../js/modelo/quadras.js#L357) | js/modelo/quadras.js:357 | US04, US07, UC05, UC08, RN9 |
| [`BloqueioHorario.abrange`](../js/modelo/quadras.js#L365) | js/modelo/quadras.js:365 | US04, UC05, RN9 |
| [`BloqueioHorario.excluir`](../js/modelo/quadras.js#L370) | js/modelo/quadras.js:370 | US07, UC08 |
| [`ValidacaoQuadra.registrar`](../js/modelo/quadras.js#L388) | js/modelo/quadras.js:388 | US06, UC07 |
| [`HorarioDisponivel.estaLivre`](../js/modelo/quadras.js#L408) | js/modelo/quadras.js:408 | US09, US10, US11, UC11, UC12 |
| [`Reserva.estaAtiva`](../js/modelo/reservas.js#L31) | js/modelo/reservas.js:31 | US11, UC12, RN2, RN3 |
| [`Reserva.criarPreReserva`](../js/modelo/reservas.js#L37) | js/modelo/reservas.js:37 | US11, UC12, RN3 |
| [`Reserva.confirmar`](../js/modelo/reservas.js#L46) | js/modelo/reservas.js:46 | US11, US12, UC12, UC13 |
| [`Reserva.cancelar`](../js/modelo/reservas.js#L54) | js/modelo/reservas.js:54 | US11, US13, US08, UC12, UC14, UC09 |
| [`Reserva.expirar`](../js/modelo/reservas.js#L64) | js/modelo/reservas.js:64 | US11, US12, UC12, UC13, RN3 |
| [`Reserva.marcarRealizada`](../js/modelo/reservas.js#L71) | js/modelo/reservas.js:71 | US08, UC09 |
| [`Reserva.marcarNaoCompareceu`](../js/modelo/reservas.js#L79) | js/modelo/reservas.js:79 | US08, UC09 |
| [`Reserva.exigirJogoIniciado`](../js/modelo/reservas.js#L86) | js/modelo/reservas.js:86 | US08, UC09 |
| [`Reserva.estaNoPrazoGratuito`](../js/modelo/reservas.js#L92) | js/modelo/reservas.js:92 | US13, UC14, RN6 |
| [`Reserva.calcularReembolso`](../js/modelo/reservas.js#L97) | js/modelo/reservas.js:97 | US13, US08, UC14, UC09, RN6 |
| [`Pagamento.iniciar`](../js/modelo/reservas.js#L126) | js/modelo/reservas.js:126 | US12, UC13, RN3 |
| [`Pagamento.processarResposta`](../js/modelo/reservas.js#L146) | js/modelo/reservas.js:146 | US12, UC13, RN3 |
| [`Pagamento.confirmar`](../js/modelo/reservas.js#L158) | js/modelo/reservas.js:158 | US12, UC13, RN8 |
| [`Pagamento.recusar`](../js/modelo/reservas.js#L171) | js/modelo/reservas.js:171 | US12, UC13 |
| [`Pagamento.cancelar`](../js/modelo/reservas.js#L177) | js/modelo/reservas.js:177 | US12, UC13, RN3 |
| [`Pagamento.calcularTotalReembolsado`](../js/modelo/reservas.js#L182) | js/modelo/reservas.js:182 | US13, US20, UC14, UC21, RN6 |
| [`Pagamento.calcularComissao`](../js/modelo/reservas.js#L187) | js/modelo/reservas.js:187 | US12, US20, UC13, UC21, RN8 |
| [`Reembolso.solicitar`](../js/modelo/reservas.js#L205) | js/modelo/reservas.js:205 | US13, US08, UC14, UC09, RN6 |
| [`Reembolso.registrar`](../js/modelo/reservas.js#L221) | js/modelo/reservas.js:221 | US13, UC14 |
| [`Avaliacao.validarNota`](../js/modelo/reservas.js#L243) | js/modelo/reservas.js:243 | US19, UC19 |
| [`Avaliacao.registrar`](../js/modelo/reservas.js#L248) | js/modelo/reservas.js:248 | US19, UC19 |
| [`Avaliacao.editar`](../js/modelo/reservas.js#L255) | js/modelo/reservas.js:255 | US19, UC19 |
| [`LinhaResumo.new`](../js/modelo/reservas.js#L267) | js/modelo/reservas.js:267 | US20, UC21, RN8 |
| [`ResumoFinanceiro.new`](../js/modelo/reservas.js#L279) | js/modelo/reservas.js:279 | US20, UC21, RN8 |
| [`ResumoFinanceiro.totalizar`](../js/modelo/reservas.js#L286) | js/modelo/reservas.js:286 | US20, UC21 |
| [`ResumoFinanceiro.temMovimento`](../js/modelo/reservas.js#L291) | js/modelo/reservas.js:291 | US20, UC21 |
| [`Partida.buscarPorCodigo`](../js/modelo/partidas.js#L22) | js/modelo/partidas.js:22 | US15, US16, UC16, UC17 |
| [`Partida.criar`](../js/modelo/partidas.js#L28) | js/modelo/partidas.js:28 | US14, UC15, RN7 |
| [`Partida.gerarCodigo`](../js/modelo/partidas.js#L39) | js/modelo/partidas.js:39 | US14, US15, UC15, UC16 |
| [`Partida.gerarLink`](../js/modelo/partidas.js#L48) | js/modelo/partidas.js:48 | US15, UC16 |
| [`Partida.calcularCapacidade`](../js/modelo/partidas.js#L53) | js/modelo/partidas.js:53 | US15, US16, UC16, UC17 |
| [`Partida.estaAberta`](../js/modelo/partidas.js#L58) | js/modelo/partidas.js:58 | US16, UC17 |
| [`Partida.listarConfirmados`](../js/modelo/partidas.js#L64) | js/modelo/partidas.js:64 | US16, US17, UC17, UC18 |
| [`Partida.sortearTimes`](../js/modelo/partidas.js#L73) | js/modelo/partidas.js:73 | US17, UC18 |
| [`Partida.confirmarSorteio`](../js/modelo/partidas.js#L85) | js/modelo/partidas.js:85 | US17, UC18 |
| [`Partida.precisaSortearDeNovo`](../js/modelo/partidas.js#L95) | js/modelo/partidas.js:95 | US17, UC18 |
| [`Partida.chamarDaEspera`](../js/modelo/partidas.js#L102) | js/modelo/partidas.js:102 | US16, UC17 |
| [`Partida.avisarCancelamento`](../js/modelo/partidas.js#L110) | js/modelo/partidas.js:110 | US13, US08, UC14, UC09 |
| [`Convite.enviar`](../js/modelo/partidas.js#L131) | js/modelo/partidas.js:131 | US15, UC16 |
| [`Convite.buscarOuCriar`](../js/modelo/partidas.js#L148) | js/modelo/partidas.js:148 | US16, UC17 |
| [`Convite.aceitar`](../js/modelo/partidas.js#L156) | js/modelo/partidas.js:156 | US16, UC17 |
| [`Convite.entrarEmEspera`](../js/modelo/partidas.js#L173) | js/modelo/partidas.js:173 | US16, UC17 |
| [`Convite.recusar`](../js/modelo/partidas.js#L180) | js/modelo/partidas.js:180 | US16, UC17 |
| [`Convite.excluir`](../js/modelo/partidas.js#L189) | js/modelo/partidas.js:189 | US15, UC16 |
| [`Escalacao.verificarGoleiro`](../js/modelo/partidas.js#L206) | js/modelo/partidas.js:206 | US17, UC18 |
| [`Time.cadastrar`](../js/modelo/partidas.js#L222) | js/modelo/partidas.js:222 | US17, UC18 |
| [`Time.adicionarJogador`](../js/modelo/partidas.js#L227) | js/modelo/partidas.js:227 | US17, UC18 |
| [`Time.calcularNivelTotal`](../js/modelo/partidas.js#L232) | js/modelo/partidas.js:232 | US17, UC18 |
| [`Time.excluir`](../js/modelo/partidas.js#L237) | js/modelo/partidas.js:237 | US17, UC18 |
| [`Notificacao.registrar`](../js/modelo/notificacoes.js#L14) | js/modelo/notificacoes.js:14 | US05, US06, US08, US11, US12, US13, US15, US16, US17, UC06, UC07, UC09, UC12, UC13, UC14, UC16, UC17, UC18 |
| [`Notificacao.marcarComoLida`](../js/modelo/notificacoes.js#L19) | js/modelo/notificacoes.js:19 | US18 |
| [`EmailSimulado.registrar`](../js/modelo/notificacoes.js#L36) | js/modelo/notificacoes.js:36 | US01, US02, US15, UC01, UC02, UC16 |

## Testes

| Nº | Requisito | O que confere |
|---|---|---|
| T1 | US01 | jogador se cadastra, sai e entra de novo |
| T2 | US01 | e-mail repetido e aceite da política são exigidos |
| T3 | RN10 | cinco senhas erradas bloqueiam a conta por 15 minutos |
| T4 | US01 | recuperação de senha não revela se o e-mail existe |
| T5 | US02 | proprietário se cadastra com CNPJ válido; inválido é recusado |
| T6 | US03 | proprietário cadastra quadra, fotos e infraestrutura |
| T7 | US03 | foto enviada do computador é reduzida e guardada |
| T8 | US04 | horários, períodos, preços e bloqueios geram os horários certos |
| T9 | US05 | só pede publicação com o cadastro completo |
| T10 | US06 | administrador aprova e a quadra aparece na busca (RN1) |
| T11 | US06 | recusa exige justificativa e o proprietário a vê |
| T12 | US07 | mudar o preço não altera reserva confirmada (RN5) |
| T13 | RN9 | bloqueio não pode cobrir reserva confirmada |
| T14 | RN4 | proprietário não abre quadra, reservas nem finanças de outro |
| T15 | US08 | proprietário filtra reservas e marca realizada ou ausência só depois do início |
| T16 | US08 | cancelamento pelo proprietário exige motivo e devolve 100% (RN6) |
| T17 | US09 | busca por local, data, horário, preço, nota e comodidades, com ordenação |
| T18 | US10 | detalhes mostram fotos, endereço, estrutura, preços e avaliações |
| T19 | US11 | reserva segura o horário por 10 minutos e bloqueia para os outros (RN2) |
| T20 | RN3 | pré-reserva vence em 10 minutos e o horário volta a ficar livre |
| T21 | US11 | visitante é levado ao login e volta para a quadra escolhida |
| T22 | US12 | cartão recusado avisa e permite tentar de novo |
| T23 | US12 | Pix fica pendente até o aviso do gateway e confirma a reserva |
| T24 | US12 | clicar duas vezes em pagar não cobra em dobro |
| T25 | RN3 | pagamento que termina depois do vencimento não confirma a reserva |
| T26 | US13 | cancelar com antecedência devolve 100% e libera o horário (RN6) |
| T27 | US13 | cancelar fora do prazo devolve 50% (RN6) |
| T28 | US13 | clicar duas vezes em cancelar não reembolsa em dobro |
| T29 | US14 | partida exige reserva confirmada e é única por reserva (RN7) |
| T30 | US15 | organizador convida por e-mail ou telefone e recebe código |
| T31 | US15 | link de convite abre direto a partida |
| T32 | US16 | convidada aceita informando nível e posição; outro recusa |
| T33 | US16 | partida lotada coloca o convidado na lista de espera |
| T34 | US17 | sorteio divide em dois times equilibrados e separa os goleiros |
| T35 | US18 | histórico mostra reservas e partidas do jogador |
| T36 | US19 | avaliação só de reserva realizada, editável, e muda a média |
| T37 | US20 | resumo financeiro: total, reembolsos, 10% e valor a receber (RN8) |
| T38 | US01 | UC01 2c: redefine a senha pelo link do e-mail |
| T39 | US01 | UC02 4: confirma o e-mail do jogador |
| T40 | US01 | UC02 1a: e-mail repetido oferece a recuperação de senha |
| T41 | US08 | UC09 4: proprietário consulta o detalhe da reserva |
| T42 | US09 | UC10 1a: sem localização, usa a cidade padrão |
| T43 | US09 | UC10 3a: sem resultado, sugere a próxima data |
| T44 | US10 | UC11 3a: sem horário livre na data, sugere a próxima |
| T45 | US12 | UC13 3b: gateway fora do ar avisa e mantém o horário retido |
| T46 | US13 | UC14 4a: falha no reembolso fica registrada para análise |
| T47 | US13 | cancelar reserva com partida avisa os participantes |
| T48 | RN2 | mudar a duração dos períodos não permite reservar por cima de outra reserva |
| T49 | RN4 | chamada direta não altera reserva nem quadra de outro proprietário |
| T50 | US15 | link do convite leva o código e funciona com a página já aberta |
| T51 | US16 | proprietário não responde convite de jogador |
| T52 | RN6 | proprietário que cancela em cima da hora também devolve 100% |
| T53 | US17 | sorteio: 300 grupos aleatórios sempre ficam equilibrados |
| T54 | US07 | mudar o prazo de cancelamento não muda o reembolso de quem já pagou |
| T55 | RN9 | bloqueio também respeita horário em pagamento |
| T56 | US05 | quadra publicada não perde a última foto, faixa ou horário |
| T57 | US09 | busca sem acento e pelo nome da rua |
| T58 | US12 | cartão vencido ou com mês impossível é recusado |
| T59 | US14 | partida respeita a capacidade da quadra |
| T60 | US16 | quem desiste libera a vaga para a lista de espera |
| T61 | US15 | convite por e-mail aparece para quem se cadastra depois |
| T62 | US17 | participante só vê os times depois da confirmação; mudança na lista pede novo sorteio |
| T63 | US18 | histórico inclui expiradas e guarda o comprovante |
| T64 | Qualidade | duas abas com usuários diferentes enxergam os mesmos dados |
| T65 | Qualidade | clique duplo de verdade não repete a ação |
| T66 | Qualidade | recarregar mantém o proprietário no painel e o Voltar funciona |
| T67 | Qualidade | excluir a conta de jogador devolve o dinheiro e apaga os dados pessoais (RN6) |
| T68 | Qualidade | texto digitado não vira código na página |
| T69 | Qualidade | dados continuam depois de recarregar a página |
| T70 | Qualidade | excluir a conta anonimiza e cancela reservas futuras |
| T71 | Qualidade | página padrão HTML5 (doctype, idioma, acentuação e celular) |
| T72 | Qualidade | sem rolagem lateral em 390 px nas principais telas |
