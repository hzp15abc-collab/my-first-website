/*
 * W13 child-friendly curriculum. Only the explicitly selected original
 * catalog IDs can enter the game. Keep W12's full image and speech library
 * intact for exact existing asset/text/audio correspondence.
 *
 * Level 1: familiar one-syllable words (47 words).
 * Level 2: additional one-syllable words, some harder consonant patterns.
 * Level 3: familiar, short single words commonly taught as two syllables
 *          (including Apple). Not long phrases or specialist vocabulary.
 */
const level=(key,label,description,ids)=>Object.freeze({
  key,label,description,ids:Object.freeze(ids.trim().split(/\s+/)),count:ids.trim().split(/\s+/).length
});

export const LEVELS=Object.freeze([
  level('easy','第1级 · 最简单','熟悉的一音节单词，先认识身边的东西。',`
    dog cat bird fish cow pig duck sheep
    hand foot head eye ear nose mouth
    hat shirt pants shoes socks
    milk egg rice bread cake
    grape pear peach
    chair bed door cup bowl
    sun moon star tree rain
    house school park
    ball book doll
    car bus train
  `),
  level('basic','第2级 · 多认识一点','更多一音节生活词，逐步练习较难的字音。',`
    bear horse goose goat ant
    arm leg teeth hair knee
    coat shorts gloves boots scarf
    cheese soup beef pork shrimp crab corn juice
    lamp spoon fork plate clock key wok fan soap mop
    leaf grass cloud snow sea rock
    shop zoo beach
    blocks kite drum
    truck boat ship tram
  `),
  level('next','第3级 · 常见短单词','熟悉的短单词，逐步尝试两音节词，不学长词和短语。',`
    rabbit lion tiger monkey panda chicken turtle
    finger
    jacket sweater slippers
    noodles cookie pizza water carrot candy jelly
    orange apple kiwi lemon mango cherry
    table sofa window bottle mirror pillow blanket towel
    flower river
    puzzle pencil crayon robot
    taxi ferry
  `)
]);

export const DEFAULT_LEVEL='easy';
export const ACTIVE_WORD_COUNT=LEVELS.reduce((total,item)=>total+item.count,0);
const byKey=new Map(LEVELS.map(item=>[item.key,item]));
export function levelFor(key){return byKey.get(key)??byKey.get(DEFAULT_LEVEL)}

const confusingIDs=w=>Array.isArray(w?.confusable)?w.confusable:String(w?.confusable??'').split(/[,;，；]/).map(v=>v.trim()).filter(Boolean);
const confused=(a,b)=>a.id===b.id||confusingIDs(a).includes(b.id)||confusingIDs(b).includes(a.id);

// Match the engine's real confusable exclusions; a theme is offered in
// listen/find only when every possible target has enough valid alternatives.
export function hasPlayableFindDeck(words,choices=2){
  const n=Math.min(3,Math.max(2,Math.round(Number(choices)||2)));
  if(!Array.isArray(words)||words.length<n)return false;
  return words.every(target=>{
    const others=words.filter(w=>!confused(target,w));
    if(n===2)return others.length>=1;
    return others.some(a=>others.some(b=>!confused(a,b)));
  });
}

// Input is the original normalized catalog, never a generated alias or a
// rewritten English string. Reuse the exact approved image and speech ID.
export function wordsForLevel(words,key=DEFAULT_LEVEL,category='all'){
  const wanted=new Set(levelFor(key).ids);
  return words.filter(w=>wanted.has(w.id)&&(category==='all'||w.category===category));
}

export function categoriesForLevel(words,key=DEFAULT_LEVEL,{mode='explore',choices=2}={}){
  const deck=wordsForLevel(words,key);
  const themes=new Map();
  for(const word of deck){
    if(!themes.has(word.category))themes.set(word.category,[]);
    themes.get(word.category).push(word);
  }
  return new Map([...themes].filter(([,items])=>mode!=='find'||hasPlayableFindDeck(items,choices)).map(([name,items])=>[name,items.length]));
}

// Validate at startup and in release tests so a catalog update cannot
// silently introduce absent IDs, duplicate labels or multiword entries.
export function validateLevels(words,manifest){
  const catalog=new Map(words.map(w=>[w.id,w])),ids=new Set(),labels=new Set();
  for(const entry of LEVELS){
    for(const id of entry.ids){
      const word=catalog.get(id);
      if(!word||ids.has(id))throw new Error('分级词库缺失或重复：'+id);
      const en=String(word.en??word.english??'').trim();
      if(!/^[A-Za-z]+$/.test(en)||labels.has(en.toLowerCase()))throw new Error('分级词条不是唯一单个英文词：'+id);
      if(manifest&&manifest.words?.[id]?.en!==en)throw new Error('分级发音不匹配：'+id);
      ids.add(id);labels.add(en.toLowerCase());
    }
    if(!hasPlayableFindDeck(wordsForLevel(words,entry.key)))throw new Error('分级听音词库不足：'+entry.key);
  }
  return {counts:Object.fromEntries(LEVELS.map(l=>[l.key,l.count])),total:ids.size};
}
