// Mono Foley stem, sample-accurate at 30 frames per second.
const sr=48000,out=new Float32Array(752*1600)
let seed=1765
const noise=()=>((seed=Math.imul(seed,16807)>>>0)/2147483648-1)
function hit(frame,length,fn){
 const start=Math.round(frame*1600)
 for(let i=0;i<sr*length;i++){
  const u=i/(sr*length)
  out[start+i]+=fn(i/sr,u)*Math.min(1,(1-u)*20)
 }
}
function ping(f,hz,v,decay,bend=0){
 hit(f,decay*6,t=>v*Math.sin(6.283185*(hz*t+bend*(1-Math.exp(-50*t))))*Math.exp(-t/decay)*Math.min(1,t*1300))
}
function sweep(f,n,v,rate=.07){
 let lo=0,hi=0
 hit(f,n/30,(t,u)=>{
  lo+=(noise()-lo)*(rate*(.2+Math.sin(u*Math.PI)))
  hi+=(lo-hi)*rate*.22
  return (lo-hi)*v*Math.sin(Math.PI*u)**2
 })
}
function block(f,k,v){
 ping(f,107*k,.62*v,.053,1.6);ping(f,246*k,.27*v,.029,.4)
 ping(f+.35,592*k,.18*v,.017);ping(f+.7,1120*k,.08*v,.015)
 hit(f,.11,t=>noise()*v*.26*Math.exp(-46*t))
 hit(f+.78,.05,t=>noise()*v*.12*Math.exp(-115*t))
 sweep(f-6,6,v*.43,.16);sweep(f+1,6,v*.21,.29)
}
block(6,1.55,.48);block(11,1.19,.33)
sweep(72,81,.59,.024);sweep(89,47,.22,.11)
ping(146,386,.069,.23);ping(146,778,.024,.25);sweep(143,44,.14,.45)
for(let i=0;i<3;i++){
 ping(200+12*i,950+120*i,.08,.032)
 block(249+21*i,[.96,1.14,.83][i],1.13);ping(249+21*i,87+6*i,.28,.071,1.15);hit(249+21*i,.045,t=>noise()*.22*Math.exp(-96*t))
}
sweep(313,23,.42);sweep(345,36,.39,.22);block(379,1.45,.27)
sweep(402,26,.36)
for(const f of [435,441,447]){
 hit(f,.08,t=>noise()*.21*Math.exp(-49*t));ping(f,340,.23,.037,1)
}
for(const [i,f] of [515,587,640].entries()){
 block(f,1-.12*i,.69)
 ping(f,65-6*i,.53,.15,2.4)
 sweep(f,28,.83,.039)
 for(let j=0;j<30;j++){
  const u=(noise()+1)/2
  hit(f+u*21,.06,t=>noise()*.33*(1-u)*Math.exp(-t*110))
  ping(f+u*21,980+noise()*780,.059*(1-u),.017)
 }
}
sweep(696,49,.58,.055)
for(const h of [783,1568,2349,3560])ping(719,h,87/h,.22)
let peak=0
for(const v of out)peak=Math.max(peak,Math.abs(v))
const pcm=Buffer.alloc(out.length*2)
out.forEach((v,i)=>pcm.writeInt16LE(Math.round(23600*v/peak),i*2))
process.stdout.write(pcm)
