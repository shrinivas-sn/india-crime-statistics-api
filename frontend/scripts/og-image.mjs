import { execFileSync } from 'node:child_process';
import { existsSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const FRONTEND = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(FRONTEND, 'public', 'og-image.png');
const TMP_HTML = join(FRONTEND, '.og-image-render.html');
const browser = [process.env.CHROME_PATH, 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean).find((p) => existsSync(p));
if (!browser) throw new Error('No headless browser found.');
writeFileSync(TMP_HTML, `<!doctype html><html><head><meta charset="utf-8" /><style>body{margin:0;width:1200px;height:630px;background:#f6f6f4;color:#1f2428;font-family:Georgia,serif;display:flex;flex-direction:column;justify-content:space-between;padding:58px 66px;box-sizing:border-box;border-top:12px solid #334155;}.tag{display:inline-block;padding:8px 16px;border-radius:3px;background:#eceee9;border:1px solid #d4d8dc;color:#334155;font-family:ui-monospace,monospace;font-size:20px;font-weight:700;}h1{font-size:58px;line-height:1.08;margin:26px 0 18px;}p{font-family:system-ui,sans-serif;font-size:27px;color:#555e67;margin:0;max-width:960px;line-height:1.35;}.footer{display:flex;justify-content:space-between;font-family:ui-monospace,monospace;font-size:21px;color:#555e67;border-top:1px solid #d4d8dc;padding-top:22px;}</style></head><body><div><span class="tag">KEYLESS REST API · CORS * · GODL</span><h1>India Crime Statistics API</h1><p>Checked official National Crime Records Bureau (NCRB) tables from data.gov.in with row-level provenance.</p></div><div class="footer"><span>GET /v1/states · /v1/cybercrime · /v1/missing-persons</span><span>india-crime-statistics-api.vercel.app</span></div></body></html>`, 'utf8');
try {
  execFileSync(browser, ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', '--window-size=1200,630', `--screenshot=${OUT}`, `file://${TMP_HTML.replace(/\\/g, '/')}`], { stdio: 'pipe' });
  console.log(`Saved ${OUT} (${statSync(OUT).size} bytes)`);
} finally { if (existsSync(TMP_HTML)) unlinkSync(TMP_HTML); }
