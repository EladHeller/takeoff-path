import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const {sin, cos, PI} = Math;
const V = p => new T.Vector3(...p);

export function createRider() {
  const root = new T.Group();
  const paint = new T.MeshStandardMaterial({vertexColors:true, roughness:.69});
  const black=0x222334, teal=0x0abdbd, mint=0x7ff4df, steel=0xcadce4, tan=0xb06542;
  const rose=0xff7b77, cuff=0xe94b60, skin=0xffbc94, hair=0x47212a, gold=0xffb531;
  // Bake the colored parts sharing each pivot into a single draw call.
  let parts=[];
  function add(geo, color, p, rotation) {
    if(geo.index) geo=geo.toNonIndexed();
    geo.deleteAttribute('uv');
    if(rotation) geo.applyQuaternion(rotation);
    geo.translate(...p);
    const c=new T.Color(color);
    const a=new Float32Array(geo.attributes.position.count*3);
    for(let i=0;i<a.length;i+=3) c.toArray(a,i);
    geo.setAttribute('color',new T.BufferAttribute(a,3));
    parts.push(geo);
  }
  function bake(parent=root,p=[0,0,0]) {
    const m=new T.Mesh(mergeGeometries(parts),paint);
    m.position.set(...p);
    m.castShadow=true;
    parent.add(m);
    parts=[];
    return m;
  }
  function oval(p,x,y,z,c,n=12) {
    add(new T.SphereGeometry(1,n,Math.max(5,n>>1)).scale(x,y,z),c,p);
  }
  function bar(a,b,r,c,end=r) {
    const v=V(b).sub(V(a));
    add(new T.CylinderGeometry(end,r,v.length(),9),c,V(a).lerp(V(b),.5).toArray(),
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
  }
  function curve(points,r,c,n=12) {
    add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(V)),n,r,7),c,[0,0,0]);
  }
  function hoop(p,r,w,c) {
    add(new T.TorusGeometry(r,w,7,40).rotateY(PI/2),c,p);
  }
  const sides=[-1,1];
  const wheels=sides.map(s=>{
    hoop([0,0,0],.302,.028,black);
    hoop([0,0,0],.286,.018,0xffe7bd);
    hoop([0,0,0],.266,.011,steel);
    for(let i=0;i<16;i++){
      const a=i*PI/8;
      bar([.032*(i%2?1:-1),0,0],[0,.266*sin(a),.266*cos(a)],.0028,steel);
    }
    bar([-.062,0,0],[.062,0,0],.033,steel);
    oval([0,.21,0],.01,.034,.014,gold);
    return bake(root,[0,.33,s*.54]);
  });
  const hub=[0,.32,.025];
  for (const s of sides) {
    bar([s*.047,.33,.54],[s*.033,.73,.161],.016,teal);
    bar([s*.047,.33,.54],hub,.018,teal);
    bar([s*.05,.33,-.54],[0,.73,-.405],.021,teal);
    bar([s*.06,.33,.54],[s*.045,.695,.58],.007,steel);
    curve([[0,.97,-.325],[s*.17,.975,-.34],[s*.26,1.01,-.31],[s*.302,1.01,-.19]],.014,steel);
    bar([s*.27,1.01,-.28],[s*.304,1.01,-.18],.023,tan);
    curve([[0,.695,s*.54],[0,.665,s*.69],[0,.57,s*.818],[0,.44,s*.883]],.021,teal);
    curve([[0,.695,s*.54],[0,.66,s*.405],[0,.587,s*.285]],.021,teal);
  }
  bar(hub,[0,.864,.204],.026,teal);
  bar([0,.774,.17],[0,.865,.204],.019,steel);
  oval([0,.859,.18],.12,.041,.125,black);
  bar([0,.61,-.445],[0,.968,-.324],.026,teal);
  curve([[0,.43,.06],[0,.408,-.087],[0,.487,-.22],[0,.746,-.4]],.038,teal);
  curve([[0,.56,.1],[0,.532,-.087],[0,.592,-.22],[0,.786,-.387]],.016,mint);
  hoop([.066,.32,.025],.097,.012,steel);
  bar([.065,.418,.025],[.065,.36,.54],.009,black);
  bar([.065,.222,.025],[.065,.30,.54],.009,black);
  oval([0,.587,.835],.046,.048,.024,0xff264b);
  oval([0,.606,.856],.025,.013,.008,0xffc2bc);
  oval([-.209,1.039,-.30],.039,.033,.039,gold);
  // Wicker basket and flowers
  bar([0,.759,-.562],[0,.956,-.562],.124,tan,.157);
  for(let i=0;i<6;i++) {
    add(new T.TorusGeometry(.125+i*.0066,.009,6,20).rotateX(PI/2),0xfac074,[0,.762+i*.038,-.562]);
  }
  for(let i=0;i<9;i++) {
    const a=i*2.4,x=.125*cos(a),z=-.562+.116*sin(a),y=.989+.041*sin(i*4);
    bar([x*.6,.886,-.56],[x,y,z],.008,0x39835c);
    for(let j=0;j<5;j++) oval([x+.028*sin(j*1.257),y,z+.028*cos(j*1.257)],.019,.019,.019,i%2?0xff6680:0xfff2dc,7);
    oval([x,y+.014,z],.018,.019,.018,gold,7);
  }
  bake();
  const pedals=sides.map(s=>{
    bar([s*.07,0,0],[s*.132,0,0],.018,steel);
    bar([s*.132,0,0],[s*.132,.152,0],.014,steel);
    return bake(root,hub);
  });
  const shoes=sides.map(()=>{
    oval([0,-.025,-.026],.051,.042,.115,0x171424);
    oval([0,-.049,-.028],.052,.017,.118,0xffdec6);
    bar([0,0,0],[0,.245,0],.036,black,.055);
    return bake();
  });

  // Tailor the hem around the bike, leaving space for the moving pedals.
  const skirt=new T.BufferGeometry(), vertices=[], indices=[];
  const rings=[[1.02,.128,.115,.102],[.91,.18,.155,.11],[.79,.206,.247,.058],[.66,.222,.30,.021],[.47,.257,.31,.018]];
  const N=64;
  rings.forEach(([y,w,d,z],k)=>{
    for(let i=0;i<N;i++){
      const a=i*2*PI/N, f=1+.014*k*cos(16*a);
      vertices.push(w*sin(a)*f,y+.012*k*cos(a),z+d*cos(a)*f);
      if(k) {
        const b=k*N+i,h=k*N+(i+1)%N;
        indices.push(b,h,b-N,h,h-N,b-N);
      }
    }
  });
  skirt.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  skirt.setIndex(indices);
  skirt.computeVertexNormals();
  add(skirt,0x27263c,[0,0,0]);
  const dress=bake();
  const upper=new T.Group();
  upper.position.set(0,1,.095);
  root.add(upper);
  // Torso, waistband and sleeves in seated local coordinates
  bar([0,-.018,0],[0,.257,-.078],.116,rose,.139);
  oval([0,.247,-.076],.166,.079,.108,rose);
  bar([0,-.04,.008],[0,.026,-.01],.143,black,.124);
  oval([0,-.002,-.132],.029,.021,.008,gold);
  bar([0,.244,-.079],[0,.375,-.108],.069,skin);
  for(const s of sides) {
    const shoulder=[s*.138,.244,-.071], elbow=[s*.223,.105,-.131], wrist=[s*.272,.035,-.294];
    oval(shoulder,.067,.068,.072,rose);
    bar(shoulder,elbow,.062,rose,.048);
    oval(elbow,.049,.049,.049,rose);
    bar(elbow,wrist,.049,rose,.037);
    bar(wrist,[s*.283,.026,-.311],.04,cuff);
    oval([s*.288,.019,-.326],.041,.038,.047,skin);
  }
  bake(upper);
  const head=new T.Group();
  head.position.set(0,.485,-.143);
  upper.add(head);
  oval([0,0,0],.182,.198,.177,skin,24);
  oval([0,.04,.055],.213,.218,.205,hair,20);
  oval([0,-.038,-.168],.018,.014,.016,skin);
  curve([[-.038,-.078,-.158],[0,-.09,-.157],[.038,-.078,-.158]],.005,0xa63747);
  for (const s of sides) {
    oval([s*.067,.002,-.162],.023,.031,.012,black);
    oval([s*.067-.006,.014,-.174],.008,.009,.005,0xffffff);
    oval([s*.107,-.045,-.138],.029,.013,.011,0xff8e7d);
    curve([[s*.041,.055,-.16],[s*.073,.063,-.153],[s*.097,.056,-.145]],.007,hair);
    curve([[0,.187,-.09],[s*.108,.153,-.104],[s*.169,.069,-.069],[s*.18,-.074,-.043],[s*.16,-.184,-.065],[s*.199,-.29,-.066]],.043,hair);
  }
  // Overlapping locks with changing wave phase and chestnut highlights
  for(let i=-5;i<=5;i++){
    const x=i*.037;
    const points=[[x*.3,.197,-.027],[x*.75,.155,.137],[x,.047,.213-i*i*.005]];
    for(let j=1;j<=6;j++) points.push([x+.015*sin(j*2+i),.05-j*(.076+.004*cos(i)),.226-i*i*.004+.017*sin(i+j*2)+.015*j]);
    curve(points,.046,[0x52262a,0x61302b,hair,0x54252a][(i+5)%4],22);
    oval(points.at(-1),.045,.064,.045,hair);
  }
  for(const s of sides) oval([s*.041,-.008,.27],.05,.042,.023,cuff);
  oval([0,-.008,.285],.025,.024,.017,gold);
  bake(head);
  let phase=0,time=0;
  function update(dt,speed,lean) {
    time+=dt;
    phase+=dt*speed*1.18;
    for(let i=0;i<2;i++) {
      wheels[i].rotation.x-=dt*speed/.33;
      const a=phase+i*PI;
      pedals[i].rotation.x=-a;
      shoes[i].position.set(sides[i]*.135,.391+.152*cos(a),.043-.152*sin(a));
      shoes[i].rotation.x=-.38+.28*sin(a);
    }
    upper.rotation.z=.038*sin(phase)-lean*.14;
    upper.position.y=1+.005*sin(phase*2)+.002*sin(time*2);
    head.rotation.y=-lean*.74+.036*sin(time*1.7);
    dress.rotation.z=-.026*sin(phase);
  }
  update(0,0,0);
  return {root,update};
}
