// node tests/city.mjs [chromium|webkit]
// The route is fulfilled in memory. No port or external server is opened.
import {build} from 'esbuild';
import {chromium,webkit} from 'playwright';
import chrome from '@sparticuz/chromium';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const body=(await build({bundle:true,format:'iife',write:false,stdin:{
  resolveDir:fileURLToPath(new URL('../src/',import.meta.url)),
  contents:`
import * as T from 'three';
import {createCity} from './city.js';
const r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});
r.setSize(600,510);document.body.append(r.domElement);
const scene=new T.Scene(),hemi=new T.HemisphereLight('#fffbef','#dbb9ac',1.54);
const sun=new T.DirectionalLight('#fff3db',2.15);sun.position.set(-10,17,7);
const rim=new T.DirectionalLight('#b9efff',.75);rim.position.set(5,8,-12);
scene.add(hemi,sun,rim);
const t0=performance.now(),city=createCity();
const buildMs=Math.round(performance.now()-t0);
scene.add(city.root);
const cam=new T.OrthographicCamera(-20,20,17,-17,.05,120);
cam.position.set(-6,31,26);cam.lookAt(0,1,0);
const gl=r.getContext(),boat=city.root.getObjectByName('珠江游船');
let bad=0,anisotropy=1;
city.root.traverse(m=>{
  if(!m.geometry)return;
  for(const key of ['position','normal','uv']){
    const a=m.geometry.attributes[key];
    if(a&&!a.array.every(Number.isFinite))bad++;
  }
  if(m.material.map)anisotropy=Math.max(anisotropy,m.material.map.anisotropy);
});
city.update(0);const start=boat.position.clone();r.render(scene,cam);
const {calls,triangles}=r.info.render;
const a=r.domElement.toDataURL();
city.update(7.5);r.render(scene,cam);
const b=r.domElement.toDataURL();
const displacement=boat.position.distanceTo(start);
for(let i=0;i<320;i++){
   city.update(i*.125);
   if(Math.abs(boat.position.z)>1.1||Math.abs(boat.position.x)>5.6)bad++;
   if(!city.root.children.every(m=>Number.isFinite(m.position.lengthSq())))bad++;
}
city.update(0);r.render(scene,cam);
window.result={calls,triangles,buildMs,bad,anisotropy,displacement,changed:a!==b,repeats:a===r.domElement.toDataURL(),glError:gl.getError()};
`}})).outputFiles[0].text;
const engines=process.argv[2]?[process.argv[2]]:['webkit','chromium'];
for(const engine of engines) {
  const localWebkit=process.env.WEBKIT_EXECUTABLE_PATH||'/tmp/pw-browsers/webkit-2405/pw_run.sh';
  const browser=engine==='webkit'?
    await webkit.launch(existsSync(localWebkit)?{executablePath:localWebkit}:{}):
    await chromium.launch(existsSync(chromium.executablePath())?{}:{executablePath:await chrome.executablePath(),args:chrome.args});
  try{
    const page=await browser.newPage();
    const issues=[];
    page.on('pageerror',err=>issues.push(err.message));
    page.on('console',m=>{if(m.type()==='error')issues.push(m.text());});
    await page.route('https://city.test/**',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:'<!doctype html><body><script>'+body+'</script></body>'}));
    await page.goto('https://city.test/');
    const result=await page.evaluate(()=>window.result);
    console.log(engine,result);
    assert.deepEqual(issues,[]);
    assert.ok(result.calls>0&&result.calls<60);
    assert.ok(result.triangles>0&&result.triangles<180000);
    assert.equal(result.bad,0);
    assert.equal(result.anisotropy,1);
    assert.ok(result.displacement>1&&result.changed&&result.repeats);
    assert.equal(result.glError,0);
  }finally{await browser.close();}
}
