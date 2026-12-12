// Fictional condensed twin shorelines. The drawings and the physical world
// share these footprints. North (Kowloon) is -Z, east is +X. Units in metres.
export const blocks = [];
function place(kind,x,z,w,d,h){blocks.push({x,z,w,d,h,kind})}
place('clock', -54,-22,4.6,4.6,14);
place('wheel',21,23,12,4.2,2.15);
for(const s of [-1,1]){
  const put=(k,x,z,w,d,h)=>place(k,x,s*z,w,d,h);
  // Waterfront gardens and market stalls. Keep the central overlook open.
  for(const x of s<0?[-88,-65,-31,-16,15,47,81]:[-88,-55,-24,7,56,84]){
    put('planter',x,22,5.8,1.9,1.01)
  }
  for(const x of s<0?[-75,25,64]:[-72,-13,70])put('booth',x,23,5,3.2,3.3);
  // Queensway and the Kowloon esplanade
  for(const x of s<0?[-76,13,71]:[-46,32])put(s<0?'bus':'tram',x,31.8,s<0?10.7:10,2.7,s<0?4.16:4.6);
  for(const x of s<0?[-38,-9,43]:[-83,-26,9,62])put('taxi',x,31,4.75,2,1.58);
  // Street blocks. The staggered openings are wide enough for chase turns.
  for(const [x,w,h] of s<0?
      [[-83,14,8],[-62,13,11],[-39,15,6],[-16,12,9],[5,15,6],[32,15,11],[58,16,7],[82,15,10]]:
      [[-84,12,7],[-60,14,5],[-35,17,9],[-12,11,5],[14,10,4.6],[40,17,7],[63,11,11],[84,13,8]]){
    put('shop',x,43.8,w,10,h);
  }
  for(const [x,w,h] of s<0?
      [[-81,14,18],[-58,15,10],[-32,16,14],[-8,13,10],[16,18,14],[40,12,16],[59,11,19],[82,14,13]]:
      [[-83,13,13],[-63,11,19],[-41,15,12],[-20,10,6],[10,12,5],[32,12,7],[56,17,12],[82,16,16]]){
    put('tower',x,64.8,w,11,h)
  }
  for(const x of s<0?[-83,-40,4,45,83]:[-71,-28,20,69])put('van',x,54,6.7,2.39,2.83);
  for(const x of s<0?[-63,-24,25,64]:[-88,-52,-7,44,88])put('barrier',x,54,5,1.76,1.19);
  for(const x of s<0?[-45,-19.28]:[-9,21])put('crate',x,65,1.4,3.6,1.26);
}
