'use strict';
/* Enumerações do diagrama de classes. */
const enumerar = (...nomes) => Object.freeze(Object.fromEntries(nomes.map((n) => [n, n])));

const PerfilUsuario = enumerar('JOGADOR', 'PROPRIETARIO', 'ADMIN');
const StatusUsuario = enumerar('ATIVO', 'EXCLUIDO');
const StatusQuadra = enumerar('RASCUNHO', 'EM_VALIDACAO', 'PUBLICADA', 'RECUSADA', 'INATIVA');
const ResultadoValidacao = enumerar('APROVADA', 'RECUSADA');
const SituacaoHorario = enumerar('LIVRE', 'RESERVADO', 'BLOQUEADO', 'ENCERRADO');
const StatusReserva = enumerar('PRE_RESERVADA', 'CONFIRMADA', 'CANCELADA', 'REALIZADA', 'NAO_COMPARECEU', 'EXPIRADA');
const MetodoPagamento = enumerar('PIX', 'CARTAO');
const StatusPagamento = enumerar('PENDENTE', 'APROVADO', 'RECUSADO', 'CANCELADO');
const StatusReembolso = enumerar('PENDENTE', 'CONCLUIDO');
const StatusConvite = enumerar('PENDENTE', 'ACEITO', 'RECUSADO', 'ESPERA');
const Posicao = Object.freeze({ GOLEIRO: 'Goleiro', DEFESA: 'Defesa', MEIO: 'Meio', ATAQUE: 'Ataque' });
