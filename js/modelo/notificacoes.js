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

  // [US06 US08 US12 US13 US15 US16 US17]
  registrar() {
    Repositorio.cadastrar('notificacoes', this);
  }

  // [US18]
  marcarComoLida() {
    this.lida = true;
    Repositorio.salvar();
  }
}

class EmailSimulado {
  constructor(d) {
    this.id = d.id ?? novoId('m');
    this.destinatario = d.destinatario;
    this.assunto = d.assunto;
    this.texto = d.texto;
    this.link = d.link ?? null;
    this.data = d.data ?? agora();
  }

  // [US01 US02 US15 UC01 UC02 UC16]
  registrar() {
    Repositorio.cadastrar('emails', this);
  }
}
