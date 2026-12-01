'use strict';
/* Avisos internos e e-mails simulados (o MVP não tem servidor de e-mail). */

class Notificacao {
  constructor(d) {
    this.id = d.id ?? novoId('n');
    this.usuarioId = d.usuarioId;
    this.mensagem = d.mensagem;
    this.data = d.data ?? agora();
    this.lida = d.lida ?? false;
  }

  // [US05 US06 US08 US11 US12 US13 US15 US16 US17 UC06 UC07 UC09 UC12 UC13 UC14 UC16 UC17 UC18]
  registrar() {
    Repositorio.cadastrar('notificacoes', this);
  }

  // [US18]
  marcarComoLida() {
    this.lida = true;
    Repositorio.salvar();
  }
}

/* Botão do e-mail: o que ele mostra, a ação que faz e em que registro. */
class LinkEmail {
  constructor(d) {
    this.rotulo = d.rotulo;
    this.acao = d.acao;
    this.alvo = d.alvo;
  }
}

class EmailSimulado {
  constructor(d) {
    this.id = d.id ?? novoId('m');
    this.destinatario = d.destinatario;
    this.assunto = d.assunto;
    this.texto = d.texto;
    this.link = d.link ? new LinkEmail(d.link) : null;
    this.data = d.data ?? agora();
  }

  // [US01 US02 US15 UC01 UC02 UC03 UC16]
  registrar() {
    Repositorio.cadastrar('emails', this);
  }
}
