const puppeteer = require('puppeteer');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const base = process.env.BASE_URL || 'http://localhost:5173';
const out = path.join(__dirname, 'results');
fs.mkdirSync(out, { recursive: true });
const results = [];
(async () => {
  const browser = await puppeteer.launch({ headless: true, ...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {}) });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1366, height: 900 });
    async function test(id, run) {
      try { await run(); await page.screenshot({path:path.join(out,id+'.png'),fullPage:true}); results.push({id,passed:true}); }
      catch(e) { results.push({id,passed:false,error:e.message}); await page.screenshot({path:path.join(out,id+'-failed.png'),fullPage:true}).catch(()=>{}); }
    }
    async function open(route) { await page.goto(base+route,{waitUntil:'networkidle0',timeout:45000}); }
    async function clickText(selector,text) {
      const buttons=await page.$$(selector);
      for(const b of buttons) if((await b.evaluate(e=>e.textContent)).trim()===text) {await b.click();return;}
      throw Error('Element not found: '+text);
    }
    await test('LAYOUT-01',async()=>{await open('/login'); assert(await page.$('input[type=email]'));assert(await page.$('input[type=password]'));assert(await page.$('button[type=submit]'));});
    await test('LAYOUT-02',async()=>{await open('/catalog');assert(await page.$('h2'));assert(await page.$('table'));assert(await page.$('.ant-select'));assert(await page.$('.ant-input-number'));});
    await test('LAYOUT-03',async()=>{await open('/builder');assert.equal(await page.$$eval('.ant-card button',bs=>bs.filter(b=>b.textContent.trim()==='Выбрать').length),7);assert(await page.$('h2'));assert((await page.content()).includes('Проверить совместимость'));});
    await test('CASE-01-empty-build',async()=>{await open('/builder');await clickText('button','Проверить совместимость');await page.waitForFunction(()=>document.body.innerText.includes('Сначала добавьте хотя бы одну деталь'));assert.equal(await page.$('.ant-modal-content'),null);});
    await test('CASE-02-select-remove',async()=>{await open('/builder');await clickText('button','Выбрать');await page.waitForSelector('.ant-drawer-body .ant-list-item');const name=await page.$eval('.ant-drawer-body .ant-list-item-meta-title',e=>e.textContent);await clickText('.ant-drawer-body button','Выбрать');await page.waitForFunction(n=>document.querySelector('main')?.textContent.includes(n),{},name);await page.waitForSelector('.ant-drawer-mask',{hidden:true});await clickText('button','Удалить');await page.waitForFunction(()=>!Array.from(document.querySelectorAll('button')).some(b=>b.textContent.trim()==='Удалить'));assert.equal(await page.$$eval('.ant-card button',bs=>bs.filter(b=>b.textContent.trim()==='Выбрать').length),7);});
    await test('CASE-03-empty-cart',async()=>{await open('/builder');await page.evaluate(()=>localStorage.removeItem('cart'));await clickText('button','Добавить в корзину');await page.waitForFunction(()=>document.body.innerText.includes('Сборка пуста!'));assert.equal(await page.evaluate(()=>localStorage.getItem('cart')),null);});
  } finally { await browser.close(); fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({date:new Date().toISOString(),base,results},null,2)); }
  console.log(JSON.stringify(results,null,2));
  if(results.some(r=>!r.passed))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
