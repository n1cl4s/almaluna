// Verkligheten bakom: köpcentrum, skog och minnen har glidit in i varandra.\n// Build-preview pipeline publishes the generated demo3 entry point.
import * as T from 'three';
import { kit, UT } from './mardkit.js';
import { Bygg, laga } from './bygge.js';

const SLUT = 126, LUFT = [[24, 31], [54, 62], [88, 96]];
export function verkligheten(scen) {
  const Q = kit(scen, { id: 'verkligheten', seed: 129, LUFT, SLUT, cp: [2, 31, 62, 96], natF: '#8ae8df', golvF: '#28334b', kantF: [1.2, 1.1, 1.8],
    golv: `vec2 p = vL.xz * vec2(.55, 1.2); float grid = max(abs(fract(p.x)-.5), abs(fract(p.y)-.5)); float n = h21(floor(p)); vec3 c = mix(vec3(.025,.045,.085), vec3(.10,.16,.22), n*.45); c += vec3(.08,.34,.36)*smoothstep(.48,.43,grid)*.24; c += vec3(.24,.12,.32)*exp(-abs(vL.z+4.)*.35)*.12; diffuseColor.rgb = c;`,
    lapp(b,a,c,y,djup) { if (!djup) return; for (let x=a;x<c;x+=8) { const w=Math.min(8,c-x); b(x).lada(w,.10,.14,'#53677a',3,laga(x+w/2,y-.02,2),.03); } }
  });
  const { v, b, nod, stjarnor, lampa, klar } = Q;
  Q.himmel(`void main(){ vec3 c=mix(vec3(.018,.035,.075),vec3(.12,.18,.27),u.y); c=mix(c,vec3(.30,.16,.34),smoothstep(.25,.9,u.y)*.45); gl_FragColor=vec4(c,1.); ${UT}}`);
  Q.lager(-28,`void main(){ vec2 p=w.xy; float id=floor(p.x/12.); float x=abs(fract(p.x/12.)-.5); float win=step(.31,x)*step(1.5,mod(floor(p.y/3.),3.)); vec3 c=mix(vec3(.025,.045,.08),vec3(.12,.17,.24),.5+.5*sin(id*2.)); c+=vec3(.08,.5,.56)*win*.16; gl_FragColor=vec4(c,1.); ${UT}}`);
  // Korridoren: gamla butiksskyltar och skogsstammar delar samma silhuett.
  const B = new Bygg(129);
  for (let i=0;i<9;i++) {
    const x=6+i*13, f=i%3===0?'#d18a58':i%3===1?'#4a8f83':'#8c78b5';
    B.lada(5.8,7.5,.28,'#263448',2,laga(x,3.8,-7),.08)
      .lada(4.9,.18,.08,f,4,laga(x,6.1,-6.8),.02);
    for (let k=0;k<3;k++) B.lada(.16,2.1,.12,k%2?'#6c9c8b':'#c6a16b',1,laga(x-1.6+k*1.6,2.4,-6.7),.03);
  }
  for(let i=0;i<13;i++){const x=10+i*9; B.ror(.12,.1,8,i%2?'#284c4c':'#34445c',1,laga(x,4,-13),8);}
  const mesh=new T.Mesh(B.geo(),v.sm); mesh.castShadow=true; scen.add(mesh);
  Q.fast(-4,24,0); Q.fast(31,54,0); Q.fast(62,88,0); Q.fast(96,SLUT+8,0);
  // Tre minnesrum. Varje rum har en tydlig hoppsekvens och ett tryggt checkpointgolv.
  for(const [x,y,c] of [[13,2.4,'#7ad8c8'],[19,4.2,'#ffd08a'],[37,2.8,'#ff9a82'],[44,5.0,'#8ad8ff'],[69,2.6,'#a8e8a8'],[76,4.5,'#c8a0ff'],[103,2.8,'#ffd08a'],[111,4.8,'#8ae8df']]){
    nod('minne',x,y,(P,L)=>{P.lada(3.2,.42,2.6,c,4,laga(0,0,0),.10).lada(2.2,.08,1.8,'#eaf6f0',6,laga(0,.25,0),.04);L.klot(.16,'#fff0c8',5,laga(0,.42,0),2);},{w:3.1,f:c,studs:12.4});
  }
  for(const x of [8,17,35,43,68,77,102,112]) lampa(x,7,-4,.18,'#8ae8df',x*.07);
  stjarnor('MINNE',[0,2,4,6,7]);
  const mål=v.port(SLUT-3,0,'#ffd23a','#8ae8df');
  const U = klar();
  Q.lampor();
  return U;
}
