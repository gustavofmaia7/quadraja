'use strict';
/* Funções de apoio: formatação, datas e validações. Nenhuma regra de negócio mora aqui. */

const $ = (seletor) => document.querySelector(seletor);

/* Texto digitado por usuários sempre passa por aqui antes de ir para a tela. */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const SELO_FICTICIO = '[DADO FICTÍCIO]';
const comSelo = (s) => esc(s).replace(SELO_FICTICIO, '<span class="tag">Dado fictício</span>');
const semSelo = (s) => String(s ?? '').replace(SELO_FICTICIO, '').trim();

const dois = (n) => String(n).padStart(2, '0');
const reais = (n) => `R$ ${Number(n).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+,)/g, '.')}`;
const notaBR = (n) => Number(n).toFixed(1).replace('.', ',');
const centavos = (n) => Math.round(n * 100) / 100;
const soma = (lista) => lista.reduce((a, b) => a + b, 0);
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const novoId = (prefixo) => prefixo + Math.random().toString(36).slice(2, 8);

/* ----- datas e horas (datas em AAAA-MM-DD, horas em HH:MM) ----- */
const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const dataISO = (d) => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
const dataBR = (iso) => iso.split('-').reverse().join('/');
const diaDaSemana = (iso) => new Date(`${iso}T12:00:00`).getDay();
function dataHoraBR(ms) {
  const d = new Date(ms);
  return `${dois(d.getDate())}/${dois(d.getMonth() + 1)} ${dois(d.getHours())}:${dois(d.getMinutes())}`;
}
function somarDias(iso, n) {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + n);
  return dataISO(d);
}
function emMinutos(hora) {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}
const emHora = (min) => `${dois(Math.floor(min / 60))}:${dois(min % 60)}`;
/* Os intervalos [a1, a2) e [b1, b2) se cruzam? */
const sobrepoe = (a1, a2, b1, b2) => emMinutos(a1) < emMinutos(b2) && emMinutos(a2) > emMinutos(b1);

const horaValida = (h) => /^([01]\d|2[0-3]):[0-5]\d$/.test(h);
const dataValida = (d) => /^\d{4}-\d\d-\d\d$/.test(d);

/* Para comparar textos sem ligar para acento nem maiúscula. */
const semAcento = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function embaralhar(lista) {
  const l = [...lista];
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}

/* Resumo de senha só para demonstração. Em produção: bcrypt ou argon2 no servidor. */
function resumirSenha(s) {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
}

/* ----- validações ----- */
const emailValido = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const telefoneValido = (t) => soDigitos(t).length >= 10;
const soDigitos = (s) => String(s ?? '').replace(/\D/g, '');
/* E-mails iguais sem ligar para maiúsculas; telefones iguais pelos dígitos. */
function mesmoContato(a, b) {
  if (emailValido(a) || emailValido(b)) return a.trim().toLowerCase() === b.trim().toLowerCase();
  return soDigitos(a) !== '' && soDigitos(a) === soDigitos(b);
}
function luhnValido(numero) {
  let total = 0;
  let dobra = false;
  for (let i = numero.length - 1; i >= 0; i--) {
    let d = +numero[i];
    if (dobra) { d *= 2; if (d > 9) d -= 9; }
    total += d;
    dobra = !dobra;
  }
  return numero.length >= 13 && total % 10 === 0;
}
function digitoVerificador(base, pesos) {
  const r = soma(base.split('').map((c, i) => c * pesos[i])) % 11;
  return r < 2 ? 0 : 11 - r;
}
const PESOS_CNPJ1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
const PESOS_CNPJ2 = [6, ...PESOS_CNPJ1];
function cpfValido(c) {
  if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
  const a = digitoVerificador(c.slice(0, 9), [10, 9, 8, 7, 6, 5, 4, 3, 2]);
  return c.slice(9) === `${a}${digitoVerificador(c.slice(0, 9) + a, [11, 10, 9, 8, 7, 6, 5, 4, 3, 2])}`;
}
function cnpjValido(c) {
  if (c.length !== 14 || /^(\d)\1+$/.test(c)) return false;
  const a = digitoVerificador(c.slice(0, 12), PESOS_CNPJ1);
  return c.slice(12) === `${a}${digitoVerificador(c.slice(0, 12) + a, PESOS_CNPJ2)}`;
}
function cnpjCompleto(base12) {
  const a = digitoVerificador(base12, PESOS_CNPJ1);
  return base12 + a + digitoVerificador(base12 + a, PESOS_CNPJ2);
}

/* ----- erros que viram mensagem na tela ----- */
class ErroDeNegocio extends Error {
  constructor(mensagem, codigo = '') { super(mensagem); this.codigo = codigo; }
}
class ErroDeGateway extends ErroDeNegocio {}
function exigir(condicao, mensagem, codigo) {
  if (!condicao) throw new ErroDeNegocio(mensagem, codigo);
}
