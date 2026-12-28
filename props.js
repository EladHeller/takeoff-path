import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export function props() {
  const shape=new T.Shape();
  for(let i=0;i<10;i++) {
    const a=i*Math.PI/5, r=i%2?.176:.355;
    const x=Math.sin(a)*r, y=Math.cos(a)*r;
    if(i) shape.lineTo(x,y);
    else shape.moveTo(x,y);
  }
  shape.closePath();
  const coin=new T.ExtrudeGeometry(shape,{depth:.068,bevelThickness:.026,bevelSize:.018,bevelSegments:2});
  coin.translate(0,0,-.034);
  const star=new T.Mesh(coin,new T.MeshStandardMaterial({
    color:0xffc420,metalness:.25,roughness:.32,emissive:0xff8900,emissiveIntensity:.49
  }));

  const surface=new T.MeshStandardMaterial({vertexColors:true,roughness:.57});
  let parts=[];
  function part(g,c,x,y,z) {
    if(g.index) g=g.toNonIndexed();
    g.deleteAttribute('uv');
    const color=new T.Color(c), rgb=new Float32Array(3*g.attributes.position.count);
    for(let i=0;i<rgb.length;i+=3) color.toArray(rgb,i);
    g.setAttribute('color',new T.BufferAttribute(rgb,3));
    parts.push(g.translate(x,y,z));
  }
  function box(c,x,y,z,w,h,d,r=0,angle=0) {
    const g=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d);
    part(g.rotateZ(angle),c,x,y,z);
  }
  function finish(width,length) {
    const mesh=new T.Mesh(mergeGeometries(parts),surface);
    parts=[];
    return {mesh,width,length};
  }

  const white=0xfff8df, orange=0xff6019, dark=0x25324a, steel=0xb4ced4;
  const sides=[-1,1];
  function car(body) {
    box(body,0,.587,0,1.62,.77,3.35,.215);
    box(dark,0,.3,0,1.52,.18,3.4,.084);
    // Sloping windshield and upright rear window.
    const glass=new RoundedBoxGeometry(1.52,.71,2.10,2,.13);
    const p=glass.attributes.position;
    for(let i=0;i<p.count;i++) {
      const t=p.getY(i)/.71+.5;
      p.setX(i,p.getX(i)*(1-.16*t));
      p.setZ(i,p.getZ(i)*(1-.27*t)+.125*t);
    }
    glass.computeVertexNormals();
    part(glass,0x264663,0,1.13,.37);
    box(body,0,1.46,.50,1.26,.115,1.57,.055);
    box(body,0,1.445,1.316,1.29,.074,.157,.035);
    box(0xd8293a,0,1.44,1.396,.48,.039,.015);
    box(dark,0,.66,1.674,.646,.228,.034,.015);
    box(0xffc433,0,.66,1.697,.551,.142,.024,.012);
    box(dark,0,.56,-1.676,.72,.174,.032);
    box(steel,0,.798,1.67,.12,.072,.04,.019);
    for(const s of sides) {
      box(0x9f1a38,s*.591,.716,1.636,.385,.224,.095,.046);
      box(0xff3b3b,s*.595,.751,1.687,.314,.095,.022,.011);
      box(white,s*.527,.667,1.687,.136,.04,.023);
      box(white,s*.535,.72,-1.646,.407,.194,.085,.04);
      box(body,s*.858,1,-.453,.225,.142,.194,.068);
      box(steel,s*.871,1,-.358,.156,.089,.018);
      box(body,s*.69,1.18,.32,.058,.558,.085,0,-s*.175);
      box(steel,s*.811,.83,.166,.023,.037,.174);
      for(const end of sides) {
        part(new T.CylinderGeometry(.317,.317,.19,20).rotateZ(Math.PI/2),0x1d2232,s*.739,.317,end*1.058);
        part(new T.CylinderGeometry(.185,.185,.021,16).rotateZ(Math.PI/2),steel,s*.841,.317,end*1.058);
        part(new T.CylinderGeometry(.089,.089,.024,10).rotateZ(Math.PI/2),dark,s*.844,.317,end*1.058);
      }
    }
    return finish(.971,1.709);
  }
  function barrier() {
    for(const s of sides) {
      box(dark,s*.644,.067,0,.315,.134,.69,.033);
      box(white,s*.644,.493,0,.115,.867,.118);
      box(dark,s*.644,1,0,.107,.154,.115);
      part(new T.CylinderGeometry(.092,.092,.108,14).rotateX(Math.PI/2),0xffac0a,s*.644,1.084,0);
    }
    for(const y of [.389,.799]) {
      box(white,0,y,0,1.73,.291,.172,.023);
      for(let j=-2;j<=2;j++)
        box(orange,j*.325,y,0,.154,.25,.179,0,-.477);
    }
    return finish(.865,.345);
  }
  function cones() {
    for(const s of sides) {
      const x=s*.337;
      box(dark,x,.041,0,.574,.082,.574,.032);
      box(orange,x,.096,0,.515,.055,.515,.025);
      for(let i=0;i<5;i++) {
        const r=.216-i*.036;
        part(new T.CylinderGeometry(r-.036,r,.14,14,1,i<4),i%2?white:orange,x,.192+i*.14,0);
      }
    }
    return finish(.624,.287);
  }
  return {star,obstacles:[car(0xff5250),barrier(),cones(),car(0x3088de)]};
}
