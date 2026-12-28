import test from 'node:test'
import assert from 'node:assert/strict'
import {row,speedAt,steering,hit} from './route.js'

test('routes remain passable at maximum speed',()=>{
  let prev=0
  for(let d=0;d<10000;){
    const {lane,blocked,next}=row(d,prev)
    assert(!blocked.includes(lane) && blocked.length>0)
    assert(Math.abs(lane-prev)<=1)
    const available=(next-d-5.2)/speedAt(next)
    assert(available> .3 + 6.2/9.7)
    prev=lane; d=next
  }
})
test('steering stops on center and clears nearby cars',()=>{
  let x=0
  for(let i=0;i<25;i++) x=steering(x,3.1,1/60)
  assert.equal(x,3.1)
  const car={length:1.82,width:.9}
  assert(!hit(x,0,car))
  assert(hit(.8,2,car))
  assert(!hit(0,-3,car))
})
