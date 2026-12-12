// A compact, imaginary palace. Dimensions are game units. North = -Z.
export const spawns=[
  {x:0, z:53, name:'太和殿'},
  {x:58,z:37, name:'文华殿'},
  {x:-57,z:-40,name:'西六宫'},
  {x:0,z:-74,name:'御花园'}
];
export function district(x,z){
  if(z>87)return '午门';
  if(z>71)return '金水桥';
  if(z>61)return '太和门';
  if(z< -67)return '御花园';
  if(z< -7){
    if(x< -34)return '西六宫';
    if(x>34)return '东六宫';
    return z< -37?'坤宁宫':'乾清宫'
  }
  return x< -34?'武英殿':x>34?'文华殿':'太和殿'
}
export const blocks=[];
function put(kind,x,z,w,d,h,name=''){blocks.push({kind,x,z,w,d,h,name})}
function court(x,z,w,d,h,name){put('hall',x,z,w,d,h,name)}
function wall(x,z,w,d){put('wall',x,z,w,d,3.4)}
function mark(kind,x,z,w=1.6,d=w,h=1.36){put(kind,x,z,w,d,h)}
court(0,14,35,15,16,'太和殿');
court(0,-23,27,12,12,'乾清宮');
court(0,-53,22,10,10,'坤寧宮');
court(0,-94,12,9,10,'欽安殿');
for(const side of [-1,1]){
  const s=side;
  court(s*58,15,25,11,10.5,s<0?'武英殿':'文華殿');
  court(s*60,52,24,9,8,s<0?'南薰殿':'傳心殿');
  court(s*58,-55,22,9,8.3,s<0?'翊坤宮':'景仁宮');
  court(s*58,-23,23,10,9,s<0?'養心殿':'延禧宮');
  court(s*31,-88,17,9,8.3,s<0?'千秋亭':'萬春亭');
  court(s*73,-87,14,12,9,'');
  for(const [z,d] of [[-54,25],[-17,24],[14,21],[52,20]])wall(s*34,z,1.2,d);
  for(const z of [-67,-5,63]){
    wall(s*21,z,31,1.3);
    wall(s*47,z,21,1.3);
    wall(s*77,z,15,1.3);
  }
  wall(s*78,-42,1.3,22);
  wall(s*80,9,1.3,17);
  // The canal is below the bridge deck. Its balustrades can be vaulted.
  for(const [x,w] of [[11,12],[34,16],[59,16],[79,8]]){
    mark('canal',s*x,80,w,4.1,1.07)
  }
  mark('lion',s*8,27,1.85,2.4,2.38);
  mark('rail',s*17,27,9,1.1,1.14);
  mark('pot',s*18,40);
  mark('pot',s*7,59);
  mark('pine',s*28,49,2.8,2.8,4.5);
  mark('pine',s*26,15,2.4,2.4,4.5);
  mark('box',s*21,54,3.2,1.8,1.48);
  mark('pot',s*20,-20);
  mark('pine',s*25,-51,2.7,2.7,4.5);
  mark('lamp',s*7,-13,1.5,1.5,2.82);
  mark('rail',s*11,-34,8,1.1,1.14);
  mark('pine',s*12,-80,2.5,2.5,4.5);
  mark('rock',s*47,-81,4,3,3);
  mark('pine',s*52,-96,3,3,4.5);
  mark('box',s*62,-10,4,1.7,1.38);
  mark('pot',s*51,-37);
  mark('pine',s*67,-37,2.8,2.8,4.5);
  mark('pine',s*48,31,2.5,2.5,4.5);
  mark('box',s*65,29,4,1.8,1.52);
  mark('pot',s*74,45);
  mark('lamp',s*44,46,1.5,1.5,2.82);
  mark('lamp',s*17,91,1.5,1.5,2.82);
  mark('pine',s*53,92,3,3,4.5);
  mark('box',s*71,97,5,2,1.47)
}

