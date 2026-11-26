// Roda a página em todos os PDFs de uma pasta (Chrome headless) e salva as saídas.
// Uso: node teste/lote.js <pasta com PDFs> <pasta de saída> [url ou caminho da página]
const puppeteer = require('puppeteer-core');
const fs = require('fs'), path = require('path');
const [,, entrada, saida, alvo = path.resolve(__dirname, '../index.html')] = process.argv;
const url = alvo.startsWith('http') ? alvo : 'file://' + path.resolve(alvo);
(async () => {
  fs.mkdirSync(saida, { recursive: true });
  const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: true });
  const pdfs = fs.readdirSync(entrada).filter(f => /\.pdf$/i.test(f)).sort();
  for (const f of pdfs) {
    const p = await b.newPage();
    const cdp = await p.createCDPSession();
    await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: path.resolve(saida) });
    await p.goto(url, { waitUntil: 'networkidle0' });
    await (await p.$('#arquivo')).uploadFile(path.join(entrada, f));
    await p.waitForFunction(() => /Pronto|Não/.test(document.getElementById('status').textContent), { timeout: 180000 });
    const status = await p.$eval('#status', e => e.textContent);
    const avisos = await p.$$eval('#avisos li', l => l.map(e => e.textContent));
    if (status.startsWith('Pronto')) { await p.click('#baixar'); await new Promise(r => setTimeout(r, 5000)); }
    console.log(`${f}: ${status}${avisos.length ? '\n  ' + avisos.join('\n  ') : ''}`);
    await p.close();
  }
  await b.close();
})();
