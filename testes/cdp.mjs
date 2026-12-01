// Mini-cliente do Chrome headless (CDP) sem dependencias: Node 22+ (WebSocket nativo).
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
export const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
export async function abrirChrome({ largura = 1280, altura = 800, escala = 1, args = [] } = {}) {
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'qj-chrome-'));
  const proc = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, '--no-first-run', '--no-default-browser-check', '--disable-sync', '--hide-scrollbars', '--lang=pt-BR', '--accept-lang=pt-BR', `--window-size=${largura},${altura}`, ...args, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'], env: { ...process.env, LANG: 'pt_BR.UTF-8' } });
  const url = await new Promise((ok, no) => {
    let s = '';
    const t = setTimeout(() => no(new Error('Chrome nao abriu')), 20000);
    proc.stderr.on('data', (d) => { s += d; const m = s.match(/DevTools listening on (ws:\S+)/); if (m) { clearTimeout(t); ok(m[1]); } });
  });
  const ws = new WebSocket(url);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  let seq = 0; const pend = new Map(); const ouvintes = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.no(new Error(m.error.message)) : p.ok(m.result); }
    else for (const o of ouvintes) o(m);
  };
  const enviar = (method, params = {}, sessionId) => new Promise((ok, no) => { const id = ++seq; pend.set(id, { ok, no }); ws.send(JSON.stringify({ id, method, params, sessionId })); });
  async function pagina(opts = {}) {
    const browserContextId = opts.contexto ?? (await enviar('Target.createBrowserContext')).browserContextId;
    const { targetId } = await enviar('Target.createTarget', { url: 'about:blank', browserContextId });
    const { sessionId } = await enviar('Target.attachToTarget', { targetId, flatten: true });
    const s = (m, p) => enviar(m, p, sessionId);
    const erros = [];
    ouvintes.push((m) => {
      if (m.sessionId !== sessionId) return;
      if (m.method === 'Runtime.exceptionThrown') erros.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
      if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') erros.push('console.error: ' + m.params.args.map((a) => a.value || a.description).join(' '));
    });
    await s('Page.enable'); await s('Runtime.enable');
    await s('Emulation.setDeviceMetricsOverride', { width: opts.largura || largura, height: opts.altura || altura, deviceScaleFactor: opts.escala || escala, mobile: !!opts.celular });
    await s('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: opts.tema || 'light' }] });
    await s('Emulation.setLocaleOverride', { locale: 'pt-BR' }).catch(() => {});
    await s('Emulation.setTimezoneOverride', { timezoneId: 'America/Sao_Paulo' }).catch(() => {});
    const avaliar = async (expr) => {
      const r = await s('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true, userGesture: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    };
    const ir = async (u, espera = 700) => {
      const ok = new Promise((r) => { const o = (m) => { if (m.sessionId === sessionId && m.method === 'Page.loadEventFired') { ouvintes.splice(ouvintes.indexOf(o), 1); r(); } }; ouvintes.push(o); });
      await s('Page.navigate', { url: u }); await Promise.race([ok, dormir(15000)]); await dormir(espera);
    };
    const foto = async (arq, o = {}) => {
      let clip;
      if (o.inteira) { const m = await s('Page.getLayoutMetrics'); clip = { x: 0, y: 0, width: m.cssContentSize.width, height: Math.min(o.max || 6000, m.cssContentSize.height), scale: 1 }; }
      const r = await s('Page.captureScreenshot', { format: arq.endsWith('.jpg') ? 'jpeg' : 'png', captureBeyondViewport: !!o.inteira, clip });
      fs.writeFileSync(arq, Buffer.from(r.data, 'base64')); return arq;
    };
    return { s, avaliar, ir, foto, erros, sessionId, irma: () => pagina({ ...opts, contexto: browserContextId }), fechar: () => enviar('Target.disposeBrowserContext', { browserContextId }).catch(() => {}) };
  }
  async function fechar() {
    try { await Promise.race([enviar('Browser.close'), dormir(2000)]); } catch {}
    await dormir(300); try { proc.kill('SIGKILL'); } catch {}
    await dormir(300); fs.rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
  return { pagina, fechar, enviar, ouvintes };
}
