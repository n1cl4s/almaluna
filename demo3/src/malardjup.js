// Interior strokes on the existing silhouette canvas. Red and alpha retain
// exactly the original mask; blue is a neutral material height/value channel.
export function maladYta(g,W,H,linjer,varv){
  g.save();g.globalCompositeOperation="source-atop";
  g.fillStyle="#ff8080";g.fillRect(0,0,W,H);
  g.lineCap="round";g.lineJoin="round";
  for(const {P,bredd,fas,sten} of linjer){
    const antal=sten?5:3;
    for(let i=0;i<antal;i++){
      const offset=(i/(antal-1)-.5)*.65;
      const Q=P.map(([x,y,w],j)=>{
        const a=P[Math.max(0,j-1)],b=P[Math.min(P.length-1,j+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;
        const s=(w??bredd)*(offset+.045*Math.sin(j*1.1+fas+i*2.7));
        return [x-dy/l*s,y+dx/l*s];
      });
      varv(()=>{
        g.strokeStyle=i%2?"#ff80bb":"#ff803d";
        g.lineWidth=Math.max(.7,bredd*(sten?.035:.055)*(1+.12*Math.sin(fas+i)));
        g.globalAlpha=sten?.78:.72;g.beginPath();g.moveTo(...Q[0]);
        for(let j=1;j<Q.length;j++)g.lineTo(...Q[j]);g.stroke();
      });
    }
  }
  g.restore();
}
// For procedural forest layers: stable, anisotropic wood/foliage detail.
// A footprint wash suppresses sub-pixel shimmer while retaining real texture.
export const DJUPSTRUKTUR = `vec2 pensel=p*vec2(23.,8.);
      float footprint=max(length(dFdx(pensel)),length(dFdy(pensel)));
      float kvist=brus(pensel+vec2(1.7*brus(p*7.),0.));
      float bladKorn=brus(p*vec2(15.,26.)+9.);
      float yta=(kvist*.65+bladKorn*.35-.5)*(1.-smoothstep(.2,.8,footprint));
      float inom=1.-smoothstep(-.075,.012,d);
      c*=1.+yta*.48*inom;`;
