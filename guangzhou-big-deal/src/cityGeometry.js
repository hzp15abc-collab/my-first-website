// A single indexed mesh per surface. Frames use +Z for the shop front.
import * as T from 'three';

export const TAU = 2 * Math.PI;
const white = '#ffffff', colors = new Map();
function linear(hex) {
  if (!colors.has(hex)) colors.set(hex, new T.Color(hex));
  return colors.get(hex);
}
const ico = new T.IcosahedronGeometry(1,0).getAttribute('position');
const corners = [[0,0],[1,0],[1,1],[0,1]];

export function surface(w,h=w) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const texture = new T.CanvasTexture(cv);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 1;
  return {ctx:cv.getContext('2d'),texture};
}

export class Batch {
  constructor(texture,capacity=2048) {
    this.texture=texture;
    this.p=new Float32Array(capacity*3);
    this.c=new Uint8Array(capacity*3);
    this.n=new Int8Array(capacity*3);
    this.uv=texture?new Float32Array(capacity*2):null;
    this.idx=new Uint32Array(capacity*2);
    this.size=0; this.count=0;
  }
  face(points,hex,uv=corners,foot=1,top=1) {
    const v=this.size,k=this.count, count=points.length;
    if ((v+count)*3>this.p.length) {
      for(const key of ['p','c','n','uv','idx']) {
        const old=this[key];
        if (!old) continue;
        this[key]=new old.constructor(old.length*2);
        this[key].set(old);
      }
    }
    const a=points[0], b=points[1], d=points[2];
    const x=b[0]-a[0], y=b[1]-a[1], z=b[2]-a[2], i=d[0]-a[0], j=d[1]-a[1], l=d[2]-a[2];
    const nx=y*l-z*j, ny=z*i-x*l, nz=x*j-y*i, inv=127/(Math.hypot(nx,ny,nz)||1);
    const rgb=linear(hex);
    for(let h=0;h<count;h++){
      const o=(v+h)*3, light=255*(h<2 ? foot : top);
      this.p[o]=points[h][0];this.p[o+1]=points[h][1];this.p[o+2]=points[h][2];
      this.c[o]=Math.round(light*rgb.r);this.c[o+1]=Math.round(light*rgb.g);this.c[o+2]=Math.round(light*rgb.b);
      this.n[o]=Math.round(nx*inv); this.n[o+1]=Math.round(ny*inv); this.n[o+2]=Math.round(nz*inv);
      if(this.uv) {this.uv[(v+h)*2]=uv[h][0]; this.uv[(v+h)*2+1]=uv[h][1];}
    }
    this.idx[k]=v;this.idx[k+1]=v+1;this.idx[k+2]=v+2;
    if(count===4){this.idx[k+3]=v;this.idx[k+4]=v+2;this.idx[k+5]=v+3;}
    this.size+=count;
    this.count+=count===4?6:3;
  }
  mount(parent,name,options={}) {
    if(!this.size) return;
    const geo=new T.BufferGeometry();
    const attr=(name,data,n,norm)=>geo.setAttribute(name,new T.BufferAttribute(data.slice(0,this.size*n),n,norm));
    attr('position',this.p,3,false); attr('color',this.c,3,true); attr('normal',this.n,3,true);
    if(this.uv) attr('uv',this.uv,2,false);
    const idx=this.size>65535 ? this.idx.slice(0,this.count) : new Uint16Array(this.idx.subarray(0,this.count));
    geo.setIndex(new T.BufferAttribute(idx,1));
    const Type=options.unlit ? T.MeshBasicMaterial : T.MeshLambertMaterial;
    const mat=new Type({vertexColors:true,map:this.texture||null,side:options.double?T.DoubleSide:T.FrontSide});
    const mesh=new T.Mesh(geo,mat);
    mesh.name=name; mesh.castShadow=!!options.cast;mesh.receiveShadow=!options.unlit;
    parent.add(mesh);
    return mesh;
  }
}

export class Frame {
  constructor(batch,x=0,y=0,z=0,yaw=0) {
    this.b=batch;this.x=x;this.y=y;this.z=z;this.yaw=yaw;
    this.cos=Math.cos(yaw); this.sin=Math.sin(yaw);
  }
  at(x=0,y=0,z=0) {
    return [this.x+this.cos*x+this.sin*z,this.y+y,this.z+this.cos*z-this.sin*x];
  }
  child(x,y,z,yaw=0) {return new Frame(this.b,...this.at(x,y,z),this.yaw+yaw);}
  panel(batch,x,y,z,w,h,uv=corners,hex=white,tilt=0) {
    const depth=Math.sin(tilt)*h/2;h=Math.cos(tilt)*h/2;w/=2;
    batch.face([this.at(x-w,y-h,z+depth),this.at(x+w,y-h,z+depth),this.at(x+w,y+h,z-depth),this.at(x-w,y+h,z-depth)],hex,uv);
  }
  box(x,y,z,w,h,d,hex,foot=.84,topColor=hex) {
    const x0=x-w/2,x1=x+w/2,y0=y-h/2,y1=y+h/2,z0=z-d/2,z1=z+d/2;
    const a=this.at(x0,y0,z1),b=this.at(x1,y0,z1),c=this.at(x1,y0,z0),e=this.at(x0,y0,z0);
    const A=this.at(x0,y1,z1),B=this.at(x1,y1,z1),C=this.at(x1,y1,z0),E=this.at(x0,y1,z0);
    this.b.face([a,b,B,A],hex,null,foot);this.b.face([b,c,C,B],hex,null,foot);
    this.b.face([c,e,E,C],hex,null,foot);this.b.face([e,a,A,E],hex,null,foot);
    this.b.face([A,B,C,E],topColor);
    // Ground-level and upward-facing scenes never expose the underside of the plinth.
    if(y0+this.y>.075) this.b.face([e,c,b,a],hex);
  }
  loft(lower,upper,hex,cap=true,foot=.85) {
    const n=lower.length;
    for(let i=0;i<n;i++) {
      const j=(i+1)%n;
      this.b.face([lower[i],lower[j],upper[j],upper[i]],hex,null,foot);
      if(cap&&i>0&&i<n-1)this.b.face([upper[0],upper[i],upper[j]],hex);
    }
  }
  ring(x,y,z,r,depth=r,n=12,turn=0) {
    return Array.from({length:n},(_,i)=>this.at(x+r*Math.sin(turn+i*TAU/n),y,z+depth*Math.cos(turn+i*TAU/n)));
  }
  drum(x,y,z,rx,h,rz,hex,n=10,taper=1) {
    this.loft(this.ring(x,y-h/2,z,rx,rz,n),this.ring(x,y+h/2,z,rx*taper,rz*taper,n),hex);
  }
  blob(x,y,z,rx,ry,rz,hex) {
    for(let i=0;i<ico.count;i+=3){
      const v=j=>this.at(x+rx*ico.getX(j),y+ry*ico.getY(j),z+rz*ico.getZ(j));
      this.b.face([v(i),v(i+1),v(i+2)],hex);
    }
  }
  rod(start,end,r,hex,n=4) {
    const a=new T.Vector3(...this.at(...start)), b=new T.Vector3(...this.at(...end));
    const axis=b.clone().sub(a).normalize(), side=new T.Vector3(0,1,0);
    if(Math.abs(axis.y)>.95)side.set(1,0,0);
    side.cross(axis).setLength(r);
    const up=axis.clone().cross(side);
    const low=[],high=[];
    for(let i=0;i<n;i++){
      const u=TAU*i/n,v=side.clone().multiplyScalar(Math.cos(u)).addScaledVector(up,Math.sin(u));
      low.push([a.x+v.x,a.y+v.y,a.z+v.z]);high.push([b.x+v.x,b.y+v.y,b.z+v.z]);
    }
    this.loft(low,high,hex,false);
  }
}
