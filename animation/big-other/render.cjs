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
 const e=(a,b)=>ease((f-a)/(b-a)),z=e(70,155),M=e(699,743)
 c.drawImage(bg,0,0)
 c.save();c.translate(960,465)
 const pitch=46+10*z
 for(let i=-22;i<=22;i++) layer((i%5?.105:.19)*(1-.45*M),()=>{
   c.fillStyle=ink;c.fillRect(i*pitch,-600,1.25,1300);c.fillRect(-990,i*pitch,1990,1.25)
 })
 for(const x of [-1,1])for(const y of [-1,1])layer(.7,()=>{
   c.translate(x*862,y*389);c.fillStyle=red;c.fillRect(-10,-1,20,2);c.fillRect(-1,-10,2,20)
 })
 c.translate(-110*(1-z),24*(1-z))
 layer(1-e(97,140),()=>{
  c.scale(1.8+5.55*z,1.8+5.55*z)
  for(const [x,d] of letters)layer(e(-6+Math.abs(x)/45,8+Math.abs(x)/45),()=>{
    c.translate(x+Math.sign(x)*e(90,145)*140,-50+6*(1-e(0,18)))
    layer(.9*(1-e(12,29)),()=>{c.translate(2,2);path(d,red)})
    path(d,ink)
  })
 })
 const R=93.6+281.4*z,w=42+83*z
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
   c.scale(1-.13*M,1+.41*M)
   arc(235,5+2*M,red,-pi/2,-pi/2+2*pi*e(148,194))
   layer(M,()=>{
    arc(249,12,ink);arc(265,2,ink);dot(230,paper)
    for(let i=0;i<4;i++) layer(1,()=>{c.rotate(i*pi/2);c.translate(0,-258);path('M0 -17L9 0L0 17L-9 0Z',red)})
   })
 })
 A.forEach((a,i)=>{
  const t=f-[249,270,291][i]
  layer(e(192+i*12,205+i*12)*(1-e(405+i*3,424+i*3)),()=>{
    c.translate(Math.cos(a)*312.5,Math.sin(a)*312.5)
    dot(9,paper);dot(5,red)
    layer(1-e(249+i*21,254+i*21),()=>arc(20,1.8,paper))
    const k=1+.76*(1-ease((t+7)/7))-.09*Math.exp(-Math.max(0,t)/4)*Math.cos(Math.max(0,t)*.65)
    layer(ease((t+7)/6),()=>{
      c.scale(k,k);c.rotate(-.11*(1-ease((t+7)/8)))
      dot(56,red);arc(54,3,paper);arc(49,1,paper);sprite(icons[i],80)
    })
  })
 })
 if(f>=423) A.forEach((a,i)=>{
  const d=drops[i], fall=e(d,d+30), gap=e(434+i*6,471+i*6)
  const highlight=e(d-10,d)*(1-fall)
  layer(1-e(d+6,d+27),()=>{
    c.translate(Math.cos(a)*(gap*14+fall*108),Math.sin(a)*gap*14+fall*(i===0?-530:520))
    c.rotate((i===1?-1:1)*fall*.68)
    const l=a-pi/3+.014*gap,r=a+pi/3-.014*gap
    arc(312.5,125,ink,l,r)
    layer(highlight,()=>arc(312.5,125,red,l,r))
    layer(e(430,461),()=>{
     c.translate(Math.cos(a)*312.5,Math.sin(a)*312.5)
     c.fillStyle=paper
     for(let j=0;j<=i;j++)c.fillRect((j-i/2)*19-4,-24,8,48)
    })
  })
  layer(e(429+i*6,450+i*6)*(1-e(d,d+8)),()=>{
    c.rotate(a-pi/3);c.translate(gap*14,0);c.scale(e(429+i*6,455+i*6),1)
    path('M244 0L296 -12L290 1L332 -9L326 3L378 -2L323 12L326 1L280 12L287 -3Z',paper)
  })
  for(let j=0;j<26;j++)layer(e(d,d+5)*(1-e(d+10,d+28)),()=>{
   const u=clamp((f-d)/28),ang=a+Math.sin(j*57),r=310+Math.cos(j*11)*145*u
   c.translate(Math.cos(ang)*r,Math.sin(ang)*r+u*u*(220+j*9)*(i===0?-1:1))
   c.rotate(j+u*7);c.scale(.4+(j%6)*.21,.7);path('M-7 -8L10 0L0 13Z',j%3?ink:red)
  })
 })
 layer(e(313,336),()=>{
  const h=e(347,381),y=170-340*h
  c.translate(0,22*(1-e(313,340))+8)
  layer(1,()=>{c.beginPath();c.rect(-195,-195,390,y+195);c.clip();path(head,ink)})
  layer(1,()=>{c.beginPath();c.rect(-195,y,390,200-y);c.clip();sprite(shen,316)})
  layer(Math.sin(pi*h),()=>{c.fillStyle=red;c.fillRect(-164,y-2,328,4)})
 })
 layer(e(714,721)*(1-e(740,749)),()=>{
   c.beginPath();c.ellipse(0,0,196,320,0,0,2*pi);c.clip();c.rotate(.38)
   c.fillStyle='#fffdf7aa';const x=-360+720*e(714,749)
   c.fillRect(x,-400,43,800);c.fillRect(x+56,-400,9,800)
 })
 c.restore()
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
