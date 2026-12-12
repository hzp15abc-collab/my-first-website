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
const tmp = fs.mkdtempSync(path.join(os.tmpdir(),'gz-five-'))
try {
  const words='开波喇！老广篮球够脚队七星瓢虫南沙仔两罐灵魂鸡霸马库斯凯文贾尔以赛亚安东尼赢咗出局胜利惜败再来一场絶杀挑战训练精彩回放完美命中好嘢今晚上分冠军三连捷散技更衣室球员档案单挑街头全对决手感火热常规即刻开打换人广州西关市桥榕树下珠江夜宝业路体育馆上半时全场结束加油拎到啦分投篮比赛最后英雄绝杀时刻漂亮入樽风车战绩出发再嚟铺'
  execFileSync('pyftsubset',[ink,'--text='+words,'--flavor=woff2','--output-file='+tmp+'/ink.woff2'])
  const b64 = f=>fs.readFileSync(f).toString('base64')
  const css = read('src/style.css').replace('INKFONT',b64(tmp+'/ink.woff2')).replace('SPORTFONT',b64(barlow))
  const {outputFiles}=await build({entryPoints:['src/main.js'],define:{HOOPS_TEST:process.env.HOOPS_TEST?'true':'false'},bundle:true,format:'iife',target:'es2020',minify:true,legalComments:'inline',write:false})
  const dest=process.env.HOOPS_TEST||'index.html'
  const js=outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
  fs.writeFileSync(dest,read('src/shell.html').replace('/*STYLE*/',()=>css).replace('/*GAME*/',()=>js))
  console.log('Built', dest, fs.statSync(dest).size)
} finally { fs.rmSync(tmp,{recursive:true}) }
