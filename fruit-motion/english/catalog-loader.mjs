export const REQUIRED_COUNT=250;
export function normalizeCatalog(doc){
  const raw=Array.isArray(doc)?doc:doc?.words;
  if(!Array.isArray(raw))throw new Error('词库文件格式不完整');
  const active=raw.filter(w=>w?.active!==false);
  if(active.length!==REQUIRED_COUNT)throw new Error('实际活跃词数 '+active.length+'，须为 '+REQUIRED_COUNT+'；试验资料未齐');
  const ids=new Set();
  const words=active.map(w=>{
    const id=String(w.id??''),en=String(w.english??w.en??'').trim(),zh=String(w.cn??w.zh??'').trim(),category=String(w.category??'').trim(),image=String(w.image??'');
    if(!id||ids.has(id)||!en||!zh||!category||!/^assets\/[a-zA-Z0-9_./-]+\.(?:png|webp|svg|jpg|jpeg)$/i.test(image)||image.includes('..'))throw new Error('词库条目不合格或重复：'+id);
    ids.add(id);
    const approved={apple:'e6f53a81b1b1397c8f1cf20f4591d0a2bfb9d179b7646638e23860ba6b9f58f3',watermelon:'346785a17033011fab64d83cf343ffcffc5b63dc2071a35da732c346fd8c3083'};
    const fruit=w.fruit===true&&id in approved&&en.toLowerCase()===id&&image==='assets/cards/'+id+'.png'&&w.sha256===approved[id];
    return Object.freeze({...w,id,en,zh,category,image,fruit});
  });
  return {catalogVersion:doc?.catalogVersion??'W10',words:Object.freeze(words)};
}
export function inCategory(words,category){return words.filter(w=>category==='all'||w.category===category)}
export function groupCategories(words){return new Map([...new Set(words.map(w=>w.category))].map(c=>[c,inCategory(words,c).length]))}
export async function fetchCatalog(fetchFn=fetch){
  const res=await fetchFn('./data/catalog.json',{cache:'no-store',credentials:'same-origin'});
  if(!res.ok)throw new Error('词库尚未就绪（HTTP '+res.status+'）');
  return normalizeCatalog(await res.json());
}
