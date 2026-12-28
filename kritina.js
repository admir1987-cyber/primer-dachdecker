// strešniki se polagajo na letve, vrsto za vrsto. Vsak strešnik je izrezan iz prave fotografije strehe, vodi jih pomik strani
const G={W:2400,H:1314,m:[293.63915,216.72378,303.26771,4.6686694,219.71831,111.13084,0.0048890452,-0.021818491,1]};
const X0=-440,X1=340,Y0=-330,Y1=110,HK=5;   // lokalne mere maske, koliko strešnikov je hkrati v zraku
const nal=u=>new Promise((d,n)=>{const i=new Image;i.onload=()=>d(i);i.onerror=n;i.src=u});
const N=(u,v)=>{const m=G.m,w=m[6]*u+m[7]*v+m[8];return[(m[0]*u+m[1]*v+m[2])/w,(m[3]*u+m[4]*v+m[5])/w]};
export async function kritina(cv,ozka){
  const x0=ozka?700:0,cw=ozka?1000:2400,q=ozka?'-m':'',I=await Promise.all([nal(`foto/kritina${q}.jpg`),nal(`foto/letve${q}.jpg`),nal('foto/maska.png')]);
  const g=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!g)throw Error('brez webgl');
  const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));return o},P=g.createProgram();
  g.attachShader(P,sh(g.VERTEX_SHADER,`attribute vec2 a;varying vec2 l;uniform vec2 n,d,z;uniform vec4 A,R;uniform float r;
  void main(){float e=mix(8.,46.,r);if(a.y<.5){float y=-282.-e;l=vec2(4.+(y+16.)*1.455+mix(-1.4*e,300.+1.4*e,a.x),y);}else l=vec2(mix(-28.-e,302.+e,a.x),a.y<1.5?-16.:mix(110.,108.,r));vec2 c=vec2(-20.,-110.),q=l-c;q=c+mat2(z.x,z.y,-z.y,z.x)*q;vec2 p=n+d+A.xy*q.x+A.zw*q.y;p=(p-R.xy)/R.zw;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}`));
  g.attachShader(P,sh(g.FRAGMENT_SHADER,`precision highp float;varying vec2 l;uniform sampler2D F,L,S;uniform vec2 n,K;uniform vec4 A;uniform float r,o,s,w;
  vec2 k(vec2 q){vec2 p=n+A.xy*q.x+A.zw*q.y;return vec2((p.x-K.x)/K.y,p.y/${G.H}.);}
  void main(){vec2 q=(l-vec2(${X0}.,${Y0}.))/vec2(${X1-X0}.,${Y1-Y0}.);q.y*=.5;vec3 m=texture2D(S,q).rgb;
   if(r>.5){gl_FragColor=vec4(.012,.016,.022,m.b*o);return;}
   if(l.y>-60.)m.r=mix(m.r,texture2D(S,q+vec2(0.,.5)).r,w);float y=-150.+(l.y+300.)*.57;vec2 t=vec2(l.x+(y-l.y)*1.365,y);
   vec3 c=mix(texture2D(F,k(l)).rgb,texture2D(F,k(t)).rgb,m.g);
   c+=vec3(.20,.15,.09)*smoothstep(5.,0.,abs(l.y+277.))*.7;c*=s;
   gl_FragColor=vec4(c,m.r*o);}`));
  const Q=g.createProgram();g.attachShader(Q,sh(g.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a.x*2.-1.,1.-a.y*2.,0.,1.);}'));
  g.attachShader(Q,sh(g.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform sampler2D L;uniform vec4 R;uniform vec2 K;void main(){vec2 p=R.xy+v*R.zw;gl_FragColor=vec4(texture2D(L,vec2((p.x-K.x)/K.y,p.y/${G.H}.)).rgb,1.);}`));
  for(const p of[P,Q]){g.bindAttribLocation(p,0,'a');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p))}
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1,0,2,1,2]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  I.forEach((i,n)=>{g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,i);for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v)});
  const U={},u=(p,n)=>U[n+(p===P)]??=g.getUniformLocation(p,n);
  g.useProgram(Q);g.uniform1i(u(Q,'L'),1);g.uniform2f(u(Q,'K'),x0,cw);g.useProgram(P);g.uniform1i(u(P,'F'),0);g.uniform1i(u(P,'S'),2);g.uniform2f(u(P,'K'),x0,cw);
  g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);
  // vsi strešniki, od spodnje vrste navzgor, v vrsti od leve proti desni
  const vsi=[];for(let r=6;r>=0;r--)for(let k=-9;k<13;k++){const n=N(k,r),a=N(k+1,r),b=N(k,r-1),e1=[(a[0]-n[0])/300,(a[1]-n[1])/300],e2=[(b[0]-n[0]+237*e1[0])/-236,(b[1]-n[1]+237*e1[1])/-236];vsi.push({r,n,A:[...e1,...e2],x:n[0],y:n[1]})}
  const cl=x=>Math.max(0,Math.min(1,x));
  return{risi(p){const w=cv.clientWidth,h=cv.clientHeight,D=Math.min(ozka?2:1.25,devicePixelRatio),W=Math.round(w*D),H=Math.round(h*D);if(!w)return 0;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}g.viewport(0,0,W,H);
    const zu=1.06-.06*p,m=Math.max(w/cw,h/G.H)*zu,vw=w/m,vh=h/m,rx=x0+(cw-vw)*.5,ry=(G.H-vh)*.5,R=[rx,ry,vw,vh];
    const T=vsi.filter(t=>t.x-400<rx+vw&&t.x+320>rx&&t.y-300<ry+vh&&t.y+80>ry),c=p*(T.length+HK-1);
    g.useProgram(Q);g.uniform1i(u(Q,'L'),p<1?1:0);g.uniform4f(u(Q,'R'),...R);g.drawArrays(g.TRIANGLE_STRIP,0,4);
    g.useProgram(P);g.uniform4f(u(P,'R'),...R);
    const S=T.map((t,i)=>{const e=cl((c-i)/HK),z=1-(1-(1-e)**2.2);return{t,e,z}}).filter(s=>s.e>0);
    const plosca=(s,r,o,dx,dy,k,a,sv)=>{g.uniform2f(u(P,'n'),...s.t.n);g.uniform4f(u(P,'A'),...s.t.A);g.uniform2f(u(P,'d'),dx,dy);g.uniform2f(u(P,'z'),k*Math.cos(a),k*Math.sin(a));g.uniform1f(u(P,'r'),r);g.uniform1f(u(P,'o'),o);g.uniform1f(u(P,'s'),sv);g.uniform1f(u(P,'w'),cl(1-s.z*9));g.drawArrays(g.TRIANGLE_STRIP,0,6)};
    const v=z=>cl((1-z)*6);                                     // hitro postane viden
    const prvi=S.length-HK-Math.ceil(T.length/6)-4;           // senco rabijo samo strešniki na robu
    if(p<1)for(const[i,s]of S.entries())if(i>prvi)plosca(s,1,.62*v(s.z),14+120*s.z,-9-60*s.z,1+.05*s.z,0,1);      // sence na foliji in letvah
    if(p<1)for(const s of S)if(s.z<.002)plosca(s,0,1,0,0,1,0,1);
    for(const s of S)if(s.z>=.002){plosca(s,1,.5*v(s.z)*Math.min(1,s.z*5),18+90*s.z,-40*s.z,1+.05*s.z,0,1);plosca(s,0,v(s.z),46*s.z,-250*s.z,1+.07*s.z,.13*s.z,1+.22*s.z)}
    // katera vrsta se polaga: 0 letve, potem vrsta za vrsto
    const vr=[...new Set(T.map(t=>t.r))],z=S.filter(s=>s.e>.35).at(-1);return z?(vr.indexOf(z.t.r)+1)/vr.length:0}};
}
