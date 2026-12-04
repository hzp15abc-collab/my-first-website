// Only actual manifest artwork is drawn. Missing/failed images never render a placeholder.
const cache=new Map();
export function putImage(word,image){if(word?.id&&image?.naturalWidth>0)cache.set(word.id,image)}
export function getImage(word){return cache.get(word?.id)??null}
export function loadImage(word,ImageCtor=globalThis.Image){
  if(cache.has(word.id))return Promise.resolve(cache.get(word.id));
  return new Promise((resolve,reject)=>{
    const image=new ImageCtor();
    image.onload=()=>{if(!image.naturalWidth){reject(new Error('空图片 '+word.id));return;}putImage(word,image);resolve(image)};
    image.onerror=()=>reject(new Error('无法加载真实图片 '+word.id));image.src=word.image;
  });
}
export function drawObject(ctx,word,x,y,r){
  const image=getImage(word);
  if(!image)return;
  const scale=Math.min(r*2/image.naturalWidth,r*2/image.naturalHeight);
  const w=image.naturalWidth*scale,h=image.naturalHeight*scale;
  ctx.drawImage(image,x-w/2,y-h/2,w,h);
}
