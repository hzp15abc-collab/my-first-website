import { build } from 'esbuild'
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import os from 'node:os'
import path from 'node:path'
const require = createRequire(import.meta.url)
const read = f => fs.readFileSync(f,'utf8')
const file = (dir, name) => path.join(path.dirname(require.resolve('@fontsource/'+dir+'/package.json')),'files',name+'.woff2')
const ink = file('ma-shan-zheng','ma-shan-zheng-chinese-simplified-400-normal')
const barlow = file('barlow-condensed','barlow-condensed-latin-800-normal')
const tmp = fs.mkdtempSync(path.join(os.tmpdir(),'gz-deal-'))
try {
  const words='发围喇！广州大生意七星瓢虫南沙仔两罐灵魂鸡霸市桥番禺天河海珠老友开局即刻开档生财拣个老板财神到晒冷靓铺埋单赢家大赚一笔小试牛刀继续上一出手买入出价投得恭喜新再来一铺今日有钱赚牌精叻档口收租商界风云运气旺财街坊局大亨过江龙顶呱呱乐事掷骰子开档签契沿街出发遥控老友出招步行单车专车' 
  execFileSync('pyftsubset',[ink,'--text='+words,'--flavor=woff2','--output-file='+tmp+'/ink.woff2'])
  const b64 = f=>fs.readFileSync(f).toString('base64')
  const css = ['style','tabletop','dice','grand','cashShow'].map(s=>read('src/'+s+'.css')).join('\n').replace('INKFONT',b64(tmp+'/ink.woff2')).replace('SPORTFONT',b64(barlow))
  const {outputFiles}=await build({entryPoints:['src/main.js'],define:{DEAL_TEST:process.env.DEAL_TEST?'true':'false'},bundle:true,format:'iife',target:'es2020',minify:true,legalComments:'inline',write:false})
  const dest=process.env.DEAL_TEST||'index.html'
  const js=outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
  fs.writeFileSync(dest,read('src/shell.html').replace('/*STYLE*/',()=>css).replace('/*GAME*/',()=>js))
  console.log('Built', dest, fs.statSync(dest).size)
} finally { fs.rmSync(tmp,{recursive:true}) }
