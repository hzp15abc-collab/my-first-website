import {build} from 'esbuild';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
const read=f=>fs.readFileSync(f,'utf8');
const root='node_modules/@fontsource/';
const brush=root+'ma-shan-zheng/files/ma-shan-zheng-chinese-simplified-400-normal.woff2';
const en=root+'barlow-condensed/files/barlow-condensed-latin-800-normal.woff2';
const cn='鸡头霸王南沙两罐灵魂霸炒螺明坤篮球之神暴龙哥猫开始对战第回合终胜负再来一局拳腿防蓄闪必杀超准备出击完场挑战成功惜败劲酒爆发万归天降瓜子雨干杯螺大唱领域驴王临九命舞广州市夜广州老友版';
execFileSync('pyftsubset',[brush,'--text='+cn,'--flavor=woff2','--output-file=/tmp/ink.woff2']);
const base=f=>fs.readFileSync(f).toString('base64');
const style=read('src/style.css').replace('BRUSH',base('/tmp/ink.woff2')).replace('BARLOW',base(en));
const bundled=await build({entryPoints:['src/main.js'],bundle:true,format:'iife',target:'es2020',minify:true,legalComments:'inline',write:false,define:{'process.env.NODE_ENV':'"production"'}});
const js=bundled.outputFiles[0].text;
const notice=read('THIRD-PARTY.txt').replace(/--/g,'—');
const document=read('src/shell.html').replace('</body>',()=>('<!-- '+notice+' -->'+'</body>')).replace('/*STYLE*/',()=>style).replace('/*GAME*/',()=>js.replace(/<\/script/gi,'<\\/script'));
fs.mkdirSync('dist',{recursive:true});fs.writeFileSync('dist/index.html',document);
const old=process.env.ORIGINAL||(fs.existsSync('../kof95-guangzhou/index.html')?'../kof95-guangzhou/index.html':'/tmp/oldfull.html');
if(fs.existsSync(old)){
const payload=read(old).match(/window\.KofAssets = (\{[^;]*?[\s\S]*?\n\});/)[1];
if(Object.keys(JSON.parse(payload)).length!==51)throw Error('asset count');
fs.writeFileSync('dist/standalone.html',document.replace('<script>',()=>'<script>window.KofAssets='+payload+';'));
}
if(process.env.PUBLISH==='1')fs.writeFileSync('index.html',document);
console.log('Build',document.length)
