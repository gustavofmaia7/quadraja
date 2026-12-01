'use strict';
/* Relógio da aplicação: o modo demonstração pode adiantar o tempo. */
const agora = () => Date.now() + (Repositorio.dados?.relogio ?? 0);
const hoje = () => dataISO(new Date(agora()));

/* Repositorio: cadastrar, consultar, listar e excluir qualquer classe «persistent».
   Os objetos ficam no armazenamento do navegador, uma coleção por entidade do modelo conceitual.
   A sessão é por aba: dá para abrir duas abas com usuários diferentes. */
class Repositorio {
  static CHAVE = 'quadraja.v2';
  static CHAVE_SESSAO = 'quadraja.sessao';
  static dados = null;
  static gravado = null; // último texto lido ou gravado: serve para notar mudanças feitas em outra aba

  static get CLASSES() {
    return {
      usuarios: Usuario, perfis: PerfilEsportivo, estabelecimentos: Estabelecimento, comodidades: Comodidade,
      quadras: Quadra, fotos: FotoQuadra, horarios: HorarioFuncionamento, faixas: FaixaPreco,
      bloqueios: BloqueioHorario, validacoes: ValidacaoQuadra, reservas: Reserva, pagamentos: Pagamento,
      reembolsos: Reembolso, partidas: Partida, convites: Convite, times: Time, avaliacoes: Avaliacao,
      notificacoes: Notificacao, emails: EmailSimulado,
    };
  }

  static esvaziar() {
    Repositorio.dados = { versao: 2, relogio: 0, gatewayForaDoAr: false };
    for (const colecao of Object.keys(Repositorio.CLASSES)) Repositorio.dados[colecao] = [];
  }

  /* Lê o que está gravado e devolve cada registro à sua classe. */
  static carregar() {
    let texto = null;
    let bruto = null;
    try {
      texto = localStorage.getItem(Repositorio.CHAVE);
      bruto = JSON.parse(texto);
    } catch { /* armazenamento bloqueado ou estragado: recomeça com os dados de exemplo */ }
    if (!bruto || bruto.versao !== 2) return false;
    Repositorio.gravado = texto;
    Repositorio.esvaziar();
    for (const campo of ['relogio', 'gatewayForaDoAr']) Repositorio.dados[campo] = bruto[campo];
    for (const [colecao, Classe] of Object.entries(Repositorio.CLASSES)) {
      Repositorio.dados[colecao] = (bruto[colecao] ?? []).map((d) => {
        const Real = Classe === Usuario ? Usuario.identificarClasse(d.perfil) : Classe;
        return new Real(d);
      });
    }
    return true;
  }

  /* Se outra aba gravou algo, relê antes de continuar. */
  static sincronizar() {
    let texto = null;
    try { texto = localStorage.getItem(Repositorio.CHAVE); } catch { return false; }
    return texto !== null && texto !== Repositorio.gravado && Repositorio.carregar();
  }

  static salvar() {
    const texto = JSON.stringify(Repositorio.dados);
    try {
      localStorage.setItem(Repositorio.CHAVE, texto);
      Repositorio.gravado = texto;
    } catch {
      setTimeout(() => avisar('Armazenamento do navegador cheio ou bloqueado: esta mudança vale só até fechar a página.'), 0);
    }
  }

  static get sessao() {
    try { return sessionStorage.getItem(Repositorio.CHAVE_SESSAO) ?? Repositorio.sessaoNaMemoria ?? null; } catch { return Repositorio.sessaoNaMemoria ?? null; }
  }

  static set sessao(usuarioId) {
    Repositorio.sessaoNaMemoria = usuarioId;
    try {
      if (usuarioId) sessionStorage.setItem(Repositorio.CHAVE_SESSAO, usuarioId);
      else sessionStorage.removeItem(Repositorio.CHAVE_SESSAO);
    } catch { /* fica só na memória */ }
  }

  static cadastrar(colecao, objeto) {
    Repositorio.dados[colecao].push(objeto);
    Repositorio.salvar();
    return objeto;
  }

  static consultar(colecao, id) {
    return Repositorio.dados[colecao].find((o) => o.id === id);
  }

  static listar(colecao, filtro = () => true) {
    return Repositorio.dados[colecao].filter(filtro);
  }

  static excluir(colecao, id) {
    Repositorio.dados[colecao] = Repositorio.dados[colecao].filter((o) => o.id !== id);
    Repositorio.salvar();
  }
}
