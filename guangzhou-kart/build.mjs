import {build} from 'esbuild';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import os from 'node:os';
import path from 'node:path';
const require=createRequire(import.meta.url);
const read=f=>fs.readFileSync(f,'utf8');
const font=(dir,file)=>path.join(path.dirname(require.resolve('@fontsource/'+dir+'/package.json')),'files',file+'.woff2');
const ink=font('ma-shan-zheng','ma-shan-zheng-chinese-simplified-400-normal');
const barlow=font('barlow-condensed','barlow-condensed-latin-800-normal');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'kart-build-'));
try {
  execFileSync('pyftsubset',[ink,'--text=老广飞车就到喇到啦！市桥西关海珠趁墟抢位饮啖茶先宵夜未散揀开波南沙仔两罐鸡霸灵魂冲刺漂移赢咗食饭埋单快再嚟一局冠军四五北京路江南西宝业千年追逐夜宵飞驰个友包尾好嘢新纪录完赛到埗靓仔继续比赛车房输第一二三名街坊杯加油最速计时等阵开始奖你要稳出发点心入弯啦边回家乜人点解收工今晚食够钟仲唔走边个买好味道！','--flavor=woff2','--output-file='+tmp+'/hk.woff2']);
  const base=f=>fs.readFileSync(f).toString('base64');
  const style=read('src/style.css').replace('INKFONT',base(tmp+'/hk.woff2')).replace('RACEFONT',base(barlow));
  const {outputFiles}=await build({entryPoints:['src/main.js'],define:{KART_TEST:process.env.KART_TEST?'true':'false'},bundle:true,format:'iife',target:'es2020',minify:true,legalComments:'inline',write:false});
  const code=outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
  fs.writeFileSync(process.env.KART_TEST||'index.html',read('src/shell.html').replace('/*STYLE*/',()=>style).replace('/*GAME*/',()=>code));
  console.log('Ready',fs.statSync(process.env.KART_TEST||'index.html').size);
}finally{fs.rmSync(tmp,{recursive:true})}
