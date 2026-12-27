function Ye(l){let P=Math.PI,fe=2*P,B=new l.Vector3(0,1,0),$=new l.Vector3(0,0,1),T=new l.Vector3(1,0,0),i=(t=0,e=0,n=0)=>new l.Vector3(t,e,n),V=()=>new l.Quaternion,z=(t,e)=>t.clone().sub(e),D=t=>t.normalize(),m=(t,e,n)=>t+(e-t)*n,ze=(t,e,n)=>t.clone().lerp(e,n),he=t=>Math.max(0,Math.min(1,t)),O=(t,e,n)=>Math.min(n,Math.max(e,t)),N=(t,e=0,n=1)=>{let a=he((t-e)/(n-e));return a*a*(3-2*a)},Me=(t,e,n,a,d)=>N(t,e,n)*(1-N(t,a,d)),E=(t,e,n)=>Math.exp(-((t-e)*(t-e)/(n*n))),ee=(t,e,n)=>V().setFromEuler(new l.Euler(t,e,n,"YXZ")),pe=(t,e)=>V().setFromAxisAngle(t,e),te=(t,e)=>i().crossVectors(t,e),oe=(t,e)=>D(z(e,t)),me=(t,e)=>t.clone().addScaledVector(e,-t.dot(e)),Se=t=>t-Math.floor(t),ne=(t,e=0)=>Number.isFinite(t)?t:e,L=(t,e)=>{let n=t.clone().normalize(),a=me(e,n);return a.lengthSq()<1e-7&&a.copy(me(Math.abs(n.z)<.9?$:B,n)),a.normalize(),V().setFromRotationMatrix(new l.Matrix4().makeBasis(n,a,te(n,a)))},Pe=(t,e)=>V().setFromUnitVectors(t.clone().normalize(),e.clone().normalize()),Ve=["index","middle","ring","pinky","thumb"],De=Object.freeze(["idle","point","listen","knock","guard","strike","stagger","phone","support"]),xe=1.108;function U(t,e,n,a,d){let o=z(e,t),s=O(o.length(),Math.abs(a-d)+.0012,a+d-44e-5);o.normalize();let p=(a*a-d*d+s*s)/(2*s),f=me(n,o);return f.lengthSq()<1e-6&&(f=me(Math.abs(o.x)>.9?$:T,o)),{at:t.clone().addScaledVector(o,p).addScaledVector(f.normalize(),Math.sqrt(Math.max(0,a*a-p*p))),end:t.clone().addScaledVector(o,s)}}function be(t,e,n){let a={};for(let o of De)a[o]=0;if(!De.includes(t)||t==="idle")return a;let d=t==="strike"?Me(e,.004,.241,.709,.995):t==="stagger"?Me(e,0,.226,.501,1):Me(e,0,.316,.689,1);return a[t]=d*n,a}function Ue(t,e,n,a,d,o,s){let p=t.sign,f=.557,y=.276,b=y-xe*f,w,v,u;if(e<f)w=y-e*xe,v=-.176*(1-N(e,.001,.112))+.47*N(e,.396,f),u=0;else{let c=(e-f)/(1-f);w=m(b,y,N(c))-xe*(1-f)*(c-3*c*c+2*c*c*c),v=m(.47,-.176,N(c,.117,.789))+.12*Math.sin(Math.PI*N(c,.012,.401)),u=.076*Math.sin(P*c)**1.55}let r=ee(v*n,.102*p+d*.069+s*p*.046,0),F=0,q=Math.sin(v*n),I=Math.cos(v*n);for(let c=0;c<t.sole.length;c+=2)F=Math.max(F,t.sole[c+1]*q-t.sole[c]*I);let ge=v<0?-.058:.179,G=i(0,-t.height,ge),ae=ge-G.applyQuaternion(r).z,j=p<0?o*.139:o*.018;return{at:i(p*(m(.131,.092,n)+.054*s),F+u*n,m(-p*.035,w,n)+ae-.017*n-j+p*s*.089),rot:r,lift:u*n,ground:F,u:e,dist:w}}function Ke(t){if(!t?.isObject3D||!["ling","liang","ming"].includes(t.userData?.actor)||![1,2,3,4].includes(t.userData.bodySpec))throw Error("短段演员衣身与实时控制器版本不符。");let e={},n=[];if(t.traverse(s=>{s.isBone&&s.userData.bodyJoint&&(e[s.userData.bodyJoint]={node:s,rest:i(),pos:i(),rot:V(),offset:s.position.clone(),tip:i().fromArray(s.userData.tip)}),s.isSkinnedMesh&&n.push(s)}),Object.keys(e).length!==[0,52,64,66,66][t.userData.bodySpec]||n.length!==5)throw Error("缺少人物衣片或肢体骨。");let a=s=>{if(s.done)return;let p=e[s.node.parent?.userData.bodyJoint];p&&(a(p),s.parent=p),s.rest.copy(s.offset),p&&s.rest.add(p.rest),s.pos.copy(s.rest),s.done=!0};Object.values(e).forEach(a);let d={},o=n.find(s=>s.userData.fabric==="Rubber").geometry.attributes.position;for(let s of["l","r"]){let p=s==="l"?1:-1,f=e["thigh_"+s],y=e["calf_"+s],b=e["foot_"+s],w=e["upperarm_"+s],v=e["lowerarm_"+s],u=e["hand_"+s],r=e["middle_01_"+s].rest,F=oe(u.rest,r),q=oe(e["pinky_01_"+s].rest,e["index_01_"+s].rest),I=D(te(F,q)).multiplyScalar(p),ge=te(F,I).normalize(),G=oe(w.rest,v.rest),ae=oe(v.rest,u.rest),j=t.userData.bends||1,M=[];for(let _=1;_<j;_++){let K=_/j,S=L(ze(G,ae,K),z(ae,G));M.push({node:e["arc"+_+"_"+s],t:K,inverse:S.invert()})}let c=Ve.slice(0,4).map(_=>[1,2,3].map(K=>{let S=e[_+"_0"+K+"_"+s],re=oe(S.rest,S.tip);return L(re,te(re,I)).invert()})),k=[];for(let _=0;_<o.count;_++){let K=o.getX(_),S=o.getY(_),re=o.getZ(_);K*p>0&&S<.021&&k.push(S-b.rest.y,re-b.rest.z)}d[s]={sign:p,arc:M,digitFrames:c,band:t.userData.elbowLength||0,wrist:e["wrist_"+s],sole:k,height:b.rest.y,L1:y.offset.length(),L2:b.offset.length(),leg:f,shin:y,ankle:b,toe:e["ball_"+s],clav:e["clavicle_"+s],upper:w,lower:v,hand:u,upperDir:G,sleeve:e["sleeve_"+s],twist:e["twist_"+s],A:v.offset.length(),B:v.rest.distanceTo(u.rest),basisA:L(G,ae).invert(),basisB:L(ae,G).invert(),basisPalm:L(F,q).invert(),across:q,palmDir:F,palmN:I,bendAxis:ge}}if(t.userData.grip){let s=t.userData.grip;Object.assign(d.r,{phoneQ:V().fromArray(s.q),phoneP:i().fromArray(s.center),grip:s.joints.map(p=>V().fromArray(p))})}for(let s of n)s.boundingSphere=new l.Sphere(i(0,.87,.005),1.09),s.castShadow=!0,s.receiveShadow=!0;return{b:e,feet:d,meshes:n}}function W(t,e,n){let a=t.parent;a?(t.pos.copy(t.offset).applyQuaternion(a.rot).add(a.pos),t.node.quaternion.copy(a.rot).invert().multiply(e)):(t.pos.copy(n||t.rest),t.node.position.copy(t.pos),t.node.quaternion.copy(e)),t.rot.copy(e)}function ue(t,e){let n=t.parent;t.pos.copy(t.offset).applyQuaternion(n.rot).add(n.pos),t.rot.copy(n.rot).multiply(e),t.node.quaternion.copy(e)}function se(t,e,n){let a=new l.Object3D;return a.name="cast_anchor_"+n,a.position.copy(e),t.add(a),a}function Xe(t,e){let n=t.leg.offset.clone().applyQuaternion(t.leg.parent.rot).add(t.leg.parent.pos),a=i(.13*t.sign,.006,1).applyQuaternion(e.rot),{at:d,end:o}=U(n,e.at,a,t.L1,t.L2);W(t.leg,Pe(t.shin.offset,z(d,n))),W(t.shin,Pe(t.ankle.offset,z(o,d))),W(t.ankle,e.rot),ue(t.toe,V())}function Ze(t,e,n,a){let d=n.angleTo(a),o=t.band/Math.max(1e-6,Math.tan(.5*d)),s=D(me(a,n));for(let{node:p,t:f,inverse:y}of t.arc){let b=f*d,w=e.clone().addScaledVector(n,-t.band+o*Math.sin(b)).addScaledVector(s,o*(1-Math.cos(b))),v=n.clone().multiplyScalar(Math.cos(b)).addScaledVector(s,Math.sin(b)),u=L(v,z(a,n)).multiply(y);p.offset.copy(w).sub(t.upper.pos).applyQuaternion(t.upper.rot.clone().invert()),p.node.position.copy(p.offset),W(p,u)}}let Ce={idle:[[1,21,43,58],[-2,24,49,63],[-4,29,56,69],[-8,33,66,78]],point:[[5,1,4,7],[-3,50,91,117],[-5,57,103,133],[-8,63,109,144]],listen:[[5,11,19,30],[0,13,26,41],[-4,18,33,49],[-10,26,45,61]],guard:[[4,18,32,40],[-1,23,42,55],[-4,30,51,69],[-7,37,63,81]],cover:[[2,21,39,52],[-2,29,51,66],[-4,36,66,88],[-7,45,78,97]],strike:[[6,10,13,20],[0,7,10,13],[-5,12,22,33],[-12,17,32,51]],stagger:[[7,14,27,38],[0,12,21,33],[-7,21,38,52],[-14,27,48,61]],support:[[7,4,5,6],[0,2,3,4],[-7,3,4,6],[-14,6,8,10]],knock:[[4,20,46,68],[0,25,54,74],[-4,30,62,83],[-8,34,71,92]],phone:[[2,24,46,64],[-1,31,54,69],[-4,37,63,82],[-8,43,75,94]]},Ie=P/180;function $e(t,e,n,a,d,o){let s=t.digitFrames[a][e-1],p=t.palmDir.clone().applyQuaternion(pe(t.palmN,n*o*Ie)),f=te(p,t.palmN).normalize();return p.applyQuaternion(pe(f,d*Ie)),L(p,f).multiply(s)}function Ge(t,e,n,a){let{phase:d,g:o,walk:s,wave:p,clock:f,twist:y,strike:b,knock:w,follow:v}=a,u=n==="l",r=e.sign,F=u?o.guard:o.point+o.phone+o.knock+o.listen+o.strike,q=o.guard+.56*o.stagger,I=he(F+.56*q),G=(a.nan?1:0)*(u?-.023:.027)+(.081*I+.028*o.stagger)+s*.021*Math.sin(p-P*.4)*r,ae=u?-.045*o.guard:.059*o.listen-.22*o.point-.245*b-.085*o.phone-.133*o.knock;ue(e.clav,ee(.012,r*ae,r*G));let j=e.upper.offset.clone().applyQuaternion(e.clav.rot).add(e.clav.pos),M=Math.sin(f*1.61+r*.49)*.006,c=-r*s*Math.cos(p-.012),k=i(r*(.093+.018*s+.0039*Math.sin(.98*f)+.003*r),-.452+M*.26+.059*c*c+.004*r,.069+M+c*.174+.019*r-.009*r*Math.cos(f*.937)).add(j);a.nan&&(k.z+=u?.027:-.021,k.y+=u?.017:-.001,k.x+=r*(u?.011:.006)),k.x=r*Math.max(r*k.x,.267+.029*s+.019*q);let _=L(i(.041*r,-1,.058+c*.23+.046*r),i(.16*r,.046,1)).multiply(e.basisPalm),K=i(.457*r,-.24,-.911),S=(g,Q,C,R,ye,le,H)=>{g<=0||(k.lerp(j.clone().add(i(Q*r,C,R)),g),_.slerp(L(i(...ye),i(...le)).multiply(e.basisPalm),g),K.lerp(i(...H),g))};if(u?(S(.51*o.point+.6*o.phone,.029,-.383,.216,[-.048,-.689,.716],[-.216,.711,.582],[.461,-.78,-.765]),S(o.support,.062,-.418,.248,[-.061,-.265,.973],[-.997,.061,.038],[.917,-.81,-.701]),S(o.guard,-.068,-.054,.331,[-.238,.968,.17],[-.915,-.25,.147],[.49,-.896,-.174]),S(o.strike,-.035,-.236,.251,[-.55,.231,.639],[-.25,.208,.976],[.726,-1,-.384])):(S(o.point,-.066,-.327+.013*Math.sin(fe*d),.322,[.185,-.664,.69],[.096,.84,.483],[-.883,-.656,-.403]),S(o.listen,.033,.077,.262,[.088,.905,-.431],[.311,.292,.799],[-.52,-.913,.041]),S(o.phone,.026,-.176+.019*Math.sin(d*P),.312,[.658,.094,.749],[.186,.917,-.248],[-1.044,-.737,-.464]),S(o.knock,-.041,-.335-.062*w,.237+.023*w,[.194,-.151-.244*w,.935],[.096,.931,.223],[-.779,-.93,-.662]),S(o.guard,-.051,-.167,.312,[.669,.492,.236],[.169,.239,.789],[-.927,-.914,.035]),S(o.strike,-.136+.078*b,-.113+.103*b-.114*v,.219+.226*b,[.22,.839,.337],[.945,-.148,.116],[-.815,-.908,-.44])),S(o.stagger,.123,-.097-.126*d,.217,[-.32*r,.75,.611],[-.75*r,-.03,.417],[r,-.916,-.64]),u||(k.x-=.043*4*o.listen*(1-o.listen)+.027*4*o.strike*(1-o.strike),k.z+=.089*4*o.listen*(1-o.listen)+.034*4*o.guard*(1-o.guard)),!u&&o.knock>0){let g=a.contact,Q=i(g.x-.00236,g.y+.11698+.087*(1-w),g.z-.13186-.021*(1-w)),C=4*o.knock*(1-o.knock);k.lerp(Q,o.knock),k.x-=.041*C,k.y+=.055*C,k.z+=.038*C,K.lerp(i(-.94,-.66,-.49),o.knock)}let re=z(k,j),ie=re.length(),ce=e.A+e.B-.011;ie>ce-.018&&k.copy(j).addScaledVector(re,(ce-.018+.018*Math.tanh((ie-ce+.018)/.018))/ie);let{at:h,end:Fe}=U(j,k,K,e.A,e.B),Y=oe(j,h),J=oe(h,Fe),Ee=L(Y,J).multiply(e.basisA),X=L(J,Y).multiply(e.basisB),qe=D(e.palmDir.clone().applyQuaternion(_)),He=D(me(e.across.clone().applyQuaternion(X),J)),Ne=Pe(J,qe),x=-r*(.478+.136*s-.037*Math.sin(f*1.42));u?(x=m(x,1.304,o.guard),x=m(x,-.533,o.strike),x=m(x,1.184,o.stagger),x=m(x,.987,o.support)):(x=m(x,.683,o.point),x=m(x,-.62,o.listen),x=m(x,.41-.12*w,o.knock),x=m(x,.86,o.guard),x=m(x,-.506-.795*b,o.strike),x=m(x,-1.223,o.stagger),x=m(x,.215,o.phone));let ve=.523+.336*(u?0:o.strike)+.133*o.support+(u?0:.19*o.listen),we=Ne.angleTo(V());we>ve&&Ne.slerp(V(),1-ve/we);let We=L(J,He).multiply(e.basisPalm);if(_=Ne.multiply(pe(J,x)).multiply(We),!u&&o.knock>0){let g=L(i(.007,-.351+.12*(1-w),.936),i(.997,.019,-.023)).multiply(e.basisPalm);_.slerp(g,o.knock),x=m(x,-1.037,o.knock)}if(!u&&e.phoneQ&&o.phone>0){let g=D(i(.289,.678+.093*Math.cos(d*P),-.793)),Q=D(te(B,g)),C=D(te(g,Q)),R=L(Q,C).multiply(pe($,.196)).multiply(e.phoneQ.clone().invert());_.slerp(R,o.phone),x=m(x,.31,o.phone)}if(W(e.upper,Ee),W(e.lower,X),W(e.twist,pe(J,x*.839).multiply(X)),W(e.hand,_),e.sleeve){let Q=Pe(e.upperDir.clone().applyQuaternion(e.clav.rot),Y).multiply(e.clav.rot).slerp(Ee,.147);W(e.sleeve,Q)}Ze(e,h,Y,J),e.wrist&&W(e.wrist,e.twist.rot.clone().slerp(_,.5));let Z=u?o.support:o.phone,Qe=u?.132*o.guard:.029*o.knock+.59*o.point,Re=.72*o.guard+.59*o.strike+.83*o.stagger+(u?.38*o.support:.62*o.listen);for(let g=0;g<5;g++){let Q=Ve[g],C=u?"guard":"cover";for(let R=1;R<=3;R++){let ye=t[Q+"_0"+R+"_"+n];if(g===4){let le=oe(ye.rest,ye.tip),H=e.palmDir.clone().multiplyScalar(.88).addScaledVector(e.palmN,.26).addScaledVector(e.across,-.17),A=D(te(le,H)),ke=(.217+.084*Qe+.086*Z-.113*Re)*[0,.36,.69,.87][R],de=pe(A,ke);R===1&&de.premultiply(pe(e.palmDir,r*(-.121+.056*Z+.046*Re-.316*Qe+.069*o.knock))),ue(ye,de)}else{let le=Ce.idle[g][R]+1.46*Math.sin(f*1.521+g*.69+r*.41)*(.42+.21*R)+1.17*s,H=Ce.idle[g][0]+.36*Math.sin(f*.831+g*.913+r),A=(de,_e)=>{if(!_e)return;let je=N(_e,.021*(R-1)+.014*g,.847+.032*R+.018*g);le=m(le,Ce[de][g][R],je),H=m(H,Ce[de][g][0],N(_e))};u?A("support",o.support):(A("point",o.point),A("listen",o.listen),A("knock",o.knock),A("phone",o.phone)),A(C,o.guard),A(u?"cover":"strike",o.strike),A("stagger",o.stagger);let ke=$e(e,R,r,g,le,H);W(ye,e.hand.rot.clone().multiply(ke))}}}let Ae=a.phoneHeld?1:N(o.phone,.037,.917);if(e.grip&&Ae>0)for(let g=0;g<5;g++)for(let Q=1;Q<=3;Q++){let C=t[Ve[g]+"_0"+Q+"_"+n];ue(C,C.node.quaternion.clone().slerp(e.grip[3*g+Q-1],Ae))}}function Te(t,e=null){let{b:n,feet:a,meshes:d}=Ke(t),o=n.spine_03,s=n.pelvis,p=i().fromArray(t.userData.headOrigin),f=se(o.node,z(p,o.rest),"neck");e?.root&&f.add(e.root);let y={eyes:se(f,i(),"eyes"),neck:f,chest:se(o.node,z(i(0,1.271,.081),o.rest),"chest"),pelvis:se(s.node,i(),"pelvis")};for(let M of["l","r"]){let c=a[M],k=M.toUpperCase();y["hand"+k]=se(c.hand.node,c.palmDir.clone().multiplyScalar(.065),"hand"+k),y["wrist"+k]=se(c.hand.node,i(),"wrist"+k),y["sole"+k]=se(c.ankle.node,i(0,-c.height,0),"sole"+k),y["knock"+k]=se(n["middle_03_"+M].node,z(n["middle_03_"+M].tip,n["middle_03_"+M].rest).add(i(.00228*c.sign,.00218,63e-5)),"knock"+k),y["index"+k]=se(n["index_03_"+M].node,z(n["index_03_"+M].tip,n["index_03_"+M].rest),"index"+k)}a.r.phoneP&&(y.phoneR=se(a.r.hand.node,a.r.phoneP,"phoneR"),y.phoneR.quaternion.copy(a.r.phoneQ));let b=nt(d,e),w=i(0,-.076,-.09),v=0,u=0,r=0,F=0,q=null,I=!1;function ge(M=0,c={}){if(I)return;let k=O(ne(M),0,.1);v=Number.isFinite(c.clipTime)?c.clipTime:v+k;let _=O(ne(c.speed),-3.2,3.2),K=O(ne(c.turn),-2.62,2.62),S=c.snap===!0||!q?1:1-Math.exp(-k*16.2);r=m(r,N(Math.abs(_),.037,.97),S),F=m(F,O(K*.465,-1,1),S),u=ne(c.travel,u+_*k);let re=Se(u/xe),ie=re*fe,ce=he(ne(c.phase,.48)),h=be(c.gesture||"idle",ce,he(ne(c.weight,1))),Fe=h.guard+.673*h.strike+.36*h.stagger,Y=Me(ce,.176,.48,.506,.916)*h.strike,J=E(ce,.525,.087)*h.knock,Ee=E(ce,.722,.156)*h.strike,X=c.calm===!0?.19:1,qe=(Math.sin(v*1.582)+.242*Math.sin(v*3.012+.315))*X,He=.041*h.guard+.116*h.point+.213*h.knock+.172*h.support+.119*Y-.098*h.stagger+.061*h.phone,x=(t.userData.actor==="ming")*(1-r)*(1-Math.min(1,De.reduce((H,A)=>H+h[A],0))),ve=x*.014+.0078*Math.sin(v*.758)*X-.021*r*Math.sin(ie+.391),we=x*-.091+r*.107*Math.cos(ie)-.185*h.point-.098*h.knock-.057*h.phone+.136*h.guard-.073*h.strike+.271*Y-.14*h.stagger,We=ee(.018*r,.072*r*Math.cos(ie)+.33*we+.066*F,.032*r*Math.sin(ie)-ve*.43),Z=s.rest.clone();Z.x+=ve+.026*h.guard-.036*Y-.019*h.knock,Z.y-=.012+.019*r+.0076*r*Math.cos(ie*2)-.0019*qe+.069*Fe+.065*h.knock+.042*h.support+.05*h.stagger,Z.z+=.021*Math.cos(v*.853)*X*(1-r)-.048*h.guard-.111*h.stagger+.056*Y-.026*h.knock;for(let H of["l","r"]){let A=a[H],ke=Ue(A,Se(re+(H==="r"?.5:0)),r,A.sign,F,h.stagger,Fe);A.goal=ke;let de=A.leg.offset.clone().applyQuaternion(We),_e=Z.x+de.x-ke.at.x,je=Z.z+de.z-ke.at.z,rt=Math.sqrt(Math.max(0,(A.L1+A.L2-.0017)**2-_e*_e-je*je));Z.y=Math.min(Z.y,ke.at.y+rt-de.y)}W(s,We,Z);for(let H of["l","r"])Xe(a[H],a[H].goal);let Qe=O(ne(c.lookYaw),-1.27,1.27),Re=O(ne(c.lookPitch),-.497,.682),Ae=x*.033+Qe*.298+F*.116+.039*Math.sin(v*.72)*X,g=He+.034*r-.011*qe+.34*Re,Q=-1.78*we,C=x*-.034-.021*h.point+.069*h.listen+.037*h.knock+.051*h.phone+.11*h.stagger-.048*h.strike;ue(n.spine_01,ee(.31*g,.28*Q,-.34*ve)),ue(n.spine_02,ee(.33*g,.32*Q+.31*Ae,.41*C-.38*ve)),ue(o,ee(.36*g,.4*Q+.69*Ae,.59*C-.61*ve));let R=ee(.65*Re-.46*He+.016*Math.sin(1.41*v)*X+.086*h.phone+.058*h.knock,Qe*.703+.072*F-.31*we+.032*Math.sin(.987*v+1.6)*X,-.54*C+.019*Math.sin(.874*v+.916)*X);y.eyes.position.copy(w).negate().applyQuaternion(R).add(w),y.eyes.quaternion.copy(R),e?.poseNeck?.(R);let ye=Array.isArray(c.contact)&&c.contact.length===3&&c.contact.every(Number.isFinite)?i(...c.contact):i(-.183,.745,.409),le={phase:ce,g:h,contact:ye,phoneHeld:c.phoneHeld===!0,nan:t.userData.actor==="ming",walk:r,wave:ie,clock:v,twist:we,strike:Y,knock:J,follow:Ee};return Ge(n,a.l,"l",le),Ge(n,a.r,"r",le),t.updateWorldMatrix(!0,!1),t.updateMatrixWorld(!0),b?.draw(y),q={clock:v,walk:r,phase:ce,action:c.gesture||"idle",stance:Fe,travel:u,impact:Math.max(Y,J),stride:xe,contactL:a.l.goal.lift<3e-4,contactR:a.r.goal.lift<3e-4},q}function G(M={}){e?.setLight?.(M)}function ae(){if(!I){I=!0,e?.root?.parent===f&&e.root.removeFromParent();for(let M of Object.values(y))M.removeFromParent();b?.dispose();for(let M of d)M.geometry.dispose(),M.material.dispose(),M.skeleton.dispose();t.removeFromParent()}}let j={root:t,anchors:y,head:e,update:ge,setLight:G,dispose:ae,get state(){return q}};return ge(),j}function et(){let e=new Uint8Array(262144),n=8799189,a=()=>(n=Math.imul(n,1664525)+1013904223>>>0,n/4294967296),d=Float32Array.from({length:32*256},()=>2*a()-1),o=(f,y)=>{let b=(f+256&255)*32,w=y>>3&31,v=w+1&31,u=(y&7)/8,r=u*u*(3-2*u);return(1-r)*d[b+w]+r*d[b+v]},s=f=>Math.sin(f*2*Math.PI);for(let f=0;f<256;f++)for(let y=0;y<256;y++){let b=f/256,w=y/256,v=(f*256+y)*4,u=s(64*b+s(56*w)*.151),r=s(56*w+.126*u),F=.72*o(f,y)+.165*o(f-1,y+5)+.115*o(f+1,y+2),q=.38*s(5*w+b)+.31*s(16*b+.27*u)+.31*s(3*b+w);e[v]=126+67*u+48*r+23*(a()-.5),e[v+1]=127+64*s(59*(b+w)+.059*u)+34*q+44*(a()-.5),e[v+2]=127+114*F+18*(a()-.5),e[v+3]=255*a()}let p=new l.DataTexture(e,256,256,l.RGBAFormat,l.UnsignedByteType);return p.magFilter=l.LinearFilter,p.minFilter=l.LinearMipmapLinearFilter,p.generateMipmaps=!0,p.wrapS=p.wrapT=l.RepeatWrapping,p.needsUpdate=!0,p}let tt=`
 #include <common>
 #include <skinning_pars_vertex>
 varying vec3 vNW,vW,vP,vBase;
 varying vec2 vT;
 void main(){
   vec3 transformed=position;
   vec3 objectNormal=normal;
   #include <skinbase_vertex>
   #include <skinnormal_vertex>
   #include <skinning_vertex>
   vNW=normalize(mat3(modelMatrix)*objectNormal);
   vP=position;
   vBase=color.rgb;
   vT=uv;
   vec4 w=modelMatrix*vec4(transformed,1.);
   vW=w.xyz;
   gl_Position=projectionMatrix*viewMatrix*w;
 }`,ot=`
 varying vec3 vNW,vW,vP,vBase;
 varying vec2 vT;
 uniform sampler2D uCotton;
 uniform vec3 uHead,uHandR,uHandL;
 float sat(float a){return clamp(a,0.,1.);}
 float sq(float a){return a*a;}
 float beam(vec3 n,vec3 v,float spread){float x=spread/(spread+1.-sat(dot(n,v)));return x*x;}
 vec3 ambient(vec3 n,vec3 v,float wrap){
    float d=sat((dot(n,uPKey)+wrap)/(1.+wrap));
    float rim=pow(1.-sat(dot(n,v)),3.)*sat(dot(n,vec3(-.55,.58,-.64)));
    return uPAmbient*(.77+.23*n.y)+d*uPColor+rim*uPRim;
 }
 float occlusion(vec3 source,float length){
    vec3 direction=source-vW;
    float along=dot(direction,uPKey);
    float width=length+max(0.,along)*.21;
    vec3 shadow=direction-uPKey*along;
    return exp2(-dot(shadow,shadow)/sq(width))*smoothstep(-.025,length*.84,along);
 }
 void main(){
    vec3 n=normalize(vNW),v=normalize(cameraPosition-vW);
    if(!gl_FrontFacing)n=-n;
    vec4 courses=texture2D(uCotton,vT)-.5;
    vec4 flecks=texture2D(uCotton,vT*.337+vP.xy*.63)-.5;
    vec4 grain=texture2D(uCotton,vT*.169+vP.yz*.86)-.5;
    float f=pow(1.-sat(dot(n,v)),3.);
    float wet=0.;
    vec3 tint=vBase;
    float shade=1.;
    float wrap=.071;
    float relief=.14;
    float rough=.62;
    float ambientFix=1.;
    float sheen=.0083;
    #ifdef HEATHER
      float slub=grain.b*.081+flecks.b*.139+courses.b*.203;
      tint*=vec3(.941,.973,1.021);
      tint*=1.+slub+.226*courses.x+.091*courses.w+.086*flecks.y;
      shade-=.327*occlusion(uHead,.101);
      shade-=.264*max(occlusion(uHandR,.056),occlusion(uHandL,.056));
      shade-=.169*exp2(-length((vW-uHead)*vec3(1.,.62,1.))*11.);
      relief=.23;rough=.83;sheen=.0091;
      ambientFix=.947;
      #ifdef SEQUIN
        // Stitched metallic discs follow the fabric. Rest coordinates move with the sleeves.
        vec2 q=vec2(vP.x+.039*sin(vP.y*13.+vP.z*5.)+.51*vP.z,vP.y-.38*vP.z)*88.;
        q.x+=.53*sin(q.y*.46);
        vec2 cell=floor(q);
        float seed=fract(sin(dot(cell,vec2(67.3,17.77)))*316.18);
        float rings=length(fract(q)-.5);
        float disc=(1.-smoothstep(.21,.35,rings))*step(.47,seed)*(1.-smoothstep(1.362,1.425,vP.y))*(1.-smoothstep(.25,.65,fwidth(q.x)));
        float glint=pow(max(0.,sin(dot(v,vec3(8.3,10.,2.))+seed*94.)),9.);
        vec3 plate=mix(vec3(.34,.021,.014),vec3(.92,.53,.14),step(.802,seed));
        tint=mix(tint,plate*(.35+.36*seed+glint*1.92),disc);
        sheen=.012+.057*disc;rough=.47;
      #endif
    #endif
    #ifdef DENIM
      tint*=1.+.249*courses.g+.071*flecks.r+.154*grain.b+.059*grain.g;
      shade-=.319*max(occlusion(uHandR,.058),occlusion(uHandL,.058));
      float under=1.-smoothstep(.69,.99,vP.y);
      shade*=.72+.28*under;
      relief=.268;rough=.883;sheen=.0034;
    #endif
    #ifdef SKIN
      shade-=.097*occlusion(uHead,.112);
      tint*=vec3(1.046,.972,.979)*(1.+.057*grain.y+.062*flecks.z+.036*courses.w);
      wrap=.239;relief=.079;rough=.576;sheen=.0184;ambientFix=.854;
    #endif
    #ifdef UPPER
      tint*=1.+.162*courses.y+.119*flecks.r+.084*grain.b;
      shade*=1.-.291*smoothstep(.047,.122,vP.y);
      relief=.211;rough=.59;sheen=.006;
    #endif
    #ifdef RUBBER
      tint*=1.+.162*courses.w+.166*flecks.w+.077*grain.b;
      shade*=.84+.16*smoothstep(0.,.01,vP.y);
      relief=.17;rough=.79;sheen=.0054;
    #endif
    // 纤维细节随衣片运动，远景由缩略层自然消失。
    vec3 crinkle=vec3(courses.w, .66*courses.x, courses.y)*relief;
    vec3 fine=normalize(n+crinkle);
    vec3 lit=ambient(fine,v,wrap)*ambientFix;
    float nv=sat(dot(fine,uPKey)*.74+.26);
    vec3 H=normalize(v+uPKey);
    float peak=beam(fine,H,.003+.103*rough*rough*rough*rough);
    vec3 specular=uPColor*nv*(.44*beam(fine,H,.073)+peak)*sheen;
    specular+=uPRim*f*sheen*(.57+.9*nv);
    vec3 result=(tint*lit+specular)*max(.216,shade);
    if(!gl_FrontFacing)result*=.27;
    gl_FragColor=vec4(gradeBody(max(vec3(0.),result)),1.);
    #include <colorspace_fragment>
 }`;function nt(t,e){if(!e?.tonemapGLSL||!e?.uniforms?.uPGrade)return null;let n=et(),a={uHead:{value:new l.Vector3},uHandL:{value:new l.Vector3},uHandR:{value:new l.Vector3},uCotton:{value:n}};for(let d of t){let o=d.userData.fabric.toUpperCase(),s=d.material,p=new l.ShaderMaterial({name:"衣身 · "+d.userData.fabric,uniforms:{...e.uniforms,...a},vertexColors:!0,vertexShader:tt,fragmentShader:e.tonemapGLSL+ot,defines:e.sequin?{[o]:1,SEQUIN:1}:{[o]:1},side:s.side,toneMapped:!1});d.material=p,s.dispose()}return{draw(d){let o=d.eyes.getWorldQuaternion(st);a.uHead.value.set(0,-.058,-.069).applyQuaternion(o).add(d.eyes.getWorldPosition(at)),d.handL.getWorldPosition(a.uHandL.value),d.handR.getWorldPosition(a.uHandR.value)},dispose(){n.dispose()}}}let st=new l.Quaternion,at=new l.Vector3;return Te}var Be={ling:{size:[1.049,.987,1.02],bias:2.61,tilt:.047,roll:-.024},liang:{size:[.985,1.029,1],bias:1.56,tilt:-.023,roll:.049},ming:{size:[.995,.957,.991],bias:5.24,tilt:.014,roll:-.075}},ft=Object.freeze(Object.keys(Be).flatMap(l=>["cast/"+l+"-body.glb","cast/"+l+"-head.glb"])),it={key:[.43,.75,.5],color:[1.3,.91,.66],ambient:[.42,.5,.57],rim:[.41,.64,.75],exposure:1},Je=`
 uniform vec3 uPKey,uPColor,uPAmbient,uPRim;
 uniform float uPExposure;
 vec3 gradeBody(vec3 c){
   vec3 v=max(c,vec3(.0))*uPExposure;
   return clamp(v*1.07/(1.+.61*v),vec3(0.),vec3(1.));
 }
`,ct=`
 attribute vec4 _act;
 uniform vec4 turnQ;
 uniform vec3 speech;
 varying vec3 N,W,V,base;
 vec3 rotateQ(vec3 p){return p+2.*cross(turnQ.xyz,cross(turnQ.xyz,p)+turnQ.w*p);}
 void main(){
   vec3 p=position;
   vec3 pivot=vec3(0.,-.076,-.09);
   float bend=smoothstep(-.128,-.073,p.y);
   p.y+=dot(_act.xyw,speech*vec3(.008,.010,.0024));
   p.z+=_act.z*speech.y*.004+abs(_act.x)*speech.x*.0012;
   vec3 n=normalize(mix(normal,rotateQ(normal),bend));
   #ifdef EYES
    p.z-=.003*smoothstep(.55,.89,speech.x)*(1.-smoothstep(.02,.04,abs(p.y)));
   #endif
   vec3 q=mix(p,rotateQ(p-pivot)+pivot,bend);
   vec4 at=modelMatrix*vec4(q,1.);
   W=at.xyz;N=normalize(mat3(modelMatrix)*n);V=p;base=color.rgb;
   gl_Position=projectionMatrix*viewMatrix*at;
 }
`,lt=Je+`
 varying vec3 N,W,V,base;
 float sat(float a){return clamp(a,0.,1.);}
 float brdf(vec3 n,vec3 h,float k){float w=k/(k+1.-sat(dot(n,h)));return w*w;}
 vec3 illum(vec3 n,vec3 v,float a){
    float d=sat((dot(n,uPKey)+a)/(1.+a));
    float rim=pow(1.-sat(dot(n,v)),3.)*sat(dot(n,vec3(-.55,.58,-.64)));
    return uPAmbient*(.77+.23*n.y)+d*uPColor+rim*uPRim;
 }
 float hash31(vec3 p){
   p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
 }
 void main(){
   vec3 v=normalize(cameraPosition-W),n=normalize(N),h=normalize(v+uPKey);
   vec3 albedo=pow(max(base,vec3(.001)),vec3(2.17));
   vec3 c=albedo;
   float front=sat(dot(n,v)),edge=pow(1.-front,3.);
   float alpha=1.;
   #ifdef SKIN
     float nearFactor=1.-smoothstep(.32,1.44,distance(cameraPosition,W));
     float grain=hash31(floor(V*940.))-.5;
     vec3 fine=normalize(n+nearFactor*.043*vec3(grain,-grain*.42,grain*.31));
     vec3 light=illum(fine,v,.28);
     float diffusion=brdf(fine,h,.046)*.061+brdf(fine,h,.007)*.021;
     vec3 skin=albedo*light*(1.+grain*nearFactor*.048);
     float nose=(1.-smoothstep(.011,.028,abs(V.x)))*smoothstep(-.064,-.047,V.y)*(1.-smoothstep(-.025,-.006,V.y));
     float ao=1.-.13*(1.-smoothstep(.029,.056,abs(V.x-.032*sign(V.x))))*(1.-smoothstep(.004,.018,abs(V.y-.001)));
     #ifdef SPECTACLES
       float shade=length(vec2((abs(V.x)-.035)/.029,(V.y+.008)/.024));
       ao*=1.-.19*(1.-smoothstep(.04,.23,abs(shade-1.)));
     #endif
     c=(skin+diffusion*uPColor*(.55+nose*.46)+vec3(.081,.033,.018)*edge)*ao;
   #endif
   #ifdef EYES
     float point=brdf(n,h,.00083)*.55+brdf(n,h,.02)*.046;
     c=albedo*(illum(n,v,.29)*.64+vec3(.137,.13,.12))+point*uPColor;
   #endif
   #ifdef BROW
     c=albedo*illum(n,v,.17)*.861+.009*brdf(n,h,.051)*uPColor;
   #endif
   #ifdef HAIR
     float fil=sin((V.x-.36*V.z+sin(V.y*43.)*.009)*4180.);
     float wave=sin(61.*V.z+V.x*89.)*.76+sin(V.x*420.+V.y*391.)*.35;
     float speckle=hash31(floor(V*1151.))-.5;
     float ginger=step(.37,albedo.r);
     fil=mix(fil,cos(418.*V.y+321.*V.x+111.*V.z+7.*wave)+speckle*3.1,ginger);
     float d=1.-smoothstep(.00031,.0012,fwidth(V.x)+fwidth(V.y));
     vec3 soft=normalize(n+vec3(.023*fil,.043*fil,0.)*d);
     float shine=brdf(soft,h,.092)*.038+brdf(soft,h,.017)*.027;
     c=albedo*illum(soft,v,.27)*(.95+fil*d*.142+ginger*speckle*.21)+shine*uPColor+.022*edge*uPRim;
   #endif
   #ifdef FRAME
     c=albedo*illum(n,v,.067)+(.22*brdf(n,h,.008)+.047*brdf(n,h,.05))*uPColor+.036*edge*uPRim;
   #endif
   #ifdef GLASS
     if(!gl_FrontFacing)n=-n;
     vec3 r=reflect(-v,n);
     float reflection=smoothstep(.16,.31,r.y)*(1.-smoothstep(.5,.67,r.y));
     c=vec3(.23,.34,.46)+reflection*vec3(.19,.26,.38)+brdf(n,h,.002)*uPColor;
     alpha=.048+.086*reflection+.219*edge;
   #endif
   gl_FragColor=vec4(gradeBody(c),alpha);
   #include <colorspace_fragment>
 }
`;function pt(l,P,fe){let B={uPGrade:{value:null},uPKey:{value:new l.Vector3},uPColor:{value:new l.Vector3},uPAmbient:{value:new l.Vector3},uPRim:{value:new l.Vector3},uPExposure:{value:1},turnQ:{value:new l.Quaternion},speech:{value:new l.Vector3}};function $(i={}){for(let[V,z]of[["uPKey","key"],["uPColor","color"],["uPAmbient","ambient"],["uPRim","rim"]]){let D=B[V].value,m=i[z]??it[z];m.isVector3?D.copy(m):m.isColor?D.set(m.r,m.g,m.b):D.fromArray(m)}B.uPKey.value.normalize(),B.uPExposure.value=i.exposure??1}$(),P.traverse(i=>{if(!i.isMesh)return;if(!i.geometry.getAttribute("_act"))throw Error("头部缺表情轨");let V=i.userData.facePart,z={[V.toUpperCase()]:1};fe==="ling"&&(z.SPECTACLES=1);let D=i.material,m=V==="Glass";i.material=new l.ShaderMaterial({name:fe+"·"+V,uniforms:B,defines:z,vertexShader:ct,fragmentShader:lt,vertexColors:!0,transparent:m,depthWrite:!m,side:D.side,toneMapped:!1,forceSinglePass:!0}),D.dispose(),i.frustumCulled=!1});let T=new l.Quaternion().setFromAxisAngle(new l.Vector3(0,0,1),Be[fe].roll);return{root:P,poseNeck(i){B.turnQ.value.copy(i).multiply(T)},tonemapGLSL:Je,uniforms:B,sequin:fe==="ming",setLight:$}}function Le(l){l&&(l.traverse(P=>{P.isMesh&&(P.geometry?.dispose(),P.material?.dispose(),P.skeleton?.dispose())}),l.removeFromParent())}var Oe=new WeakMap;async function ht(l,P,{quality:fe=1,loadGLB:B}={}){if(!Object.hasOwn(Be,P))throw Error("没有此演员");if(typeof B!="function")throw Error("缺少本地角色加载器");let $=await Promise.allSettled(["body","head"].map(async E=>B("cast/"+P+"-"+E+".glb"))),T=$[0].value?.scene,i=$[1].value?.scene;if(T?.userData.actor!==P||i?.userData.actor!==P||i?.userData.faceSpec!==1)throw Le(T),Le(i),$.find(E=>E.status==="rejected")?.reason??Error("人物版次不匹配");let V=Be[P],z,D;try{Oe.has(l)||Oe.set(l,Ye(l)),D=pt(l,i,P),z=Oe.get(l)(T,D)}catch(E){throw Le(T),Le(i),E}let m=new l.Group;m.name="应声·"+P,m.userData.actor=P,m.userData.quality=1,m.add(T),T.scale.fromArray(V.size);let ze=0,he=!1,O=0;function N(E=0,{time:ee,talk:pe=0,walk:te=0,lookYaw:oe=0,lookPitch:me=0,gesture:Se,phase:ne=.5,weight:L=1,turn:Pe=0,blink:Ve,travel:De,calm:xe=!1}={}){if(he)return;E=Math.min(.1,Math.max(0,E||0)),ze=Number.isFinite(ee)?ee:ze+E;let U=ze+V.bias,be=Math.min(1,Math.max(0,+pe||0)),Ue=3.487+V.bias*.071,Ke=Math.abs((U+.14*Math.sin(.72*U))%Ue-.425),W=Ve??l.MathUtils.smoothstep(.115-Ke,0,.091),ue=be*(.19+.72*Math.abs(Math.sin(U*13.3+.38*Math.sin(9.12*U)))*(.78+.22*Math.sin(6.2*U)));O+=(ue-O)*(E>0?1-Math.exp(-31*E):1),D.uniforms.speech.value.set(W,O,.117*Math.sin(U*1.047)+be*(.58+.38*Math.cos(U*4.7))),z.update(E,{clipTime:U,speed:Math.min(2.8,Math.max(-2.8,(+te||0)*1.13)),travel:De,turn:Pe,lookYaw:oe,lookPitch:me+V.tilt+be*.052*Math.sin(U*3.86),gesture:Se??(be>.05?"listen":"idle"),phase:ne,weight:Se?L:.41*be,calm:xe})}function Me(){he||(he=!0,z.dispose(),Le(i),m.removeFromParent())}return N(0),{root:m,update:N,dispose:Me,setLight:D.setLight,anchors:z.anchors}}export{ft as a,ht as b};
