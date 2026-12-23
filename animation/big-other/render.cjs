const {createCanvas,Path2D,loadImage}=require('@napi-rs/canvas')
const fs=require('node:fs'), {once}=require('node:events')
const W=1920,H=1080, ink='#1b1916',paper='#f4efe3',red='#a72b21',pi=Math.PI
const cv=createCanvas(W,H), c=cv.getContext('2d'),bg=createCanvas(W,H),b=bg.getContext('2d')
let seed=811
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
b.fillStyle=paper;b.fillRect(0,0,W,H)
const im=b.getImageData(0,0,W,H)
for(let i=0;i<im.data.length;i+=4){
 const n=(rand()+rand()-1)*12-((i/4%W-960)**2+(Math.floor(i/4/W)-540)**2)*0.000007
 for(let j=0;j<3;j++) im.data[i+j]+=n
}
b.putImageData(im,0,0)
b.fillStyle='#5f35231a'
for(let i=0;i<17000;i++) b.fillRect(rand()*W,rand()*H,rand()*3,rand()*1.5)
// Letterpress footer. Preserve a blank title-safe field above the rules.
const plate=createCanvas(W,H),g=plate.getContext('2d')
g.fillStyle=ink
for(let side of [-1,1]){
 b.save();b.translate(960,1042);b.scale(side,1)
 b.fillStyle=ink
 b.fillRect(37,-4,849,4);b.fillRect(51,4,835,1.7)
 b.fillRect(882,-28,4,28);b.fillRect(890,-43,1.7,48)
 b.fillRect(849,-12,25,4);b.fillRect(870,-24,4,14)
 b.fillStyle=red;b.fillRect(854,-24,10,10)
 for(let j=0;j<5;j++)b.fillRect(25+j*6,-5-j*2,3,10+j*2)
 b.restore()
}
b.save();b.translate(960,1041);b.rotate(Math.PI/4)
b.fillStyle=red;b.fillRect(-12,-12,24,24);b.fillStyle=paper;b.fillRect(-6,-6,12,12)
b.fillStyle=ink;b.fillRect(-3,-3,6,6);b.restore()
// Fixed flecks of missing ink in the print.
for(let j=0;j<44000;j++){
 g.fillStyle=j%4?'#f4efe325':'#f4efe36a'
 g.fillRect(rand()*W,rand()*H,rand()*3+.35,rand()*1.9+.2)
}
for(let j=0;j<16500;j++){
 const x=rand()*W,y=rand()*H
 b.fillStyle=j%3?'#31190714':'#58341025'
 b.fillRect(x,y,rand()*4,rand()*1.6)
}
const clamp=x=>Math.min(1,Math.max(0,x))
function ease(x){x=clamp(x);return x*x*x*(10+x*(-15+6*x))}
const layer=(a,fn)=>{if(a<=0)return;c.save();c.globalAlpha*=clamp(a);fn();c.restore()}
function arc(r,w,color,start=0,end=2*pi){
 if(end-start>=2*pi-1e-6){start=0;end=2*pi}
 c.beginPath();c.arc(0,0,r,start,end);c.lineWidth=w;c.strokeStyle=color;c.stroke()
}
function dot(r,col){c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,2*pi);c.fill()}
function path(d,col){c.fillStyle=col;c.fill(new Path2D(d),'evenodd')}
function sprite(img,size){c.drawImage(img,-size/2,-size/2,size,size)}
// Geometric title, drawn as outlines so there is no font substitution.
const letters=[
 [-339,'M0 0H55C97 0 98 38 79 48C105 57 97 100 58 100H0ZM24 20V40H51C68 40 68 20 51 20ZM24 59V80H54C73 80 73 59 54 59Z'],
 [-233,'M0 0H24V100H0Z'],
 [-196,'M101 44H51V63H75C67 87 24 85 24 50C24 22 56 11 73 32L97 25C76 -17 0 -10 0 50C0 120 108 121 101 44Z'],
 [62,'M0 0H87V22H56V100H31V22H0Z'],
 [160,'M0 0H24V38H66V0H90V100H66V60H24V100H0Z'],
 [267,'M0 0H76V21H24V39H70V60H24V79H77V100H0Z'],
 [358,'M0 0H48C97 0 100 53 70 64L94 100H65L45 68H24V100H0ZM24 21V47H48C68 47 68 21 48 21Z']
]
const head='M-106 137L-99 109Q-94 100 -51 88L-44 53C-135 -63 -44 -153 45 -117Q89 -98 86 -43L103 -12Q107 -5 89 -3L87 7L82 12L86 17L80 22Q80 47 67 47L31 44L29 82Q97 99 103 113L109 137Z'
let shen,icons
function frame(f){
 const e=(a,b)=>ease((f-a)/(b-a)),z=.72*e(67,164)+.28*e(52,179),M=e(699,743)
 c.drawImage(bg,0,0)
 c.save();c.translate(960,460)
 const pitch=49+7*z
 for(let i=-22;i<=22;i++) layer((i%5?.071:.125)*(1-.45*M),()=>{
   c.fillStyle=ink;c.fillRect(i*pitch,-520,1.35,935);if(i*pitch<415)c.fillRect(-990,i*pitch,1990,1.35)
 })
 for(const x of [-1,1])for(const y of [-1,1])layer(.7,()=>{
   c.translate(x*883,y*388);c.fillStyle=red;c.fillRect(-10,-1,20,2);c.fillRect(-1,-10,2,20)
 })
 c.translate(-110*(1-z),24*(1-z))
 layer(1-e(97,140),()=>{
  c.scale(1.8+6.05*z,1.8+6.05*z)
  for(const [x,d] of letters)layer(e(-6+Math.abs(x)/45,8+Math.abs(x)/45),()=>{
    c.translate(x+Math.sign(x)*e(90,145)*104,-50+6*(1-e(0,18)))
    layer(.9*(1-e(12,29)),()=>{c.translate(2,2);path(d,red)})
    path(d,ink)
  })
 })
 const R=93.6+314.4*z,w=42+142*z
 if(f<423){
  layer(1-e(22,43),()=>{c.translate(4,4);arc(R-w/2,w,red)})
  arc(R-w/2,w,ink)
 }
 layer(e(134,185)*(1-e(420,465)),()=>{
   arc(R+15,2,ink,-pi/2,-pi/2+2*pi*e(134,185))
   for(let i=0;i<60;i++)layer(e(143+i*.8,155+i*.8),()=>{
    c.rotate(i*pi/30);c.fillStyle=i%5?ink:red;c.fillRect(-1,-R-15,2,i%5?-6:-16)
   })
 })
 const A=[-pi/2,pi/6,5*pi/6],drops=[515,587,640]
 // Red contour survives all three breaks and becomes the mirror.
 layer(e(148,194),()=>{
   c.scale(1-.04*M,1+.53*M)
   arc(210,5+2*M,red,-pi/2,-pi/2+2*pi*e(148,194))
   layer(M,()=>{
    arc(222,12,ink);arc(237,2,ink);dot(204,paper)
    for(let i=0;i<4;i++) layer(1,()=>{c.rotate(i*pi/2);c.translate(0,-230);path('M0 -17L9 0L0 17L-9 0Z',red)})
   })
 })
 A.forEach((a,i)=>{
  const t=f-[249,270,291][i]
  layer(e(192+i*12,205+i*12)*(1-e(405+i*3,424+i*3)),()=>{
    c.translate(Math.cos(a)*316,Math.sin(a)*316)
    dot(13,paper);dot(7,red)
    layer(1-e(249+i*21,254+i*21),()=>arc(28,2.4,paper))
    const k=t<0 ? 1.74-.86*clamp((t+9)/9)**2 : 1-.12*Math.exp(-t/3.7)*Math.cos(t*.72)
    if(t>=0)layer(.82*(1-ease(t/10)),()=>arc(81+34*ease(t/10),3,paper))
    layer(ease((t+9)/7),()=>{
      c.scale(k,k);c.rotate(-.11*(1-ease((t+7)/8)))
      dot(87,red);arc(85,4,paper);arc(78,1.8,paper);sprite(icons[i],137)
    })
  })
 })
 if(f>=423) layer(1,()=>{c.beginPath();c.rect(-950,-460,1900,910);c.clip(); A.forEach((a,i)=>{
  const d=drops[i], fall=e(d,d+30), gap=e(434+i*6,471+i*6)
  const highlight=e(d-10,d)*(1-fall)
  layer(1-e(d+3,d+19),()=>{
    c.translate(Math.cos(a)*(gap*14+fall*108),Math.sin(a)*gap*14+fall*(i===0?-530:520))
    c.rotate((i===1?-1:1)*fall*.68)
    const l=a-pi/3+.014*gap,r=a+pi/3-.014*gap
    arc(316,184,ink,l,r)
    layer(highlight,()=>arc(316,184,red,l,r))
    layer(e(430,461),()=>{
     c.translate(Math.cos(a)*316,Math.sin(a)*316)
     c.fillStyle=paper
     for(let j=0;j<=i;j++)c.fillRect((j-i/2)*19-4,-24,8,48)
    })
  })
  layer(e(429+i*6,450+i*6)*(1-e(d,d+8)),()=>{
    c.rotate(a-pi/3);c.translate(gap*14,0);c.scale(e(429+i*6,455+i*6),1)
    path('M217 0L296 -12L290 1L332 -9L326 3L417 -2L323 12L326 1L280 12L287 -3Z',paper)
  })
  for(let j=0;j<26;j++)layer(e(d,d+5)*(1-e(d+6,d+19)),()=>{
   const u=clamp((f-d)/28),ang=a+Math.sin(j*57),r=310+Math.cos(j*11)*145*u
   c.translate(Math.cos(ang)*r,Math.sin(ang)*r+u*u*(220+j*9)*(i===0?-1:1))
   c.rotate(j+u*7);c.scale(.4+(j%6)*.21,.7);path('M-7 -8L10 0L0 13Z',j%3?ink:red)
  })
 })
 })
 layer(e(313,336),()=>{
  const h=e(347,381),y=183-366*h
  c.translate(0,22*(1-e(313,340))+8)
  layer(1,()=>{c.beginPath();c.rect(-195,-195,390,y+195);c.clip();path(head,ink)})
  layer(1,()=>{c.beginPath();c.rect(-195,y,390,200-y);c.clip();sprite(shen,332)})
  layer(Math.sin(pi*h),()=>{c.fillStyle=red;c.fillRect(-164,y-2,328,4)})
 })
 layer(e(714,721)*(1-e(740,749)),()=>{
   c.beginPath();c.ellipse(0,0,196,320,0,0,2*pi);c.clip();c.rotate(.38)
   c.fillStyle='#fffdf7aa';const x=-360+720*e(714,749)
   c.fillRect(x,-400,43,800);c.fillRect(x+56,-400,9,800)
 })
 c.restore()
 c.drawImage(plate,0,0)
}
async function run(){
 const root='assets/png/b-print-v3/'
 ;[shen,...icons]=await Promise.all(['portraits/shen-buyi-qipao-icon',...['law','social-rules','language'].map(x=>'symbols/'+x+'-paper')].map(x=>loadImage(root+x+'.png')))
 if(process.argv.includes('--proof')){
   const board=createCanvas(1440,1080)
   ;[40,109,172,235,307,342,394,484,570,623,683,751].forEach((f,i)=>{
     frame(f);board.getContext('2d').drawImage(cv,i%3*480,Math.floor(i/3)*270,480,270)
   })
   fs.writeFileSync('renders/proof.jpg',board.toBuffer('image/jpeg',94));return
 }
 for(let f=0;f<752;f++){
  frame(f)
  if(!process.stdout.write(cv.data()))await once(process.stdout,'drain')
 }
}
run().catch(err=>{console.error(err);process.exitCode=1})
