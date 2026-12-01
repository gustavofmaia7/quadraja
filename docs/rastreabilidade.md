# Rastreabilidade

Gerado por `node testes/rastreabilidade.mjs --gravar` a partir das marcas `[US.. UC.. RN..]` do código. US = história de usuário, UC = caso de uso, RN = regra de negócio.

## Do requisito para o código

| Requisito | Telas | Ações e formulários | Métodos do modelo | Testes |
|---|---|---|---|---|
| US01 | [`V.auth`](../js/telas.js#L139), [`V.redefinir`](../js/telas.js#L158), [`V.emails`](../js/telas.js#L163), [`V.perfil`](../js/telas.js#L425) | [`A.sair`](../js/controle.js#L58), [`A.linkDoEmail`](../js/controle.js#L60), [`F.login`](../js/controle.js#L209), [`F.recuperar`](../js/controle.js#L211), [`F.novaSenha`](../js/controle.js#L213), [`F.regJog`](../js/controle.js#L215), [`F.perfil`](../js/controle.js#L337) | [`AutenticacaoService.login`](../js/servicos.js#L6), [`AutenticacaoService.abrirSessao`](../js/servicos.js#L14), [`AutenticacaoService.logout`](../js/servicos.js#L19), [`AutenticacaoService.consultarUsuarioLogado`](../js/servicos.js#L24), [`AutenticacaoService.recuperarSenha`](../js/servicos.js#L31), [`NotificacaoService.enviarEmail`](../js/servicos.js#L249), [`Usuario.identificarClasse`](../js/modelo/usuarios.js#L31), [`Usuario.buscarPorEmail`](../js/modelo/usuarios.js#L36), [`Usuario.cadastrar`](../js/modelo/usuarios.js#L43), [`Usuario.validarCadastro`](../js/modelo/usuarios.js#L48), [`Usuario.solicitarConfirmacaoDeEmail`](../js/modelo/usuarios.js#L57), [`Usuario.confirmarEmail`](../js/modelo/usuarios.js#L62), [`Usuario.autenticar`](../js/modelo/usuarios.js#L68), [`Usuario.registrarFalhaLogin`](../js/modelo/usuarios.js#L80), [`Usuario.redefinirSenha`](../js/modelo/usuarios.js#L92), [`Usuario.atualizar`](../js/modelo/usuarios.js#L102), [`Jogador.cadastrar`](../js/modelo/usuarios.js#L133), [`PerfilEsportivo.cadastrar`](../js/modelo/usuarios.js#L227), [`EmailSimulado.registrar`](../js/modelo/notificacoes.js#L45) | T1, T2, T4, T38, T39, T40 |
| US02 | [`V.auth`](../js/telas.js#L139), [`V.painel`](../js/telas.js#L362) | [`A.ptab`](../js/controle.js#L155), [`F.login`](../js/controle.js#L209), [`F.regProp`](../js/controle.js#L225), [`F.estab`](../js/controle.js#L298) | [`AutenticacaoService.login`](../js/servicos.js#L6), [`AutenticacaoService.abrirSessao`](../js/servicos.js#L14), [`NotificacaoService.enviarEmail`](../js/servicos.js#L249), [`Usuario.identificarClasse`](../js/modelo/usuarios.js#L31), [`Usuario.buscarPorEmail`](../js/modelo/usuarios.js#L36), [`Usuario.cadastrar`](../js/modelo/usuarios.js#L43), [`Usuario.validarCadastro`](../js/modelo/usuarios.js#L48), [`Usuario.solicitarConfirmacaoDeEmail`](../js/modelo/usuarios.js#L57), [`Usuario.autenticar`](../js/modelo/usuarios.js#L68), [`Usuario.atualizar`](../js/modelo/usuarios.js#L102), [`Proprietario.cadastrar`](../js/modelo/usuarios.js#L255), [`Proprietario.cadastrarEstabelecimento`](../js/modelo/usuarios.js#L262), [`Estabelecimento.validarDocumento`](../js/modelo/quadras.js#L21), [`Estabelecimento.validarCadastro`](../js/modelo/quadras.js#L26), [`Estabelecimento.temEnderecoCompleto`](../js/modelo/quadras.js#L34), [`Estabelecimento.atualizar`](../js/modelo/quadras.js#L39), [`EmailSimulado.registrar`](../js/modelo/notificacoes.js#L45) | T5, T85 |
| US03 | [`V.painel`](../js/telas.js#L362), [`V.quadraEdit`](../js/telas.js#L370) | [`A.ptab`](../js/controle.js#L155), [`A.fotoExemplo`](../js/controle.js#L176), [`F.quadraDados`](../js/controle.js#L309), [`enviarFoto`](../js/controle.js#L367) | [`AutenticacaoService.verificarPermissao`](../js/servicos.js#L40), [`Proprietario.cadastrarQuadra`](../js/modelo/usuarios.js#L269), [`Estabelecimento.listarQuadras`](../js/modelo/quadras.js#L47), [`Comodidade.listar`](../js/modelo/quadras.js#L59), [`Quadra.validarDados`](../js/modelo/quadras.js#L92), [`Quadra.editar`](../js/modelo/quadras.js#L99), [`FotoQuadra.adicionar`](../js/modelo/quadras.js#L245) | T6, T7 |
| US04 | [`V.quadraEdit`](../js/telas.js#L370) | [`A.rmFunc`](../js/controle.js#L182), [`A.rmFaixa`](../js/controle.js#L184), [`F.func`](../js/controle.js#L322), [`F.duracao`](../js/controle.js#L329), [`F.faixa`](../js/controle.js#L331), [`F.bloq`](../js/controle.js#L333) | [`Quadra.definirDuracao`](../js/modelo/quadras.js#L107), [`Quadra.gerarHorarios`](../js/modelo/quadras.js#L181), [`Quadra.verificarSituacao`](../js/modelo/quadras.js#L199), [`HorarioFuncionamento.validarIntervalo`](../js/modelo/quadras.js#L278), [`HorarioFuncionamento.cadastrar`](../js/modelo/quadras.js#L284), [`HorarioFuncionamento.excluir`](../js/modelo/quadras.js#L291), [`FaixaPreco.validarIntervalo`](../js/modelo/quadras.js#L310), [`FaixaPreco.cadastrar`](../js/modelo/quadras.js#L315), [`FaixaPreco.abrange`](../js/modelo/quadras.js#L323), [`FaixaPreco.calcularValor`](../js/modelo/quadras.js#L328), [`FaixaPreco.excluir`](../js/modelo/quadras.js#L333), [`BloqueioHorario.validarIntervalo`](../js/modelo/quadras.js#L352), [`BloqueioHorario.buscarConflito`](../js/modelo/quadras.js#L357), [`BloqueioHorario.cadastrar`](../js/modelo/quadras.js#L362), [`BloqueioHorario.abrange`](../js/modelo/quadras.js#L371) | T8 |
| US05 | [`V.quadraEdit`](../js/telas.js#L370), [`V.avisos`](../js/telas.js#L418) | [`A.solicitar`](../js/controle.js#L170) | [`AutenticacaoService.verificarPermissao`](../js/servicos.js#L40), [`NotificacaoService.notificar`](../js/servicos.js#L244), [`Proprietario.solicitarPublicacao`](../js/modelo/usuarios.js#L276), [`Estabelecimento.temEnderecoCompleto`](../js/modelo/quadras.js#L34), [`Quadra.validarCompletude`](../js/modelo/quadras.js#L114), [`Quadra.enviarParaValidacao`](../js/modelo/quadras.js#L128), [`Quadra.exigirItemRestante`](../js/modelo/quadras.js#L166), [`Notificacao.registrar`](../js/modelo/notificacoes.js#L14) | T9, T56, T86 |
| US06 | [`V.admin`](../js/telas.js#L399), [`V.avisos`](../js/telas.js#L418) | [`A.aprovar`](../js/controle.js#L190), [`A.recusando`](../js/controle.js#L192), [`F.recusar`](../js/controle.js#L335) | [`NotificacaoService.notificar`](../js/servicos.js#L244), [`Administrador.cadastrar`](../js/modelo/usuarios.js#L326), [`Administrador.listarQuadrasEmValidacao`](../js/modelo/usuarios.js#L332), [`Administrador.aprovar`](../js/modelo/usuarios.js#L337), [`Administrador.recusar`](../js/modelo/usuarios.js#L346), [`Quadra.validarCompletude`](../js/modelo/quadras.js#L114), [`Quadra.publicar`](../js/modelo/quadras.js#L137), [`Quadra.recusar`](../js/modelo/quadras.js#L145), [`ValidacaoQuadra.registrar`](../js/modelo/quadras.js#L394), [`Notificacao.registrar`](../js/modelo/notificacoes.js#L14) | T10, T11 |
| US07 | [`V.quadraEdit`](../js/telas.js#L370) | [`A.inativar`](../js/controle.js#L172), [`A.reativar`](../js/controle.js#L174), [`A.fotoExemplo`](../js/controle.js#L176), [`A.capa`](../js/controle.js#L178), [`A.rmFoto`](../js/controle.js#L180), [`A.rmFunc`](../js/controle.js#L182), [`A.rmFaixa`](../js/controle.js#L184), [`A.rmBloq`](../js/controle.js#L186), [`F.quadraDados`](../js/controle.js#L309), [`F.bloq`](../js/controle.js#L333) | [`AutenticacaoService.verificarPermissao`](../js/servicos.js#L40), [`Quadra.validarDados`](../js/modelo/quadras.js#L92), [`Quadra.editar`](../js/modelo/quadras.js#L99), [`Quadra.validarCompletude`](../js/modelo/quadras.js#L114), [`Quadra.inativar`](../js/modelo/quadras.js#L152), [`Quadra.temReservaFutura`](../js/modelo/quadras.js#L160), [`Quadra.exigirItemRestante`](../js/modelo/quadras.js#L166), [`Quadra.reativar`](../js/modelo/quadras.js#L172), [`FotoQuadra.adicionar`](../js/modelo/quadras.js#L245), [`FotoQuadra.tornarCapa`](../js/modelo/quadras.js#L251), [`FotoQuadra.remover`](../js/modelo/quadras.js#L258), [`HorarioFuncionamento.excluir`](../js/modelo/quadras.js#L291), [`FaixaPreco.validarIntervalo`](../js/modelo/quadras.js#L310), [`FaixaPreco.cadastrar`](../js/modelo/quadras.js#L315), [`FaixaPreco.excluir`](../js/modelo/quadras.js#L333), [`BloqueioHorario.validarIntervalo`](../js/modelo/quadras.js#L352), [`BloqueioHorario.buscarConflito`](../js/modelo/quadras.js#L357), [`BloqueioHorario.cadastrar`](../js/modelo/quadras.js#L362), [`BloqueioHorario.excluir`](../js/modelo/quadras.js#L376) | T12, T54, T84 |
| US08 | [`V.painel`](../js/telas.js#L362), [`V.avisos`](../js/telas.js#L418) | [`A.ptab`](../js/controle.js#L155), [`A.detalhar`](../js/controle.js#L157), [`A.marcar`](../js/controle.js#L159), [`A.cancP`](../js/controle.js#L166), [`F.frp`](../js/controle.js#L300), [`F.cancProp`](../js/controle.js#L302) | [`AutenticacaoService.verificarPermissao`](../js/servicos.js#L40), [`FiltroReserva.aceita`](../js/servicos.js#L101), [`PagamentoGateway.estornar`](../js/servicos.js#L164), [`GatewaySimulado.estornar`](../js/servicos.js#L188), [`GatewaySimulado.exigirNoAr`](../js/servicos.js#L195), [`NotificacaoService.notificar`](../js/servicos.js#L244), [`Proprietario.listarReservas`](../js/modelo/usuarios.js#L284), [`Proprietario.cancelarReserva`](../js/modelo/usuarios.js#L291), [`Reserva.cancelar`](../js/modelo/reservas.js#L54), [`Reserva.marcarRealizada`](../js/modelo/reservas.js#L71), [`Reserva.marcarNaoCompareceu`](../js/modelo/reservas.js#L79), [`Reserva.exigirJogoIniciado`](../js/modelo/reservas.js#L86), [`Reserva.calcularReembolso`](../js/modelo/reservas.js#L97), [`Reembolso.solicitar`](../js/modelo/reservas.js#L207), [`Reembolso.registrar`](../js/modelo/reservas.js#L223), [`Partida.avisarCancelamento`](../js/modelo/partidas.js#L113), [`Notificacao.registrar`](../js/modelo/notificacoes.js#L14) | T15, T16, T41 |
| US09 | [`V.busca`](../js/telas.js#L73) | [`A.dia`](../js/controle.js#L71), [`A.abrirQuadra`](../js/controle.js#L77), [`F.filtro`](../js/controle.js#L203) | [`BuscaService.buscar`](../js/servicos.js#L67), [`BuscaService.listarHorarios`](../js/servicos.js#L80), [`BuscaService.ordenar`](../js/servicos.js#L87), [`Comodidade.listar`](../js/modelo/quadras.js#L59), [`Quadra.gerarHorarios`](../js/modelo/quadras.js#L181), [`Quadra.verificarSituacao`](../js/modelo/quadras.js#L199), [`Quadra.buscarProximaDataLivre`](../js/modelo/quadras.js#L217), [`Quadra.calcularMediaAvaliacoes`](../js/modelo/quadras.js#L226), [`FaixaPreco.abrange`](../js/modelo/quadras.js#L323), [`FaixaPreco.calcularValor`](../js/modelo/quadras.js#L328), [`HorarioDisponivel.estaLivre`](../js/modelo/quadras.js#L414) | T17, T42, T43, T57 |
| US10 | [`V.quadra`](../js/telas.js#L108) | [`A.dia2`](../js/controle.js#L73), [`A.foto`](../js/controle.js#L75), [`A.abrirQuadra`](../js/controle.js#L77) | [`Quadra.gerarHorarios`](../js/modelo/quadras.js#L181), [`Quadra.verificarSituacao`](../js/modelo/quadras.js#L199), [`Quadra.buscarHorario`](../js/modelo/quadras.js#L212), [`Quadra.buscarProximaDataLivre`](../js/modelo/quadras.js#L217), [`Quadra.calcularMediaAvaliacoes`](../js/modelo/quadras.js#L226), [`FaixaPreco.abrange`](../js/modelo/quadras.js#L323), [`FaixaPreco.calcularValor`](../js/modelo/quadras.js#L328), [`HorarioDisponivel.estaLivre`](../js/modelo/quadras.js#L414) | T18, T44 |
| US11 | [`V.quadra`](../js/telas.js#L108), [`V.pagamento`](../js/telas.js#L194), [`V.avisos`](../js/telas.js#L418) | [`A.reservar`](../js/controle.js#L79), [`A.desistir`](../js/controle.js#L93) | [`AutenticacaoService.verificarPermissao`](../js/servicos.js#L40), [`ReservaService.segurarHorario`](../js/servicos.js#L109), [`ReservaService.liberarHorariosExpirados`](../js/servicos.js#L120), [`NotificacaoService.notificar`](../js/servicos.js#L244), [`Jogador.reservar`](../js/modelo/usuarios.js#L149), [`Quadra.gerarHorarios`](../js/modelo/quadras.js#L181), [`Quadra.verificarSituacao`](../js/modelo/quadras.js#L199), [`Quadra.estaDisponivel`](../js/modelo/quadras.js#L207), [`Quadra.buscarHorario`](../js/modelo/quadras.js#L212), [`HorarioDisponivel.estaLivre`](../js/modelo/quadras.js#L414), [`Reserva.estaAtiva`](../js/modelo/reservas.js#L31), [`Reserva.criarPreReserva`](../js/modelo/reservas.js#L37), [`Reserva.confirmar`](../js/modelo/reservas.js#L46), [`Reserva.cancelar`](../js/modelo/reservas.js#L54), [`Reserva.expirar`](../js/modelo/reservas.js#L64), [`Notificacao.registrar`](../js/modelo/notificacoes.js#L14) | T19, T21 |
| US12 | [`V.pagamento`](../js/telas.js#L194), [`V.avisos`](../js/telas.js#L418) | [`A.alternarGateway`](../js/controle.js#L41), [`A.metodo`](../js/controle.js#L105), [`A.trocarMetodo`](../js/controle.js#L107), [`A.webhookPix`](../js/controle.js#L115), [`F.pagar`](../js/controle.js#L238) | [`AutenticacaoService.verificarPermissao`](../js/servicos.js#L40), [`ReservaService.liberarHorariosExpirados`](../js/servicos.js#L120), [`DadosCartao.buscarErro`](../js/servicos.js#L137), [`PagamentoGateway.criarCobranca`](../js/servicos.js#L161), [`GatewaySimulado.criarCobranca`](../js/servicos.js#L172), [`GatewaySimulado.exigirNoAr`](../js/servicos.js#L195), [`NotificacaoService.notificar`](../js/servicos.js#L244), [`Reserva.confirmar`](../js/modelo/reservas.js#L46), [`Reserva.expirar`](../js/modelo/reservas.js#L64), [`Pagamento.iniciar`](../js/modelo/reservas.js#L126), [`Pagamento.processarResposta`](../js/modelo/reservas.js#L146), [`Pagamento.confirmar`](../js/modelo/reservas.js#L158), [`Pagamento.recusar`](../js/modelo/reservas.js#L173), [`Pagamento.cancelar`](../js/modelo/reservas.js#L179), [`Pagamento.calcularComissao`](../js/modelo/reservas.js#L189), [`Notificacao.registrar`](../js/modelo/notificacoes.js#L14) | T22, T23, T24, T45, T58, T78 |
| US13 | [`V.minhas`](../js/telas.js#L238), [`V.avisos`](../js/telas.js#L418) | [`A.alternarGateway`](../js/controle.js#L41), [`A.cancelando`](../js/controle.js#L117), [`A.confirmarCancel`](../js/controle.js#L119) | [`PagamentoGateway.estornar`](../js/servicos.js#L164), [`GatewaySimulado.estornar`](../js/servicos.js#L188), [`GatewaySimulado.exigirNoAr`](../js/servicos.js#L195), [`NotificacaoService.notificar`](../js/servicos.js#L244), [`Jogador.cancelarReserva`](../js/modelo/usuarios.js#L154), [`Reserva.cancelar`](../js/modelo/reservas.js#L54), [`Reserva.estaNoPrazoGratuito`](../js/modelo/reservas.js#L92), [`Reserva.calcularReembolso`](../js/modelo/reservas.js#L97), [`Pagamento.calcularTotalReembolsado`](../js/modelo/reservas.js#L184), [`Reembolso.solicitar`](../js/modelo/reservas.js#L207), [`Reembolso.registrar`](../js/modelo/reservas.js#L223), [`Partida.avisarCancelamento`](../js/modelo/partidas.js#L113), [`Notificacao.registrar`](../js/modelo/notificacoes.js#L14) | T26, T27, T28, T46, T47 |
| US14 | [`V.novaPartida`](../js/telas.js#L274), [`V.partida`](../js/telas.js#L283) | [`A.criarPartida`](../js/controle.js#L133), [`F.partida`](../js/controle.js#L262) | [`Jogador.criarPartida`](../js/modelo/usuarios.js#L168), [`Partida.criar`](../js/modelo/partidas.js#L28), [`Partida.gerarCodigo`](../js/modelo/partidas.js#L40), [`Partida.calcularCapacidade`](../js/modelo/partidas.js#L54) | T29, T59, T79 |
| US15 | [`V.emails`](../js/telas.js#L163), [`V.partida`](../js/telas.js#L283), [`V.avisos`](../js/telas.js#L418) | [`A.linkDoEmail`](../js/controle.js#L60), [`A.copiar`](../js/controle.js#L135), [`A.copiarLink`](../js/controle.js#L137), [`A.rmConvite`](../js/controle.js#L139), [`F.convidar`](../js/controle.js#L273) | [`NotificacaoService.notificar`](../js/servicos.js#L244), [`NotificacaoService.enviarEmail`](../js/servicos.js#L249), [`Jogador.vincularConvites`](../js/modelo/usuarios.js#L143), [`Partida.buscarPorCodigo`](../js/modelo/partidas.js#L22), [`Partida.gerarCodigo`](../js/modelo/partidas.js#L40), [`Partida.gerarLink`](../js/modelo/partidas.js#L49), [`Partida.calcularCapacidade`](../js/modelo/partidas.js#L54), [`Partida.estaAberta`](../js/modelo/partidas.js#L59), [`Convite.enviar`](../js/modelo/partidas.js#L134), [`Convite.excluir`](../js/modelo/partidas.js#L197), [`Notificacao.registrar`](../js/modelo/notificacoes.js#L14), [`EmailSimulado.registrar`](../js/modelo/notificacoes.js#L45) | T30, T31, T50, T61, T80 |
| US16 | [`V.codigo`](../js/telas.js#L252), [`V.convite`](../js/telas.js#L255), [`V.avisos`](../js/telas.js#L418), [`V.perfil`](../js/telas.js#L425) | [`A.irAuth`](../js/controle.js#L28), [`A.desistirVaga`](../js/controle.js#L141), [`F.codigo`](../js/controle.js#L282), [`F.responder`](../js/controle.js#L284), [`F.perfil`](../js/controle.js#L337) | [`NotificacaoService.notificar`](../js/servicos.js#L244), [`Jogador.vincularConvites`](../js/modelo/usuarios.js#L143), [`Jogador.consultarConvitesPendentes`](../js/modelo/usuarios.js#L187), [`PerfilEsportivo.atualizar`](../js/modelo/usuarios.js#L232), [`Partida.buscarPorCodigo`](../js/modelo/partidas.js#L22), [`Partida.calcularCapacidade`](../js/modelo/partidas.js#L54), [`Partida.estaAberta`](../js/modelo/partidas.js#L59), [`Partida.listarConfirmados`](../js/modelo/partidas.js#L65), [`Partida.chamarDaEspera`](../js/modelo/partidas.js#L105), [`Convite.buscarOuCriar`](../js/modelo/partidas.js#L152), [`Convite.aceitar`](../js/modelo/partidas.js#L160), [`Convite.entrarEmEspera`](../js/modelo/partidas.js#L179), [`Convite.recusar`](../js/modelo/partidas.js#L188), [`Notificacao.registrar`](../js/modelo/notificacoes.js#L14) | T32, T33, T51, T60, T81 |
| US17 | [`V.partida`](../js/telas.js#L283), [`V.avisos`](../js/telas.js#L418) | [`A.sortear`](../js/controle.js#L143), [`A.confirmarSorteio`](../js/controle.js#L151) | [`SorteioService.sortear`](../js/servicos.js#L207), [`SorteioService.trocarPar`](../js/servicos.js#L225), [`NotificacaoService.notificar`](../js/servicos.js#L244), [`Partida.estaAberta`](../js/modelo/partidas.js#L59), [`Partida.listarConfirmados`](../js/modelo/partidas.js#L65), [`Partida.sortearTimes`](../js/modelo/partidas.js#L74), [`Partida.confirmarSorteio`](../js/modelo/partidas.js#L86), [`Partida.precisaSortearDeNovo`](../js/modelo/partidas.js#L98), [`Escalacao.verificarGoleiro`](../js/modelo/partidas.js#L214), [`Time.cadastrar`](../js/modelo/partidas.js#L230), [`Time.adicionarJogador`](../js/modelo/partidas.js#L235), [`Time.calcularNivelTotal`](../js/modelo/partidas.js#L240), [`Time.excluir`](../js/modelo/partidas.js#L245), [`Notificacao.registrar`](../js/modelo/notificacoes.js#L14) | T34, T53, T62, T82 |
| US18 | [`V.minhas`](../js/telas.js#L238), [`V.avisos`](../js/telas.js#L418) | [`A.lerTodas`](../js/controle.js#L67) | [`NotificacaoService.listar`](../js/servicos.js#L254), [`NotificacaoService.marcarTodasComoLidas`](../js/servicos.js#L259), [`Jogador.consultarHistorico`](../js/modelo/usuarios.js#L176), [`Jogador.consultarPartidas`](../js/modelo/usuarios.js#L181), [`Notificacao.marcarComoLida`](../js/modelo/notificacoes.js#L19) | T35, T63, T83 |
| US19 | [`V.minhas`](../js/telas.js#L238) | [`A.avaliando`](../js/controle.js#L129), [`F.avaliar`](../js/controle.js#L260) | [`Jogador.avaliar`](../js/modelo/usuarios.js#L192), [`Quadra.calcularMediaAvaliacoes`](../js/modelo/quadras.js#L226), [`Avaliacao.validarNota`](../js/modelo/reservas.js#L245), [`Avaliacao.registrar`](../js/modelo/reservas.js#L250), [`Avaliacao.editar`](../js/modelo/reservas.js#L257) | T36 |
| US20 | [`V.painel`](../js/telas.js#L362) | [`A.ptab`](../js/controle.js#L155), [`A.periodo`](../js/controle.js#L168) | [`Proprietario.consultarResumoFinanceiro`](../js/modelo/usuarios.js#L306), [`Pagamento.calcularTotalReembolsado`](../js/modelo/reservas.js#L184), [`Pagamento.calcularComissao`](../js/modelo/reservas.js#L189), [`LinhaResumo.new`](../js/modelo/reservas.js#L269), [`ResumoFinanceiro.new`](../js/modelo/reservas.js#L281), [`ResumoFinanceiro.totalizar`](../js/modelo/reservas.js#L288), [`ResumoFinanceiro.temMovimento`](../js/modelo/reservas.js#L293) | T37 |
| RN1 | [`V.busca`](../js/telas.js#L73) | [`A.aprovar`](../js/controle.js#L190) | [`BuscaService.buscar`](../js/servicos.js#L67), [`Administrador.aprovar`](../js/modelo/usuarios.js#L337), [`Quadra.publicar`](../js/modelo/quadras.js#L137), [`Quadra.estaDisponivel`](../js/modelo/quadras.js#L207) | T10, T77 |
| RN2 | — | [`A.reservar`](../js/controle.js#L79) | [`ReservaService.segurarHorario`](../js/servicos.js#L109), [`Jogador.reservar`](../js/modelo/usuarios.js#L149), [`Quadra.verificarSituacao`](../js/modelo/quadras.js#L199), [`Quadra.estaDisponivel`](../js/modelo/quadras.js#L207), [`Reserva.estaAtiva`](../js/modelo/reservas.js#L31) | T19, T48 |
| RN3 | [`V.pagamento`](../js/telas.js#L194) | [`A.reservar`](../js/controle.js#L79), [`A.webhookPix`](../js/controle.js#L115), [`F.pagar`](../js/controle.js#L238) | [`ReservaService.segurarHorario`](../js/servicos.js#L109), [`ReservaService.liberarHorariosExpirados`](../js/servicos.js#L120), [`Quadra.verificarSituacao`](../js/modelo/quadras.js#L199), [`Reserva.estaAtiva`](../js/modelo/reservas.js#L31), [`Reserva.criarPreReserva`](../js/modelo/reservas.js#L37), [`Reserva.expirar`](../js/modelo/reservas.js#L64), [`Pagamento.iniciar`](../js/modelo/reservas.js#L126), [`Pagamento.processarResposta`](../js/modelo/reservas.js#L146), [`Pagamento.cancelar`](../js/modelo/reservas.js#L179) | T20, T25, T73 |
| RN4 | [`V.painel`](../js/telas.js#L362), [`V.quadraEdit`](../js/telas.js#L370) | [`F.estab`](../js/controle.js#L298), [`F.quadraDados`](../js/controle.js#L309) | [`AutenticacaoService.verificarPermissao`](../js/servicos.js#L40), [`Proprietario.cadastrarQuadra`](../js/modelo/usuarios.js#L269), [`Proprietario.solicitarPublicacao`](../js/modelo/usuarios.js#L276), [`Proprietario.listarReservas`](../js/modelo/usuarios.js#L284), [`Proprietario.cancelarReserva`](../js/modelo/usuarios.js#L291), [`Proprietario.consultarResumoFinanceiro`](../js/modelo/usuarios.js#L306), [`Estabelecimento.atualizar`](../js/modelo/quadras.js#L39), [`Estabelecimento.listarQuadras`](../js/modelo/quadras.js#L47) | T14, T49, T76 |
| RN5 | [`V.quadraEdit`](../js/telas.js#L370) | [`A.rmFaixa`](../js/controle.js#L184), [`F.faixa`](../js/controle.js#L331) | [`ReservaService.segurarHorario`](../js/servicos.js#L109), [`FaixaPreco.cadastrar`](../js/modelo/quadras.js#L315), [`FaixaPreco.excluir`](../js/modelo/quadras.js#L333) | T12 |
| RN6 | — | [`A.confirmarCancel`](../js/controle.js#L119), [`A.excluirConta`](../js/controle.js#L198), [`F.cancProp`](../js/controle.js#L302) | [`Jogador.cancelarReserva`](../js/modelo/usuarios.js#L154), [`Jogador.encerrarConta`](../js/modelo/usuarios.js#L204), [`Proprietario.cancelarReserva`](../js/modelo/usuarios.js#L291), [`Reserva.estaNoPrazoGratuito`](../js/modelo/reservas.js#L92), [`Reserva.calcularReembolso`](../js/modelo/reservas.js#L97), [`Pagamento.calcularTotalReembolsado`](../js/modelo/reservas.js#L184), [`Reembolso.solicitar`](../js/modelo/reservas.js#L207), [`Reembolso.registrar`](../js/modelo/reservas.js#L223) | T16, T26, T27, T52, T67, T74, T75 |
| RN7 | [`V.novaPartida`](../js/telas.js#L274) | [`A.criarPartida`](../js/controle.js#L133), [`F.partida`](../js/controle.js#L262) | [`Jogador.criarPartida`](../js/modelo/usuarios.js#L168), [`Partida.criar`](../js/modelo/partidas.js#L28) | T29 |
| RN8 | — | [`A.webhookPix`](../js/controle.js#L115) | [`Proprietario.consultarResumoFinanceiro`](../js/modelo/usuarios.js#L306), [`Pagamento.confirmar`](../js/modelo/reservas.js#L158), [`Pagamento.calcularComissao`](../js/modelo/reservas.js#L189), [`LinhaResumo.new`](../js/modelo/reservas.js#L269), [`ResumoFinanceiro.new`](../js/modelo/reservas.js#L281) | T37 |
| RN9 | [`V.quadraEdit`](../js/telas.js#L370) | [`F.bloq`](../js/controle.js#L333) | [`Quadra.verificarSituacao`](../js/modelo/quadras.js#L199), [`BloqueioHorario.buscarConflito`](../js/modelo/quadras.js#L357), [`BloqueioHorario.cadastrar`](../js/modelo/quadras.js#L362), [`BloqueioHorario.abrange`](../js/modelo/quadras.js#L371) | T13, T55 |
| RN10 | — | [`F.login`](../js/controle.js#L209) | [`AutenticacaoService.login`](../js/servicos.js#L6), [`Usuario.autenticar`](../js/modelo/usuarios.js#L68), [`Usuario.registrarFalhaLogin`](../js/modelo/usuarios.js#L80) | T3 |

## Do código para o requisito

| Código | Arquivo | Requisitos |
|---|---|---|
| [`V.busca`](../js/telas.js#L73) | js/telas.js:73 | US09, UC10, RN1 |
| [`V.quadra`](../js/telas.js#L108) | js/telas.js:108 | US10, US11, UC11 |
| [`V.auth`](../js/telas.js#L139) | js/telas.js:139 | US01, US02, UC01, UC02, UC03 |
| [`V.redefinir`](../js/telas.js#L158) | js/telas.js:158 | US01, UC01 |
| [`V.emails`](../js/telas.js#L163) | js/telas.js:163 | US01, US15, UC01, UC02, UC16 |
| [`V.pagamento`](../js/telas.js#L194) | js/telas.js:194 | US11, US12, UC12, UC13, RN3 |
| [`V.minhas`](../js/telas.js#L238) | js/telas.js:238 | US13, US18, US19, UC14, UC19, UC20 |
| [`V.codigo`](../js/telas.js#L252) | js/telas.js:252 | US16, UC17 |
| [`V.convite`](../js/telas.js#L255) | js/telas.js:255 | US16, UC17 |
| [`V.novaPartida`](../js/telas.js#L274) | js/telas.js:274 | US14, UC15, RN7 |
| [`V.partida`](../js/telas.js#L283) | js/telas.js:283 | US14, US15, US17, UC15, UC16, UC18 |
| [`V.painel`](../js/telas.js#L362) | js/telas.js:362 | US02, US03, US08, US20, UC03, UC09, UC21, RN4 |
| [`V.quadraEdit`](../js/telas.js#L370) | js/telas.js:370 | US03, US04, US05, US07, UC04, UC05, UC06, UC08, RN4, RN5, RN9 |
| [`V.admin`](../js/telas.js#L399) | js/telas.js:399 | US06, UC07 |
| [`V.avisos`](../js/telas.js#L418) | js/telas.js:418 | US05, US06, US08, US11, US12, US13, US15, US16, US17, US18 |
| [`V.perfil`](../js/telas.js#L425) | js/telas.js:425 | US01, US16, UC02, LGPD |
| [`V.politica`](../js/telas.js#L437) | js/telas.js:437 | LGPD |
| [`A.go`](../js/controle.js#L24) | js/controle.js:24 | interface |
| [`A.aba`](../js/controle.js#L26) | js/controle.js:26 | interface |
| [`A.irAuth`](../js/controle.js#L28) | js/controle.js:28 | US16, UC17 |
| [`A.entrarDemo`](../js/controle.js#L30) | js/controle.js:30 | demonstração |
| [`A.clock`](../js/controle.js#L32) | js/controle.js:32 | demonstração |
| [`A.alternarGateway`](../js/controle.js#L41) | js/controle.js:41 | demonstração, US12, US13, UC13, UC14 |
| [`A.reset`](../js/controle.js#L43) | js/controle.js:43 | demonstração |
| [`A.sair`](../js/controle.js#L58) | js/controle.js:58 | US01, UC01 |
| [`A.linkDoEmail`](../js/controle.js#L60) | js/controle.js:60 | US01, US15, UC01, UC02, UC16 |
| [`A.lerTodas`](../js/controle.js#L67) | js/controle.js:67 | US18 |
| [`A.dia`](../js/controle.js#L71) | js/controle.js:71 | US09, UC10 |
| [`A.dia2`](../js/controle.js#L73) | js/controle.js:73 | US10, UC11 |
| [`A.foto`](../js/controle.js#L75) | js/controle.js:75 | US10, UC11 |
| [`A.abrirQuadra`](../js/controle.js#L77) | js/controle.js:77 | US09, US10, UC10, UC11 |
| [`A.reservar`](../js/controle.js#L79) | js/controle.js:79 | US11, UC12, RN2, RN3 |
| [`A.desistir`](../js/controle.js#L93) | js/controle.js:93 | US11, UC12 |
| [`A.metodo`](../js/controle.js#L105) | js/controle.js:105 | US12, UC13 |
| [`A.trocarMetodo`](../js/controle.js#L107) | js/controle.js:107 | US12, UC13 |
| [`A.webhookPix`](../js/controle.js#L115) | js/controle.js:115 | US12, UC13, RN3, RN8 |
| [`A.cancelando`](../js/controle.js#L117) | js/controle.js:117 | US13, UC14 |
| [`A.confirmarCancel`](../js/controle.js#L119) | js/controle.js:119 | US13, UC14, RN6 |
| [`A.avaliando`](../js/controle.js#L129) | js/controle.js:129 | US19, UC19 |
| [`A.criarPartida`](../js/controle.js#L133) | js/controle.js:133 | US14, UC15, RN7 |
| [`A.copiar`](../js/controle.js#L135) | js/controle.js:135 | US15, UC16 |
| [`A.copiarLink`](../js/controle.js#L137) | js/controle.js:137 | US15, UC16 |
| [`A.rmConvite`](../js/controle.js#L139) | js/controle.js:139 | US15, UC16 |
| [`A.desistirVaga`](../js/controle.js#L141) | js/controle.js:141 | US16, UC17 |
| [`A.sortear`](../js/controle.js#L143) | js/controle.js:143 | US17, UC18 |
| [`A.confirmarSorteio`](../js/controle.js#L151) | js/controle.js:151 | US17, UC18 |
| [`A.ptab`](../js/controle.js#L155) | js/controle.js:155 | US02, US03, US08, US20 |
| [`A.detalhar`](../js/controle.js#L157) | js/controle.js:157 | US08, UC09 |
| [`A.marcar`](../js/controle.js#L159) | js/controle.js:159 | US08, UC09 |
| [`A.cancP`](../js/controle.js#L166) | js/controle.js:166 | US08, UC09 |
| [`A.periodo`](../js/controle.js#L168) | js/controle.js:168 | US20, UC21 |
| [`A.solicitar`](../js/controle.js#L170) | js/controle.js:170 | US05, UC06 |
| [`A.inativar`](../js/controle.js#L172) | js/controle.js:172 | US07, UC08 |
| [`A.reativar`](../js/controle.js#L174) | js/controle.js:174 | US07, UC08 |
| [`A.fotoExemplo`](../js/controle.js#L176) | js/controle.js:176 | US03, US07, UC04 |
| [`A.capa`](../js/controle.js#L178) | js/controle.js:178 | US07, UC08 |
| [`A.rmFoto`](../js/controle.js#L180) | js/controle.js:180 | US07, UC08 |
| [`A.rmFunc`](../js/controle.js#L182) | js/controle.js:182 | US04, US07, UC05 |
| [`A.rmFaixa`](../js/controle.js#L184) | js/controle.js:184 | US04, US07, UC05, RN5 |
| [`A.rmBloq`](../js/controle.js#L186) | js/controle.js:186 | US07, UC08 |
| [`A.aprovar`](../js/controle.js#L190) | js/controle.js:190 | US06, UC07, RN1 |
| [`A.recusando`](../js/controle.js#L192) | js/controle.js:192 | US06, UC07 |
| [`A.delAsk`](../js/controle.js#L196) | js/controle.js:196 | LGPD |
| [`A.excluirConta`](../js/controle.js#L198) | js/controle.js:198 | LGPD, RN6 |
| [`F.filtro`](../js/controle.js#L203) | js/controle.js:203 | US09, UC10 |
| [`F.login`](../js/controle.js#L209) | js/controle.js:209 | US01, US02, UC01, RN10 |
| [`F.recuperar`](../js/controle.js#L211) | js/controle.js:211 | US01, UC01 |
| [`F.novaSenha`](../js/controle.js#L213) | js/controle.js:213 | US01, UC01 |
| [`F.regJog`](../js/controle.js#L215) | js/controle.js:215 | US01, UC02 |
| [`F.regProp`](../js/controle.js#L225) | js/controle.js:225 | US02, UC03 |
| [`F.pagar`](../js/controle.js#L238) | js/controle.js:238 | US12, UC13, RN3 |
| [`F.avaliar`](../js/controle.js#L260) | js/controle.js:260 | US19, UC19 |
| [`F.partida`](../js/controle.js#L262) | js/controle.js:262 | US14, UC15, RN7 |
| [`F.convidar`](../js/controle.js#L273) | js/controle.js:273 | US15, UC16 |
| [`F.codigo`](../js/controle.js#L282) | js/controle.js:282 | US16, UC17 |
| [`F.responder`](../js/controle.js#L284) | js/controle.js:284 | US16, UC17 |
| [`F.estab`](../js/controle.js#L298) | js/controle.js:298 | US02, UC03, RN4 |
| [`F.frp`](../js/controle.js#L300) | js/controle.js:300 | US08, UC09 |
| [`F.cancProp`](../js/controle.js#L302) | js/controle.js:302 | US08, UC09, RN6 |
| [`F.quadraDados`](../js/controle.js#L309) | js/controle.js:309 | US03, US07, UC04, UC08, RN4 |
| [`F.func`](../js/controle.js#L322) | js/controle.js:322 | US04, UC05 |
| [`F.duracao`](../js/controle.js#L329) | js/controle.js:329 | US04, UC05 |
| [`F.faixa`](../js/controle.js#L331) | js/controle.js:331 | US04, UC05, RN5 |
| [`F.bloq`](../js/controle.js#L333) | js/controle.js:333 | US04, US07, UC05, UC08, RN9 |
| [`F.recusar`](../js/controle.js#L335) | js/controle.js:335 | US06, UC07 |
| [`F.perfil`](../js/controle.js#L337) | js/controle.js:337 | US01, US16, UC02 |
| [`enviarFoto`](../js/controle.js#L367) | js/controle.js:367 | US03, UC04 |
| [`AutenticacaoService.login`](../js/servicos.js#L6) | js/servicos.js:6 | US01, US02, UC01, RN10 |
| [`AutenticacaoService.abrirSessao`](../js/servicos.js#L14) | js/servicos.js:14 | US01, US02, UC01, UC02, UC03 |
| [`AutenticacaoService.logout`](../js/servicos.js#L19) | js/servicos.js:19 | US01, UC01 |
| [`AutenticacaoService.consultarUsuarioLogado`](../js/servicos.js#L24) | js/servicos.js:24 | US01, UC01 |
| [`AutenticacaoService.recuperarSenha`](../js/servicos.js#L31) | js/servicos.js:31 | US01, UC01 |
| [`AutenticacaoService.verificarPermissao`](../js/servicos.js#L40) | js/servicos.js:40 | US03, US05, US07, US08, US11, US12, UC04, UC06, UC08, UC09, UC12, UC13, RN4 |
| [`BuscaService.buscar`](../js/servicos.js#L67) | js/servicos.js:67 | US09, UC10, RN1 |
| [`BuscaService.listarHorarios`](../js/servicos.js#L80) | js/servicos.js:80 | US09, UC10 |
| [`BuscaService.ordenar`](../js/servicos.js#L87) | js/servicos.js:87 | US09, UC10 |
| [`FiltroReserva.aceita`](../js/servicos.js#L101) | js/servicos.js:101 | US08, UC09 |
| [`ReservaService.segurarHorario`](../js/servicos.js#L109) | js/servicos.js:109 | US11, UC12, RN2, RN3, RN5 |
| [`ReservaService.liberarHorariosExpirados`](../js/servicos.js#L120) | js/servicos.js:120 | US11, US12, UC12, UC13, RN3 |
| [`DadosCartao.buscarErro`](../js/servicos.js#L137) | js/servicos.js:137 | US12, UC13 |
| [`PagamentoGateway.criarCobranca`](../js/servicos.js#L161) | js/servicos.js:161 | US12, UC13 |
| [`PagamentoGateway.estornar`](../js/servicos.js#L164) | js/servicos.js:164 | US08, US13, UC09, UC14 |
| [`GatewaySimulado.criarCobranca`](../js/servicos.js#L172) | js/servicos.js:172 | US12, UC13 |
| [`GatewaySimulado.estornar`](../js/servicos.js#L188) | js/servicos.js:188 | US08, US13, UC09, UC14 |
| [`GatewaySimulado.exigirNoAr`](../js/servicos.js#L195) | js/servicos.js:195 | US08, US12, US13, UC09, UC13, UC14 |
| [`SorteioService.sortear`](../js/servicos.js#L207) | js/servicos.js:207 | US17, UC18 |
| [`SorteioService.trocarPar`](../js/servicos.js#L225) | js/servicos.js:225 | US17, UC18 |
| [`NotificacaoService.notificar`](../js/servicos.js#L244) | js/servicos.js:244 | US05, US06, US08, US11, US12, US13, US15, US16, US17, UC06, UC07, UC09, UC12, UC13, UC14, UC16, UC17, UC18 |
| [`NotificacaoService.enviarEmail`](../js/servicos.js#L249) | js/servicos.js:249 | US01, US02, US15, UC01, UC02, UC03, UC16 |
| [`NotificacaoService.listar`](../js/servicos.js#L254) | js/servicos.js:254 | US18 |
| [`NotificacaoService.marcarTodasComoLidas`](../js/servicos.js#L259) | js/servicos.js:259 | US18 |
| [`Usuario.identificarClasse`](../js/modelo/usuarios.js#L31) | js/modelo/usuarios.js:31 | US01, US02, UC01 |
| [`Usuario.buscarPorEmail`](../js/modelo/usuarios.js#L36) | js/modelo/usuarios.js:36 | US01, US02, UC01, UC02, UC03 |
| [`Usuario.cadastrar`](../js/modelo/usuarios.js#L43) | js/modelo/usuarios.js:43 | US01, US02, UC02, UC03 |
| [`Usuario.validarCadastro`](../js/modelo/usuarios.js#L48) | js/modelo/usuarios.js:48 | US01, US02, UC02, UC03 |
| [`Usuario.solicitarConfirmacaoDeEmail`](../js/modelo/usuarios.js#L57) | js/modelo/usuarios.js:57 | US01, US02, UC02, UC03 |
| [`Usuario.confirmarEmail`](../js/modelo/usuarios.js#L62) | js/modelo/usuarios.js:62 | US01, UC02 |
| [`Usuario.autenticar`](../js/modelo/usuarios.js#L68) | js/modelo/usuarios.js:68 | US01, US02, UC01, RN10 |
| [`Usuario.registrarFalhaLogin`](../js/modelo/usuarios.js#L80) | js/modelo/usuarios.js:80 | US01, UC01, RN10 |
| [`Usuario.redefinirSenha`](../js/modelo/usuarios.js#L92) | js/modelo/usuarios.js:92 | US01, UC01 |
| [`Usuario.atualizar`](../js/modelo/usuarios.js#L102) | js/modelo/usuarios.js:102 | US01, US02 |
| [`Usuario.encerrarConta`](../js/modelo/usuarios.js#L112) | js/modelo/usuarios.js:112 | LGPD |
| [`Jogador.cadastrar`](../js/modelo/usuarios.js#L133) | js/modelo/usuarios.js:133 | US01, UC02 |
| [`Jogador.vincularConvites`](../js/modelo/usuarios.js#L143) | js/modelo/usuarios.js:143 | US15, US16, UC02, UC17 |
| [`Jogador.reservar`](../js/modelo/usuarios.js#L149) | js/modelo/usuarios.js:149 | US11, UC12, RN2 |
| [`Jogador.cancelarReserva`](../js/modelo/usuarios.js#L154) | js/modelo/usuarios.js:154 | US13, UC14, RN6 |
| [`Jogador.criarPartida`](../js/modelo/usuarios.js#L168) | js/modelo/usuarios.js:168 | US14, UC15, RN7 |
| [`Jogador.consultarHistorico`](../js/modelo/usuarios.js#L176) | js/modelo/usuarios.js:176 | US18, UC20 |
| [`Jogador.consultarPartidas`](../js/modelo/usuarios.js#L181) | js/modelo/usuarios.js:181 | US18, UC20 |
| [`Jogador.consultarConvitesPendentes`](../js/modelo/usuarios.js#L187) | js/modelo/usuarios.js:187 | US16, UC17 |
| [`Jogador.avaliar`](../js/modelo/usuarios.js#L192) | js/modelo/usuarios.js:192 | US19, UC19 |
| [`Jogador.encerrarConta`](../js/modelo/usuarios.js#L204) | js/modelo/usuarios.js:204 | LGPD, RN6 |
| [`PerfilEsportivo.cadastrar`](../js/modelo/usuarios.js#L227) | js/modelo/usuarios.js:227 | US01, UC02 |
| [`PerfilEsportivo.atualizar`](../js/modelo/usuarios.js#L232) | js/modelo/usuarios.js:232 | US16, UC17 |
| [`Proprietario.cadastrar`](../js/modelo/usuarios.js#L255) | js/modelo/usuarios.js:255 | US02, UC03 |
| [`Proprietario.cadastrarEstabelecimento`](../js/modelo/usuarios.js#L262) | js/modelo/usuarios.js:262 | US02, UC03 |
| [`Proprietario.cadastrarQuadra`](../js/modelo/usuarios.js#L269) | js/modelo/usuarios.js:269 | US03, UC04, RN4 |
| [`Proprietario.solicitarPublicacao`](../js/modelo/usuarios.js#L276) | js/modelo/usuarios.js:276 | US05, UC06, RN4 |
| [`Proprietario.listarReservas`](../js/modelo/usuarios.js#L284) | js/modelo/usuarios.js:284 | US08, UC09, RN4 |
| [`Proprietario.cancelarReserva`](../js/modelo/usuarios.js#L291) | js/modelo/usuarios.js:291 | US08, UC09, RN4, RN6 |
| [`Proprietario.consultarResumoFinanceiro`](../js/modelo/usuarios.js#L306) | js/modelo/usuarios.js:306 | US20, UC21, RN4, RN8 |
| [`Proprietario.encerrarConta`](../js/modelo/usuarios.js#L311) | js/modelo/usuarios.js:311 | LGPD |
| [`Administrador.cadastrar`](../js/modelo/usuarios.js#L326) | js/modelo/usuarios.js:326 | US06 |
| [`Administrador.listarQuadrasEmValidacao`](../js/modelo/usuarios.js#L332) | js/modelo/usuarios.js:332 | US06, UC07 |
| [`Administrador.aprovar`](../js/modelo/usuarios.js#L337) | js/modelo/usuarios.js:337 | US06, UC07, RN1 |
| [`Administrador.recusar`](../js/modelo/usuarios.js#L346) | js/modelo/usuarios.js:346 | US06, UC07 |
| [`Administrador.encerrarConta`](../js/modelo/usuarios.js#L356) | js/modelo/usuarios.js:356 | LGPD |
| [`Estabelecimento.validarDocumento`](../js/modelo/quadras.js#L21) | js/modelo/quadras.js:21 | US02, UC03 |
| [`Estabelecimento.validarCadastro`](../js/modelo/quadras.js#L26) | js/modelo/quadras.js:26 | US02, UC03 |
| [`Estabelecimento.temEnderecoCompleto`](../js/modelo/quadras.js#L34) | js/modelo/quadras.js:34 | US02, US05, UC03, UC06 |
| [`Estabelecimento.atualizar`](../js/modelo/quadras.js#L39) | js/modelo/quadras.js:39 | US02, UC03, RN4 |
| [`Estabelecimento.listarQuadras`](../js/modelo/quadras.js#L47) | js/modelo/quadras.js:47 | US03, UC04, RN4 |
| [`Comodidade.listar`](../js/modelo/quadras.js#L59) | js/modelo/quadras.js:59 | US03, US09 |
| [`Quadra.validarDados`](../js/modelo/quadras.js#L92) | js/modelo/quadras.js:92 | US03, US07, UC04, UC08 |
| [`Quadra.editar`](../js/modelo/quadras.js#L99) | js/modelo/quadras.js:99 | US03, US07, UC08 |
| [`Quadra.definirDuracao`](../js/modelo/quadras.js#L107) | js/modelo/quadras.js:107 | US04, UC05 |
| [`Quadra.validarCompletude`](../js/modelo/quadras.js#L114) | js/modelo/quadras.js:114 | US05, US06, US07, UC06, UC07, UC08 |
| [`Quadra.enviarParaValidacao`](../js/modelo/quadras.js#L128) | js/modelo/quadras.js:128 | US05, UC06 |
| [`Quadra.publicar`](../js/modelo/quadras.js#L137) | js/modelo/quadras.js:137 | US06, UC07, RN1 |
| [`Quadra.recusar`](../js/modelo/quadras.js#L145) | js/modelo/quadras.js:145 | US06, UC07 |
| [`Quadra.inativar`](../js/modelo/quadras.js#L152) | js/modelo/quadras.js:152 | US07, UC08 |
| [`Quadra.temReservaFutura`](../js/modelo/quadras.js#L160) | js/modelo/quadras.js:160 | US07, UC08 |
| [`Quadra.exigirItemRestante`](../js/modelo/quadras.js#L166) | js/modelo/quadras.js:166 | US05, US07, UC06, UC08 |
| [`Quadra.reativar`](../js/modelo/quadras.js#L172) | js/modelo/quadras.js:172 | US07, UC08 |
| [`Quadra.gerarHorarios`](../js/modelo/quadras.js#L181) | js/modelo/quadras.js:181 | US04, US09, US10, US11, UC05, UC10, UC11, UC12 |
| [`Quadra.verificarSituacao`](../js/modelo/quadras.js#L199) | js/modelo/quadras.js:199 | US04, US09, US10, US11, UC05, UC10, UC11, UC12, RN2, RN3, RN9 |
| [`Quadra.estaDisponivel`](../js/modelo/quadras.js#L207) | js/modelo/quadras.js:207 | US11, UC12, RN1, RN2 |
| [`Quadra.buscarHorario`](../js/modelo/quadras.js#L212) | js/modelo/quadras.js:212 | US10, US11, UC11, UC12 |
| [`Quadra.buscarProximaDataLivre`](../js/modelo/quadras.js#L217) | js/modelo/quadras.js:217 | US09, US10, UC10, UC11 |
| [`Quadra.calcularMediaAvaliacoes`](../js/modelo/quadras.js#L226) | js/modelo/quadras.js:226 | US09, US10, US19, UC11, UC19 |
| [`FotoQuadra.adicionar`](../js/modelo/quadras.js#L245) | js/modelo/quadras.js:245 | US03, US07, UC04 |
| [`FotoQuadra.tornarCapa`](../js/modelo/quadras.js#L251) | js/modelo/quadras.js:251 | US07, UC08 |
| [`FotoQuadra.remover`](../js/modelo/quadras.js#L258) | js/modelo/quadras.js:258 | US07, UC08 |
| [`HorarioFuncionamento.validarIntervalo`](../js/modelo/quadras.js#L278) | js/modelo/quadras.js:278 | US04, UC05 |
| [`HorarioFuncionamento.cadastrar`](../js/modelo/quadras.js#L284) | js/modelo/quadras.js:284 | US04, UC05 |
| [`HorarioFuncionamento.excluir`](../js/modelo/quadras.js#L291) | js/modelo/quadras.js:291 | US04, US07, UC05 |
| [`FaixaPreco.validarIntervalo`](../js/modelo/quadras.js#L310) | js/modelo/quadras.js:310 | US04, US07, UC05, UC08 |
| [`FaixaPreco.cadastrar`](../js/modelo/quadras.js#L315) | js/modelo/quadras.js:315 | US04, US07, UC05, UC08, RN5 |
| [`FaixaPreco.abrange`](../js/modelo/quadras.js#L323) | js/modelo/quadras.js:323 | US04, US09, US10, UC05, UC10, UC11 |
| [`FaixaPreco.calcularValor`](../js/modelo/quadras.js#L328) | js/modelo/quadras.js:328 | US04, US09, US10, UC05, UC10, UC11 |
| [`FaixaPreco.excluir`](../js/modelo/quadras.js#L333) | js/modelo/quadras.js:333 | US04, US07, UC05, RN5 |
| [`BloqueioHorario.validarIntervalo`](../js/modelo/quadras.js#L352) | js/modelo/quadras.js:352 | US04, US07, UC05, UC08 |
| [`BloqueioHorario.buscarConflito`](../js/modelo/quadras.js#L357) | js/modelo/quadras.js:357 | US04, US07, UC05, UC08, RN9 |
| [`BloqueioHorario.cadastrar`](../js/modelo/quadras.js#L362) | js/modelo/quadras.js:362 | US04, US07, UC05, UC08, RN9 |
| [`BloqueioHorario.abrange`](../js/modelo/quadras.js#L371) | js/modelo/quadras.js:371 | US04, UC05, RN9 |
| [`BloqueioHorario.excluir`](../js/modelo/quadras.js#L376) | js/modelo/quadras.js:376 | US07, UC08 |
| [`ValidacaoQuadra.registrar`](../js/modelo/quadras.js#L394) | js/modelo/quadras.js:394 | US06, UC07 |
| [`HorarioDisponivel.estaLivre`](../js/modelo/quadras.js#L414) | js/modelo/quadras.js:414 | US09, US10, US11, UC11, UC12 |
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
| [`Pagamento.recusar`](../js/modelo/reservas.js#L173) | js/modelo/reservas.js:173 | US12, UC13 |
| [`Pagamento.cancelar`](../js/modelo/reservas.js#L179) | js/modelo/reservas.js:179 | US12, UC13, RN3 |
| [`Pagamento.calcularTotalReembolsado`](../js/modelo/reservas.js#L184) | js/modelo/reservas.js:184 | US13, US20, UC14, UC21, RN6 |
| [`Pagamento.calcularComissao`](../js/modelo/reservas.js#L189) | js/modelo/reservas.js:189 | US12, US20, UC13, UC21, RN8 |
| [`Reembolso.solicitar`](../js/modelo/reservas.js#L207) | js/modelo/reservas.js:207 | US13, US08, UC14, UC09, RN6 |
| [`Reembolso.registrar`](../js/modelo/reservas.js#L223) | js/modelo/reservas.js:223 | US08, US13, UC09, UC14, RN6 |
| [`Avaliacao.validarNota`](../js/modelo/reservas.js#L245) | js/modelo/reservas.js:245 | US19, UC19 |
| [`Avaliacao.registrar`](../js/modelo/reservas.js#L250) | js/modelo/reservas.js:250 | US19, UC19 |
| [`Avaliacao.editar`](../js/modelo/reservas.js#L257) | js/modelo/reservas.js:257 | US19, UC19 |
| [`LinhaResumo.new`](../js/modelo/reservas.js#L269) | js/modelo/reservas.js:269 | US20, UC21, RN8 |
| [`ResumoFinanceiro.new`](../js/modelo/reservas.js#L281) | js/modelo/reservas.js:281 | US20, UC21, RN8 |
| [`ResumoFinanceiro.totalizar`](../js/modelo/reservas.js#L288) | js/modelo/reservas.js:288 | US20, UC21 |
| [`ResumoFinanceiro.temMovimento`](../js/modelo/reservas.js#L293) | js/modelo/reservas.js:293 | US20, UC21 |
| [`Partida.buscarPorCodigo`](../js/modelo/partidas.js#L22) | js/modelo/partidas.js:22 | US15, US16, UC16, UC17 |
| [`Partida.criar`](../js/modelo/partidas.js#L28) | js/modelo/partidas.js:28 | US14, UC15, RN7 |
| [`Partida.gerarCodigo`](../js/modelo/partidas.js#L40) | js/modelo/partidas.js:40 | US14, US15, UC15, UC16 |
| [`Partida.gerarLink`](../js/modelo/partidas.js#L49) | js/modelo/partidas.js:49 | US15, UC16 |
| [`Partida.calcularCapacidade`](../js/modelo/partidas.js#L54) | js/modelo/partidas.js:54 | US14, US15, US16, UC15, UC16, UC17 |
| [`Partida.estaAberta`](../js/modelo/partidas.js#L59) | js/modelo/partidas.js:59 | US15, US16, US17, UC16, UC17, UC18 |
| [`Partida.listarConfirmados`](../js/modelo/partidas.js#L65) | js/modelo/partidas.js:65 | US16, US17, UC17, UC18 |
| [`Partida.sortearTimes`](../js/modelo/partidas.js#L74) | js/modelo/partidas.js:74 | US17, UC18 |
| [`Partida.confirmarSorteio`](../js/modelo/partidas.js#L86) | js/modelo/partidas.js:86 | US17, UC18 |
| [`Partida.precisaSortearDeNovo`](../js/modelo/partidas.js#L98) | js/modelo/partidas.js:98 | US17, UC18 |
| [`Partida.chamarDaEspera`](../js/modelo/partidas.js#L105) | js/modelo/partidas.js:105 | US16, UC17 |
| [`Partida.avisarCancelamento`](../js/modelo/partidas.js#L113) | js/modelo/partidas.js:113 | US13, US08, UC14, UC09 |
| [`Convite.enviar`](../js/modelo/partidas.js#L134) | js/modelo/partidas.js:134 | US15, UC16 |
| [`Convite.buscarOuCriar`](../js/modelo/partidas.js#L152) | js/modelo/partidas.js:152 | US16, UC17 |
| [`Convite.aceitar`](../js/modelo/partidas.js#L160) | js/modelo/partidas.js:160 | US16, UC17 |
| [`Convite.entrarEmEspera`](../js/modelo/partidas.js#L179) | js/modelo/partidas.js:179 | US16, UC17 |
| [`Convite.recusar`](../js/modelo/partidas.js#L188) | js/modelo/partidas.js:188 | US16, UC17 |
| [`Convite.excluir`](../js/modelo/partidas.js#L197) | js/modelo/partidas.js:197 | US15, UC16 |
| [`Escalacao.verificarGoleiro`](../js/modelo/partidas.js#L214) | js/modelo/partidas.js:214 | US17, UC18 |
| [`Time.cadastrar`](../js/modelo/partidas.js#L230) | js/modelo/partidas.js:230 | US17, UC18 |
| [`Time.adicionarJogador`](../js/modelo/partidas.js#L235) | js/modelo/partidas.js:235 | US17, UC18 |
| [`Time.calcularNivelTotal`](../js/modelo/partidas.js#L240) | js/modelo/partidas.js:240 | US17, UC18 |
| [`Time.excluir`](../js/modelo/partidas.js#L245) | js/modelo/partidas.js:245 | US17, UC18 |
| [`Notificacao.registrar`](../js/modelo/notificacoes.js#L14) | js/modelo/notificacoes.js:14 | US05, US06, US08, US11, US12, US13, US15, US16, US17, UC06, UC07, UC09, UC12, UC13, UC14, UC16, UC17, UC18 |
| [`Notificacao.marcarComoLida`](../js/modelo/notificacoes.js#L19) | js/modelo/notificacoes.js:19 | US18 |
| [`EmailSimulado.registrar`](../js/modelo/notificacoes.js#L45) | js/modelo/notificacoes.js:45 | US01, US02, US15, UC01, UC02, UC03, UC16 |

## Testes

| Nº | Requisito | O que confere |
|---|---|---|
| T1 | US01 | jogador se cadastra, sai e entra de novo |
| T2 | US01 | e-mail repetido é recusado e o aceite dos termos é exigido |
| T3 | RN10 | cinco senhas erradas seguidas bloqueiam a conta por 15 minutos; um acerto zera a contagem |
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
| T73 | RN3 | a contagem chega a zero de verdade, libera o horário e não trava a tela |
| T74 | RN6 | o prazo gratuito é o da quadra e vale até o último minuto |
| T75 | RN6 | desistir numa aba parada não cancela reserva que outra aba já pagou |
| T76 | RN4 | chamada direta não paga, não cancela e não desiste da reserva de outro jogador |
| T77 | RN1 | chamada direta não reserva quadra fora da busca nem data inventada |
| T78 | US12 | Pix não é confirmado com o gateway fora do ar nem depois do vencimento |
| T79 | US14 | em quadra pequena a partida usa o maior time que cabe |
| T80 | US15 | convites não repetem contato e não passam da capacidade |
| T81 | US16 | lista de espera chama quem entrou primeiro; aceitar de novo não muda nada |
| T82 | US17 | não confirma sorteio desatualizado nem de partida cancelada |
| T83 | US18 | partida cancelada aparece como cancelada para o convidado |
| T84 | US07 | quadra inativa só volta à busca com o cadastro completo |
| T85 | US02 | UC03 2b: endereço só com espaços é recusado no cadastro e na edição |
| T86 | US05 | quadra sem preço para nenhum horário aberto não pode ser enviada |
| T87 | Qualidade | excluir a conta com outra aba gravando devolve tudo e anonimiza |
| T88 | Qualidade | recarregar mantém a tela; redesenhar mantém o que estava digitado e o foco |
| T89 | Qualidade | dados gravados estragados recomeçam com o exemplo |
