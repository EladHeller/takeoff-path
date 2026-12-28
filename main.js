import * as T from 'three'
import {createRider} from './rider.js'
import {createStreet} from './street.js'
import {props} from './props.js'
import {row,speedAt,steering,hit} from './route.js'

const $=s=>document.querySelector(s)
const canvas=$('#view')
if(!canvas.getContext('webgl2',{antialias:true,alpha:false})){
  $('#start span').textContent='נדרש WebGL 2'
  $('#intro p').textContent='יש להפעיל האצת חומרה בדפדפן ולרענן את הדף'
  throw new Error('WebGL 2 unavailable')
}
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
const scene=new T.Scene(), camera=new T.PerspectiveCamera(50,1,.07,190)
scene.background=new T.Color(0x8cdcff)
scene.fog=new T.Fog(0xfff4e3,25,115)
const sun=new T.DirectionalLight(0xffedd5,2)
sun.position.set(-5,9,4)
scene.add(sun,new T.HemisphereLight(0xfffaff,0xffe1dd,1.9))
const sky=new T.Mesh(new T.SphereGeometry(162,32,20),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:'varying float h; void main(){h=position.y/162.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying float h; void main(){gl_FragColor=vec4(mix(vec3(1.,.89,.76),vec3(.11,.62,1.),smoothstep(-.06,.42,h)),1.);
  #include <colorspace_fragment>
  }`
}))
scene.add(sky)
const rider=createRider(), street=createStreet(scene), {star,obstacles}=props()
scene.add(rider.root)
const shadowGeo=new T.CircleGeometry(1,24),shadowMat=new T.MeshBasicMaterial({color:0x18203c,transparent:true,depthWrite:false,opacity:.38})
function shadow(w,l){
  const mesh=new T.Mesh(shadowGeo,shadowMat)
  mesh.rotation.x=-Math.PI/2
  mesh.scale.set(w,l,1)
  mesh.position.set(.09,.029,.035)
  scene.add(mesh)
  return mesh
}
const contact=shadow(.42,1.02)
const objects=[], pool=[]
function place(type,lane,d){
  const isStar=type===-1, spec=isStar?null:obstacles[type]
  let obj=pool.find(o=>o.type===type&&!o.active)
  if(!obj){
    const mesh=(isStar?star:spec.mesh).clone()
    scene.add(mesh)
    obj={mesh,type,spec,base:isStar?null:shadow(spec.width*1.18,spec.length*1.27+.15)}
    pool.push(obj)
  }
  obj.active=obj.mesh.visible=true
  obj.d=d
  obj.mesh.position.set(lane*3.1,isStar?.88:0,-d)
  if(obj.base){
    obj.base.visible=true
    obj.base.position.set(lane*3.1+.08,.028,-d)
  }
  objects.push(obj)
}
function remove(i){
  const obj=objects[i]
  obj.active=obj.mesh.visible=false
  if(obj.base)obj.base.visible=false
  objects.splice(i,1)
}

let mode='home',distance=0,stars=0,record=0,elapsed=0,next=32,safe=0,lane=0,x=0,lean=0,camX=0
let sound=true,audio
try{record=Number(localStorage.cycleBest)||0;sound=localStorage.cycleAudio!=='off'}catch{}
$('#record').textContent=record
function tone(hz,end,duration){
  if(!audio||!sound)return
  const o=audio.createOscillator(), g=audio.createGain(), t=audio.currentTime
  o.frequency.setValueAtTime(hz,t)
  o.frequency.exponentialRampToValueAtTime(end,t+duration)
  g.gain.setValueAtTime(.09,t)
  g.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.connect(g).connect(audio.destination)
  o.start();o.stop(t+duration)
}
function unlock(){
  if(sound&&window.AudioContext){
    audio??=new AudioContext()
    if(audio.state==='suspended')audio.resume().catch(()=>{})
  }
}
function setMode(value){
  mode=document.body.dataset.mode=value
  if(value==='pause'||value==='over'){
    $('h2').textContent=value==='pause'?'הפסקה קטנה':distance>=record+1?'שיא חדש!':'סוף הרכיבה'
    $('#result').textContent=Math.floor(distance)+' מטרים · '+stars+' כוכבים'
    $('#resume').textContent=value==='pause'?'להמשיך':'שוב לדרך'
    $('#resume').focus({preventScroll:true})
  }
}
function reset(){
  while(objects.length)remove(objects.length-1)
  distance=stars=lane=x=lean=camX=safe=elapsed=0
  next=32
  $('#meters').textContent=$('#count').textContent='0'
  street(0)
}
function start(){
  unlock()
  reset()
  setMode('play')
  for(let d=7;d<=16;d+=3)place(-1,0,d)
  tone(390,880,.18)
}
function pause(){
  if(mode==='play')setMode('pause')
  else if(mode==='pause')setMode('play')
}
function steer(step){
  if(mode==='play')lane=T.MathUtils.clamp(lane+step,-1,1)
}
$('#sound').setAttribute('aria-pressed',sound)
$('#sound').onclick=()=>{
  sound=!sound
  $('#sound').setAttribute('aria-pressed',sound)
  try{localStorage.cycleAudio=sound?'on':'off'}catch{}
  unlock();tone(600,950,.18)
}
$('#pause').onclick=pause
$('#start').onclick=start
$('#resume').onclick=()=>mode==='over'?start():pause()
$('#home').onclick=()=>{reset();setMode('home')}
window.addEventListener('keydown',e=>{
  if(e.repeat)return
  if(e.code==='Escape'||e.code==='KeyP')pause()
  if(e.code==='Space'||e.code==='Enter'){
    if(e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return
    e.preventDefault()
    if(mode==='home'||mode==='over')start()
    else pause()
  }
  if(['ArrowLeft','KeyA'].includes(e.code))steer(-1)
  if(['ArrowRight','KeyD'].includes(e.code))steer(1)
})
for(const btn of document.querySelectorAll('[data-step]'))btn.onclick=()=>steer(+btn.dataset.step)
let swipe=null
canvas.onpointerdown=e=>{swipe=e.clientX;canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{
  if(swipe!==null&&Math.abs(e.clientX-swipe)>26){
    steer(Math.sign(e.clientX-swipe))
    swipe=null
  }
}
canvas.onpointercancel=canvas.onpointerup=()=>{swipe=null}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()})
window.addEventListener('blur',()=>{if(mode==='play')pause()})

function play(dt){
  const speed=speedAt(distance)
  distance+=speed*dt
  street(distance)
  const target=lane*3.1
  lean=T.MathUtils.damp(lean,.27*T.MathUtils.clamp((target-x)*1.6,-1,1),12,dt)
  x=steering(x,target,dt)
  camX=T.MathUtils.damp(camX,x*.74,5,dt)
  while(next<distance+106){
    const route=row(next,safe)
    safe=route.lane
    for(const l of (next===32?[0]:route.blocked))place(Math.floor(Math.random()*obstacles.length),l,next)
    for(let n=-1;n<=1;n++)place(-1,safe,next+3*n)
    next=route.next
  }
  for(let i=objects.length-1;i>=0;i--){
    const {mesh,spec,d}=objects[i]
    const dz=d-distance,dx=x-mesh.position.x
    if(dz< -6){remove(i);continue}
    if(!spec){
      mesh.rotation.y=Math.sin(elapsed*3+d)*.72
      mesh.position.y=.89+.085*Math.sin(elapsed*5+d)
      if(Math.abs(dx)<.82&&Math.abs(dz)<.85){
        remove(i)
        $('#count').textContent=++stars
        $('#stats svg').animate([{transform:'scale(1.65)'},{transform:'scale(1)'}],230)
        tone(900,1640,.22)
      }
    }else if(hit(dx,dz,spec)){
      tone(180,40,.44)
      setMode('over')
      record=Math.max(record,Math.floor(distance))
      $('#record').textContent=record
      try{localStorage.cycleBest=record}catch{}
      break
    }
  }
  $('#meters').textContent=Math.floor(distance)
  rider.update(dt,speed,lean)
}
let scale,small
function resize(){
  camera.aspect=innerWidth/innerHeight
  small=camera.aspect<.8
  scale=Math.min(devicePixelRatio,1.8,Math.sqrt(2100000/(innerWidth*innerHeight)))
  renderer.setPixelRatio(scale)
  renderer.setSize(innerWidth,innerHeight,false)
}
window.addEventListener('resize',resize)
resize()
function draw(){
  const home=mode==='home'
  camera.fov=home?(small?48:40):small?68:54
  camera.updateProjectionMatrix()
  if(home){
    const offset=small?0:Math.min(1.8,camera.aspect*.69)
    camera.position.set(offset,small?1.23:1.12,small?4.35:3.56)
    camera.lookAt(offset,small?1.13:.9,0)
    rider.root.rotation.set(0,-2.22+.055*Math.sin(elapsed*.65),0)
  }else{
    const back=small?6.6:4.85
    camera.position.set(camX,small?3.6:2.75,back-distance)
    camera.lookAt(camX*.89,.94,-distance-4.7)
    rider.root.rotation.set(0,-lean*1.1,-lean)
  }
  rider.root.position.set(x,0,-distance)
  contact.position.set(x+.08,.03,-distance)
  contact.rotation.z=rider.root.rotation.y
  sky.position.copy(camera.position)
  renderer.render(scene,camera)
}
let last=performance.now(),slow=0
function frame(now){
  const delta=(now-last)/1000
  last=now
  const dt=Math.min(.06,delta)
  if(mode==='home'||mode==='play'){
    elapsed+=dt
    if(mode==='play')play(dt)
    else rider.update(dt,0,0)
    slow=delta>.027?slow+1:Math.max(0,slow-1)
    if(slow>28&&scale>.7){
      scale=Math.max(.7,scale*.8)
      renderer.setPixelRatio(scale)
      slow=0
    }
    draw()
  }
  requestAnimationFrame(frame)
}
window.addEventListener('resize',draw)
draw()
$('#start span').textContent='יוצאים לדרך'
$('#start').disabled=false
requestAnimationFrame(frame)
