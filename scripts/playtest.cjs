#!/usr/bin/env node
// Offline Chromium smoke test. Each run gets fresh storage and a new output directory.
const fs = require('node:fs'), path = require('node:path');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');

async function main() {
  const [file, out, spec] = process.argv.slice(2);
  if (!file || !out) throw Error('Usage: node playtest.cjs GAME.html_OR_DIST OUTPUT_DIR [route.json]');
  let pw;
  try {
    pw = require(require.resolve('playwright', {paths: [process.cwd(), __dirname]}));
  } catch { throw Error('Playwright not found. Set NODE_PATH to a node_modules directory containing playwright.'); }
  const cfg = spec ? JSON.parse(fs.readFileSync(spec, 'utf8')) : {};
  const root=fs.realpathSync(file), build=fs.statSync(root).isDirectory();
  const url=build ? new URL('http://pixel-game.test/index.html') : pathToFileURL(root);
  const selector=cfg.canvas||'canvas';
  const type={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.svg':'image/svg+xml'};
  url.searchParams.set('seed', cfg.seed ?? 1);
  if (cfg.fixed) url.searchParams.set('test','1');
  fs.mkdirSync(out, {recursive:true});
  const dir = fs.mkdtempSync(path.join(out,'run-'));
  console.log(dir);
  const report = {file, cfg, errors:[], blocked:[], snapshots:[]};
  let browser;
  try {
    browser = await pw.chromium.launch({headless:true});
    const page = await browser.newPage({viewport:cfg.viewport || {width:1280,height:720}, serviceWorkers:'block', offline:true});
    page.on('pageerror', e=>report.errors.push(e.message));
    page.on('console', m=>{if(m.type()==='error')report.errors.push(m.text())});
    await page.route('**/*', route=>{
      const u=new URL(route.request().url());
      if ((!build && u.protocol==='file:' && u.pathname===url.pathname) || ['data:','blob:'].includes(u.protocol)) return route.continue();
      if(build && u.origin===url.origin){
        let local;
        try{local=fs.realpathSync(path.join(root,decodeURIComponent(u.pathname)))}catch{}
        if(local && local.startsWith(root+path.sep) && fs.statSync(local).isFile()){
          return route.fulfill({path:local,contentType:type[path.extname(local)]});
        }
        report.errors.push('Missing local asset: '+u.pathname);
        return route.fulfill({status:404,body:'Missing file'});
      }
      report.blocked.push(u.protocol+'//'+u.host+u.pathname);
      return route.abort();
    });
    await page.goto(url.href);
    const ready=async()=>{
      await page.waitForSelector(selector,{timeout:cfg.timeoutMs||10000});
      if(cfg.waitReady)await page.waitForFunction(()=>window.__game?.ready===true,null,{timeout:cfg.timeoutMs||10000});
      await page.evaluate(()=>document.fonts.ready);
    };
    await ready();
    const steps=[{},...(cfg.steps||[])];
    for (const [i,step] of steps.entries()) {
      if(step.reload){await page.reload();await ready()}
      if(step.click) await page.locator(step.click).click({timeout:cfg.timeoutMs||10000});
      if(step.press) await page.keyboard.press(step.press);
      if(step.drag) {
        const box=await page.locator(selector).first().boundingBox();
        for (const [j,[x,y]] of step.drag.entries()) {
          assert(x>=0&&x<=1&&y>=0&&y<=1,'drag coordinates must be fractions');
          await page.mouse.move(box.x+x*box.width,box.y+y*box.height,{steps:j?12:1});
          if(!j)await page.mouse.down();
        }
        await page.mouse.up();
      }
      if(step.waitMs)await page.waitForTimeout(step.waitMs);
      const snap=await page.evaluate(async ({keys,frames,selector})=>{
        const g=window.__game,c=document.querySelector(selector),a=window.__audio;
        if(keys!==undefined)await g.input(keys);
        if(frames!==undefined)await g.step(frames);
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())));
        const p=g?.player;
        return {canvas:[c.width,c.height],display:[c.clientWidth,c.clientHeight],
          hooks:!!g,ready:g?.ready,mode:g?.mode,frame:g?.frame,segment:g?.segment,x:p?.x,y:p?.y,hp:p?.hp??g?.hp,
          won:g?.won,gameOver:g?.gameOver,map:g?.map,task:g?.task,checkpoint:g?.checkpoint,
          items:g?.collectibles,audio:a?.ctx?.state,validationCount:g?.validation?.length};
      },{...step,selector});
      report.snapshots.push(snap);
      if(step.shot!==false)await page.screenshot({path:path.join(dir,String(i).padStart(3,'0')+'.png')});
      for(const [k,v] of Object.entries(step.expect||{}))assert.deepStrictEqual(snap[k],v,'Step '+i+' failed on '+k);
    }
    assert.equal(report.errors.length+report.blocked.length,0,'Runtime error or external request. See report.json');
    report.passed=true;
  } catch(e){report.passed=false; report.failure=e.message; throw e}
  finally {fs.writeFileSync(path.join(dir,'report.json'),JSON.stringify(report,null,2));await browser?.close()}
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
