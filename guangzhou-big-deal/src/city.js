import {bigCity} from './data.js'
import {createGrandCity} from './city3.js'
// The playing surface, characters and camera are supplied by the board renderer.
import * as T from 'three';
import {Batch,Frame} from './cityGeometry.js';
import {createMap} from './cityMap.js';
import {createPainter} from './citySigns.js';
import {buildShops,furniture,streetLife} from './cityStreet.js';
import {landmarks} from './cityLandmarks.js';
import {movement} from './cityMotion.js';

export function createCity() {
  if(bigCity)return createGrandCity()
  let seed=510101;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const root=new T.Group();
  root.name='花城街市';
  const fixed=new Batch(null,131072), f=new Frame(fixed);
  const shade=createMap(root,f,random);
  const paint=createPainter(random);
  paint.roofs=[];
  const street=furniture(f,shade,random);
  buildShops(f,paint,shade,street);
  landmarks(f,paint,shade);
  streetLife(f,paint,shade,street,random);
  const block=fixed.mount(root,'花城 · 街坊与楼宇',{cast:true});
  paint.mount(root);
  for(const roof of paint.roofs)for(const part of roof.parts) {
    const mesh=part.batch===fixed?block:root.children.find(m=>m.material?.map===part.batch.texture);
    part.vertices=mesh.geometry.attributes.position;
    delete part.batch;
  }
  const update=movement(root,random);
  return {root,update,roofs:paint.roofs};
}
