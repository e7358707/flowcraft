import { chromium } from './node_modules/playwright/index.mjs';

const BASE = 'http://localhost:5180';
const API  = 'http://localhost:8000';
const results = [];

const pass = (name) => { results.push({ name, ok: true });  console.log(`  OK  ${name}`); };
const fail = (name, err) => { results.push({ name, ok: false, err: String(err) }); console.log(`  !! ${name}: ${err}`); };

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.setViewportSize({ width: 1440, height: 900 });

// 1. Carga de pagina
console.log('\n--- CARGA ---');
try {
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const inputs = await page.$$('input');
  if (inputs.length >= 2) pass('Pagina carga y muestra login');
  else fail('Pagina carga', 'No hay inputs de login');
} catch(e) { fail('Pagina carga', e); }

// 2. Login incorrecto
console.log('\n--- AUTH ---');
try {
  await page.locator('input[placeholder="Usuario"]').fill('admin');
  await page.locator('input[placeholder="Contrasena"]').fill('wrongpassword').catch(()=>{});
  const passInput = page.locator('input[type="password"]');
  await passInput.fill('wrongpassword');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1800);
  const body = await page.$eval('body', el => el.innerText);
  const inEditor = body.includes('Ejecutar');
  if (!inEditor) pass('Rechaza credenciales incorrectas');
  else fail('Rechaza credenciales incorrectas', 'Entro con password malo');
} catch(e) { fail('Rechaza credenciales incorrectas', e); }

// 3. Login correcto (fresh navigation avoids stale state after wrong-password re-render)
try {
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.locator('input[placeholder="Usuario"]').fill('admin');
  await page.locator('input[placeholder="Contraseña"]').fill('flowcraft2024');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(2800);
  const body = await page.$eval('body', el => el.innerText);
  if (body.includes('Ejecutar')) pass('Login correcto -> editor visible');
  else fail('Login correcto', 'Editor no aparecio: ' + body.slice(0,100));
} catch(e) { fail('Login correcto', e); }

// 4. API - login token
console.log('\n--- API ---');
let token = '';
try {
  const r = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'flowcraft2024' }),
  });
  const d = await r.json();
  token = d.access_token;
  if (r.ok && token) pass('POST /auth/login -> token OK');
  else fail('POST /auth/login', JSON.stringify(d));
} catch(e) { fail('POST /auth/login', e); }

// 5. GET /auth/me
try {
  const r = await fetch(`${API}/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
  const d = await r.json();
  if (r.ok && d.username) pass('GET /auth/me -> ' + d.username);
  else fail('GET /auth/me', JSON.stringify(d));
} catch(e) { fail('GET /auth/me', e); }

// 6. CRUD flujos
console.log('\n--- FLUJOS ---');
let flowId = '';
try {
  const r = await fetch(`${API}/flows`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ name: 'Test E2E', nodes: [], edges: [] }),
  });
  const d = await r.json();
  flowId = d.id;
  if (r.ok && flowId) pass('POST /flows -> creado ' + flowId.slice(0,8));
  else fail('POST /flows', JSON.stringify(d));
} catch(e) { fail('POST /flows', e); }

try {
  const r = await fetch(`${API}/flows`, { headers: { Authorization: `Bearer ${token}` } });
  const d = await r.json();
  if (r.ok && Array.isArray(d)) pass('GET /flows -> ' + d.length + ' flujo(s)');
  else fail('GET /flows', JSON.stringify(d));
} catch(e) { fail('GET /flows', e); }

try {
  const r = await fetch(`${API}/flows`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ id: flowId, name: 'Test E2E editado', nodes: [], edges: [] }),
  });
  if (r.ok) pass('POST /flows (update) -> actualizado');
  else fail('POST /flows (update)', await r.text());
} catch(e) { fail('POST /flows (update)', e); }

// 7. Ejecutar flujo
console.log('\n--- EJECUCION ---');
let runId = '';
try {
  const flow = {
    id: flowId,
    nodes: [
      { id: 'n1', type: 'trigger', subtype: 'Manual', x: 0,   y: 0, config: {} },
      { id: 'n2', type: 'http',    subtype: 'GET',    x: 300, y: 0,
        config: { url: 'https://httpbin.org/get' } }
    ],
    edges: [{ id: 'e1', src: 'n1', tgt: 'n2', srcH: 'out', tgtH: 'in' }]
  };
  const r = await fetch(`${API}/flows/${flowId}/run`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ flow }),
  });
  const d = await r.json();
  runId = d.run_id;
  if (r.ok && runId) pass('POST /flows/:id/run -> ' + runId.slice(0,8));
  else fail('POST /flows/:id/run', JSON.stringify(d));
} catch(e) { fail('POST /flows/:id/run', e); }

// Esperar ejecucion
await new Promise(r => setTimeout(r, 5000));

try {
  const r = await fetch(`${API}/runs/${runId}`, { headers: { Authorization: `Bearer ${token}` } });
  const d = await r.json();
  if (r.ok && d.status) pass('GET /runs/:id -> status: ' + d.status);
  else fail('GET /runs/:id', JSON.stringify(d));
} catch(e) { fail('GET /runs/:id', e); }

try {
  const r = await fetch(`${API}/runs`, { headers: { Authorization: `Bearer ${token}` } });
  const d = await r.json();
  if (r.ok && Array.isArray(d)) pass('GET /runs -> ' + d.length + ' ejecucion(es)');
  else fail('GET /runs', JSON.stringify(d));
} catch(e) { fail('GET /runs', e); }

// 8. Webhooks
console.log('\n--- WEBHOOKS ---');
let webhookId = '';
let webhookSecret = '';
try {
  const r = await fetch(`${API}/webhooks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ flow_id: flowId, node_id: 'n1' }),
  });
  const d = await r.json();
  webhookId = d.webhook_id;
  webhookSecret = d.secret || '';
  if (r.ok && webhookId) pass('POST /webhooks -> ' + webhookId.slice(0,8));
  else fail('POST /webhooks', JSON.stringify(d));
} catch(e) { fail('POST /webhooks', e); }

// Disparar webhook (API requires X-FlowCraft-Secret header)
try {
  const r = await fetch(`${API}/webhook/${webhookId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-FlowCraft-Secret': webhookSecret },
    body: JSON.stringify({ test: true }),
  });
  const d = await r.json();
  if (r.ok && d.run_id) pass('POST /webhook/:id -> run_id ' + d.run_id.slice(0,8));
  else fail('POST /webhook/:id', JSON.stringify(d));
} catch(e) { fail('POST /webhook/:id', e); }

// 9. Versiones
console.log('\n--- VERSIONES ---');
try {
  const r = await fetch(`${API}/flows/${flowId}/versions`, { headers: { Authorization: `Bearer ${token}` } });
  const d = await r.json();
  if (r.ok) pass('GET /flows/:id/versions -> ' + (Array.isArray(d) ? d.length + ' version(es)' : 'ok'));
  else fail('GET /flows/:id/versions', JSON.stringify(d));
} catch(e) { fail('GET /flows/:id/versions', e); }

// 10. UI - selector de nodo (Nodo button opens the connector picker)
console.log('\n--- UI ---');
try {
  await page.locator('button:has-text("Nodo")').click({ force: true });
  await page.waitForTimeout(800);
  const body = await page.$eval('body', el => el.innerText);
  if (body.includes('SELECT') || body.includes('Trigger') || body.includes('HTTP') || body.includes('CONNECTOR')) pass('Botón Nodo abre selector de conector');
  else fail('Botón Nodo', 'No abrió selector: ' + body.slice(0,120));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
} catch(e) { fail('Botón Nodo', e); }

// UI - abrir panel Flujos
try {
  await page.locator('button:has-text("Flujos")').click({ force: true });
  await page.waitForTimeout(800);
  const body = await page.$eval('body', el => el.innerText);
  if (body.includes('MIS FLUJOS') || body.includes('Test E2E')) pass('Panel Flujos abre');
  else fail('Panel Flujos', 'No abrió: ' + body.slice(0, 100));
  // cerrar con backdrop
  await page.mouse.click(50, 800);
  await page.waitForTimeout(400);
} catch(e) { fail('Panel Flujos', e); }

// UI - abrir Programador
try {
  await page.locator('button:has-text("Programador")').click({ force: true });
  await page.waitForTimeout(800);
  const body = await page.$eval('body', el => el.innerText);
  if (body.includes('PROGRAMADOR VISUAL') || body.includes('EXPRESION CRON') || body.includes('DISPARADORES')) pass('Panel Programador abre');
  else fail('Panel Programador', 'No abrió');
  await page.mouse.click(50, 800);
  await page.waitForTimeout(400);
} catch(e) { fail('Panel Programador', e); }

// 11. Limpieza
console.log('\n--- LIMPIEZA ---');
try {
  const r = await fetch(`${API}/flows/${flowId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (r.ok) pass('DELETE /flows/:id -> eliminado');
  else fail('DELETE /flows/:id', await r.text());
} catch(e) { fail('DELETE /flows/:id', e); }

// Screenshot final
await page.screenshot({ path: 'C:/Users/e7358/Desktop/e2e_final.png' });

await browser.close();

// Resumen
const total  = results.length;
const ok     = results.filter(r => r.ok).length;
const failed = results.filter(r => !r.ok);

console.log('\n' + '='.repeat(50));
console.log(`RESULTADO: ${ok}/${total} tests pasaron`);
if (failed.length) {
  console.log('\nFALLOS:');
  failed.forEach(f => console.log(`  x ${f.name}: ${f.err}`));
}
console.log('='.repeat(50) + '\n');
process.exit(failed.length > 0 ? 1 : 0);
