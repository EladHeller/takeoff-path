// Every row has a star trail in a free lane. Even at top speed there is
// time for two steering inputs between the ends of successive vehicles.
export function row(distance, previous, random=Math.random) {
  const lane=previous===0 ? (random()<.5?-1:1) : 0
  const blocked=[-1,0,1].filter(x=>x!==lane)
  if(random()<.5)blocked.reverse()
  if(distance<120 || random()>.68)blocked.pop()
  const next=distance+Math.max(21,29-distance*.009)+random()*3
  return {lane,blocked,next}
}

export const speedAt=d=>Math.min(15,7.5+d*.009)
export const steering=(x,target,dt)=>x+Math.sign(target-x)*Math.min(Math.abs(target-x),dt*9.7)
export const hit=(dx,dz,prop)=>Math.abs(dx)<prop.width+.23 && Math.abs(dz)<prop.length+.71
