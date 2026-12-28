import * as THREE from 'three';

// Blocks are made once, then recycled. A block has one opaque geometry batch,
// one strip of textured asphalt and one atlas of shop signs.
const LENGTH = 24, COUNT = 8;
const walls = [0xffca98, 0xffe3b7, 0xf29a7b, 0xffeee0, 0x8bcdc7, 0xffd276, 0xeda6a0];
const timbers = [0x287b80, 0x476c95, 0x6e9296, 0x409281, 0xa25747];
const stripes = [0xef5649, 0x159c98, 0xf9ad35, 0x427bb8, 0xcd5372];
const ivory = 0xfff2d7, glass = 0x284760, rail = 0x34495a;
const signs = ['GELATO', 'CAFFÈ', 'FIORI', 'PANINO', 'LIMONE', 'PIZZA', 'BIKE', 'MOKA'];
function texture(width, height, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d'));
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function createStreet(scene) {
  let seed = 33844;
  const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  const pick = items => items[Math.floor(random() * items.length)];
  const asphalt = texture(512, 1280, ctx => {
    ctx.fillStyle = '#687381';
    ctx.fillRect(0, 0, 512, 1280);
    for (let i = 0; i < 78000; i++) {
      ctx.fillStyle = i % 2 ? '#cde0f118' : '#17244822';
      ctx.fillRect(random()*512, random()*1280, 1 + random()*2, 1 + random()*2);
    }
    for (const side of [0, 1]) {
      ctx.save();
      ctx.translate(side*512, 0);
      ctx.scale(1-2*side, 1);
      const g = ctx.createLinearGradient(0, 0, 48, 0);
      g.addColorStop(0, '#14233970');
      g.addColorStop(1, '#14233900');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 48, 1280);
      ctx.fillStyle = '#fbecc8';
      ctx.fillRect(17, 0, 5, 1280);
      ctx.fillStyle = '#f8f4e8ce';
      for (let i = 0; i < 4; i++) ctx.fillRect(170, i*320+60, 6, 121);
      ctx.fillStyle = '#344353';
      ctx.fillRect(1, 410, 13, 40);
      ctx.fillStyle = '#566478';
      for (let i=0; i<7; i++) ctx.fillRect(2, 412+i*5, 11, 2);
      ctx.restore();
    }
  });
  const atlas = texture(512, 1024, ctx => {
    ctx.font = 'bold 88px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    signs.forEach((name, i) => {
      ctx.fillStyle = '#285163';
      ctx.fillRect(0, i*128, 512, 128);
      ctx.fillStyle = '#fff5d2';
      ctx.fillText(name, 256, i*128+68);
    });
  });

  const road = new THREE.PlaneGeometry(9.6, LENGTH).rotateX(-Math.PI/2);
  const asphaltMat = new THREE.MeshLambertMaterial({map:asphalt});
  const plaster = new THREE.MeshLambertMaterial({vertexColors:true});
  const signMat = new THREE.MeshLambertMaterial({map:atlas});
  const cube = new THREE.BoxGeometry();
  const leaf = new THREE.DodecahedronGeometry(.5, 0);
  const disc = new THREE.CircleGeometry(.5, 10).rotateX(-Math.PI/2);
  const color = new THREE.Color();
  function block(id) {
    const group = new THREE.Group();
    group.add(new THREE.Mesh(road, asphaltMat));
    const positions = [], normals = [], colors = [], indices = [];
    const signVertices = [], uv = [];
    let side;
    // Coordinates local to the pavement. Rotate both coordinates by 180°
    // on the opposite side so face winding and sign lettering stay intact.
    function part(shape, c, x, y, z, w, h, d, angle=0) {
      const p = shape.attributes.position, n = shape.attributes.normal;
      const offset = positions.length / 3;
      const cos = Math.cos(angle), sin = Math.sin(angle);
      color.setHex(c);
      for (let i = 0; i < p.count; i++) {
        const a = p.getX(i)*w, b = p.getY(i)*h;
        positions.push(side*(x+a*cos-b*sin), y+a*sin+b*cos, side*(z+p.getZ(i)*d));
        const nx = n.getX(i)/w, ny = n.getY(i)/h, nz = n.getZ(i)/d;
        const len = shape===cube ? Math.abs(nx+ny+nz) : Math.sqrt(nx*nx+ny*ny+nz*nz);
        normals.push(side*(nx*cos-ny*sin)/len, (nx*sin+ny*cos)/len, side*nz/len);
        colors.push(color.r, color.g, color.b);
      }
      if (shape.index) for (const i of shape.index.array) indices.push(i+offset);
      else for (let i=0; i<p.count; i++) indices.push(i+offset);
    }
    const box = (...a) => part(cube, ...a);
    const bush = (...a) => part(leaf, ...a);
    function building(x,z,width,style) {
      const wall = pick(walls), wood = pick(timbers), awning = pick(stripes);
      const levels = 2 + Math.floor(random()*3), roof = 3.9 + levels*2.86;
      box(wall,x+4,roof/2,z,8,roof,width);
      box(0xd49470,x+3.9,roof-.22,z,8.25,.24,width+.08);
      box(ivory,x+3.9,roof,z,8.5,.24,width+.22);
      box(wall,x+3,roof+.65,z+2,3,1.25,2.25);
      box(ivory,x+3,roof+1.32,z+2,3.25,.16,2.5);
      box(0xc78f73,x-.07,3.79,z,.2,.26,width);
      box(ivory,x-.12,3.97,z,.34,.19,width);
      for(let floor=0; floor<levels; floor++) {
        for(let i=-1; i<=1; i++) {
          const y=5.36+floor*2.86, a=z+i*width*.303;
          box(ivory,x-.05,y,a,.14,2.16,1.65);
          box(glass,x-.13,y,a,.08,1.92,1.43);
          box(0x6296ab,x-.18,y+.42,a,.04,.85,1.35);
          box(ivory,x-.21,y,a,.08,1.98,.07);
          box(ivory,x-.2,y-1.04,a,.52,.13,1.96);
          for (const s of [-1,1]) box(wood,x-.11,y,a+s*1.05,.2,1.96,.43);
          if ((i+floor+style)%2 === 0) {
            box(ivory,x-.52,y-1.11,a,1.22,.16,2.58);
            box(rail,x-1.07,y-.38,a,.085,.085,2.44);
            for(let j=-3; j<=3; j++) box(rail,x-1.07,y-.72,a+j*.4,.045,.71,.05);
            for(const s of [-1,1]) box(rail,x-.62,y-.38,a+s*1.2,.93,.075,.06);
            if (random()>.4) {
              box(0xb76543,x-1.13,y-.68,a,.36,.31,1.28);
              bush(0x559445,x-1.16,y-.5,a,.5,.41,1.55);
              bush(0xed5a77,x-1.2,y-.38,a+.21,.46,.32,.62);
            }
          }
        }
      }
      box(glass,x-.08,1.57,z,.18,2.8,width-.52);
      for(let j=-3;j<=3;j++) {
        const a=z+j*(width-.6)/6;
        box(wood,x-.21,1.51,a,.15,2.78,.12);
        if(j<3) box(0x487689,x-.18,2.1,a+(width-.6)/12,.035,1.38,(width-.6)/6-.16);
      }
      for(const s of [-1,1]) box(ivory,x-.2,1.94,z+s*(width/2-.25),.5,3.6,.54);
      for(let j=0;j<16;j++) {
        const a=z+(j-7.5)*(width-1)/16, c=j%2 ? ivory : awning;
        box(c,x-.92,2.79,a,1.89,.1,(width-1)/16,.29);
        box(c,x-1.8,2.42,a,.11,.23,(width-1)/16);
      }
      const v=1-style/8;
      for (const [u,t] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]) {
        signVertices.push(side*(x-.31),3.13+t*.62,side*(z+(u-.5)*2.48));
        uv.push(u,v-(1-t)*.125);
      }
    }
    function tree(x,z,cypress) {
      const h=3.2+random()*.85;
      // Staggered canopy and shade ellipses project away from the sunlight.
      part(disc,0xb9a690,x+.2*side,.167,z-.2*side,1.7,1,1.28);
      if (side<0 && !cypress) {
        part(disc,0xb9a690,5.51,.168,z+.89,1.38,1,1.98);
        part(disc,0x525e70,3.83,.006,z+1.57,2.86,1,3.37);
        part(disc,0x525e70,4.12,.006,z+.66,2.16,1,2.35);
      }
      box(0x82624a,x,h/2,z,.33,h,.34);
      if (cypress) {
        bush(0x317953,x,h-.1,z,2.22,5.25,2.22);
        bush(0x579341,x,h+1.25,z,1.82,4.5,1.82);
        return;
      }
      for(const s of [-1,1]) box(0x82624a,x+.34*s,h-.62,z,.2,1.47,.22,-.58*s);
      bush(0x398756,x,h,z,3.9,2.82,3.8);
      bush(0x62a642,x-.77,h+.37,z+.49,2.6,2.34,2.52);
      bush(0x8abc42,x+.21,h+1.1,z-.41,3.24,2.45,3.32);
      bush(0x9eca4c,x-.63,h+.63,z-1,2.3,1.88,2.18);
    }
    for (side of [-1,1]) {
      const k=(id*3+(side===1?0:4))%8;
      box(0xe3d0b8,8.9,.04,0,8.2,.24,LENGTH);
      for(let j=0; j<12; j++) {
        box(0xb5ab9f,7.1,.16,j*2-11,4.52,.005,.024);
        box(j%3 ? 0xf6ebd8 : 0xdacdb8,4.89,.085,j*2-11,.23,.18,1.975);
      }
      box(0xc8b19c,6.72,.16,0,.025,.005,LENGTH);
      box(0xc8b19c,8.55,.16,0,.025,.005,LENGTH);
      const mid=random()*3-1.5;
      building(9.43+random(),(mid-12)/2,12+mid,k);
      building(9.43+random(),(mid+12)/2,12-mid,(k+1)%8);
      tree(5.97,-7.7+random()*2,k%3===0);
      tree(6.16,4+random()*2,k===2 || k===5);
      const p = -1.23;
      part(disc,0xb7a48e,5.45+.16*side,.168,p-.1*side,.9,1,.61);
      box(rail,5.45,2.22,p,.12,4.25,.12);
      box(rail,5.45,.57,p,.23,.94,.23);
      box(rail,5.45,.24,p,.4,.21,.4);
      box(rail,5.45,4.27,p,.41,.13,.41);
      box(0xffebb3,5.45,4.59,p,.37,.55,.37);
      box(rail,5.45,4.9,p,.59,.09,.59);
      box(rail,5.45,5,p,.27,.12,.27);
      const b=9.65;
      box(0xb4a38d,6.66,.169,b,1.4,.01,2.58);
      for(const s of [-1,1]) box(rail,6.47,.4,b+s*.84,.67,.51,.12);
      for(let j=0;j<3;j++) {
        box(0xc6804e,6.23+j*.23,.68,b,.21,.1,2.37);
        box(0xc6804e,6.12,.8+j*.17,b,.09,.14,2.37);
      }
    }
    // A string of pennants between opposite balconies marks every other block.
    if (id%2===1) {
      side = 1;
      const sag = x => 5.65 + .019*x*x;
      for (let i=-12; i<12; i++) {
        const x = (i+.5)*.9;
        box(rail,x,sag(x),-1,.96,.03,.03,Math.atan(.038*x));
        const offset = positions.length / 3;
        positions.push(x-.33,sag(x-.33),-1, x,sag(x)-.7,-.92, x+.33,sag(x+.33),-1);
        color.setHex(stripes[(i+12+id)%stripes.length]);
        for(let j=0; j<3; j++) {
          normals.push(0,.11,.994);
          colors.push(color.r,color.g,color.b);
        }
        indices.push(offset,offset+1,offset+2,offset+2,offset+1,offset);
      }
    }
    const geometry = new THREE.BufferGeometry();
    const attr = (values, n=3) => new THREE.Float32BufferAttribute(values,n);
    geometry.setAttribute('position',attr(positions));
    geometry.setAttribute('normal',attr(normals));
    geometry.setAttribute('color',attr(colors));
    geometry.setIndex(indices);
    group.add(new THREE.Mesh(geometry,plaster));
    const lettering = new THREE.BufferGeometry();
    lettering.setAttribute('position',attr(signVertices));
    lettering.setAttribute('uv',attr(uv,2));
    lettering.computeVertexNormals();
    group.add(new THREE.Mesh(lettering,signMat));
    scene.add(group);
    return group;
  }
  const blocks = Array.from({length:COUNT},(_,i)=>block(i));
  for(const geo of [cube,leaf,disc]) geo.dispose();
  function update(distance) {
    const first = Math.floor((distance-16)/LENGTH);
    for(let i=0; i<COUNT; i++) {
      const index = first+i;
      const group = blocks[(index%COUNT+COUNT)%COUNT];
      group.position.z = -(index+.5)*LENGTH;
      group.visible = index*LENGTH-distance < 119;
    }
  }
  update(0);
  return update;
}
