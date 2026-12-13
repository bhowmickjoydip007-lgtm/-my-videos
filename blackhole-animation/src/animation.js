const {createCanvas}=require('canvas');const {spawn,execSync}=require('child_process');
const W=+process.env.W||1280,H=+process.env.H||720,FPS=30,DUR=+process.env.DUR||5,N=FPS*DUR;
const OUT=process.env.OUT||'blackhole-v3.mp4',ONLY=process.env.ONLY;
let s=12345;const rnd=()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
const BW=Math.round(W*1.3),BH=Math.round(H*1.3);
const bg=createCanvas(BW,BH),b=bg.getContext('2d');b.fillStyle='#02010a';b.fillRect(0,0,BW,BH);
const pal=['120,60,200','40,100,255','255,120,40','200,60,160'];
for(let i=0;i<16;i++){const x=rnd()*BW,y=rnd()*BH,r=BW*(0.15+rnd()*0.3),c=pal[i%4];
const g=b.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${c},0.14)`);g.addColorStop(1,`rgba(${c},0)`);b.fillStyle=g;b.fillRect(0,0,BW,BH);}
function stars(ctx,w,h,n,rmin,rmax){for(let i=0;i<n;i++){const x=rnd()*w,y=rnd()*h,r=rmin+rnd()*(rmax-rmin);
ctx.fillStyle=`hsla(${[210,35,280,50,190][i%5]},90%,${70+rnd()*25}%,${0.4+rnd()*0.6})`;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();}}
stars(b,BW,BH,2600,0.4,1.5);
const fg=createCanvas(BW,BH),f=fg.getContext('2d');stars(f,BW,BH,260,0.9,2.4);
const rs=H*0.13,rin=rs*1.35,rout=rs*4.6;
const NR=90,NS=260,tilt=0.24;
const ph=[];for(let i=0;i<NR;i++){ph.push([rnd()*6.28,rnd()*6.28,rnd()*6.28]);}
function ringColor(u,l){const h=52-38*u,li=(96-48*u)*l;return `hsl(${h},100%,${Math.max(8,li*0.82)}%)`;}
function gas(i,a,t,u){const w=2.4*Math.pow(rin/(rin+(rout-rin)*u),1.5);const aa=a-w*t;const p=ph[i];
return 0.55+0.25*Math.sin(aa*3+p[0])+0.15*Math.sin(aa*7+p[1])+0.1*Math.sin(aa*13+p[2]);}
const P=[];for(let i=0;i<2500;i++){const u=Math.pow(rnd(),1.4);P.push({u,r:rin+(rout-rin)*u,a:rnd()*6.283,w:2.4*Math.pow(rin/(rin+(rout-rin)*u),1.5),sz:0.7+rnd()*1.6});}
function drawDisk(c,t,half){
c.globalCompositeOperation='lighter';c.lineCap='round';
for(let i=0;i<NR;i++){const u=i/(NR-1),r=rin+(rout-rin)*u;
for(let k=0;k<NS;k++){const a0=k/NS*6.2832,a1=(k+2.4)/NS*6.2832,am=(a0+a1)/2;
const sn=Math.sin(am);const isBack=sn<0;if((half==='back')!==isBack)continue;
const dop=0.5+0.5*Math.cos(am+0.7);const g=gas(i,am,t,u);
const al=Math.min(1,(0.85-0.45*u)*g*(0.45+dop)*(half==='back'?0.065:0.13));
c.strokeStyle=ringColor(u,0.55+0.6*dop);c.globalAlpha=al;c.lineWidth=(rout-rin)/NR*3.2;
c.beginPath();
if(half==='front'){c.ellipse(0,0,r,r*tilt,0,a0,a1);c.stroke();}
else{const rl=rs*(1.08+0.85*u);c.arc(0,0,rl,a0,a1);c.stroke();
c.globalAlpha=al*0.28;c.beginPath();c.arc(0,0,rs*(1.05+0.5*u),Math.PI-a1,Math.PI-a0);c.stroke();
c.beginPath();c.ellipse(0,0,r,r*tilt,0,a0,a1);c.globalAlpha=al;c.stroke();}}}
c.globalAlpha=1;
for(const p of P){const a=p.a+p.w*t,sn=Math.sin(a),cs=Math.cos(a);const isBack=sn<0;if((half==='back')!==isBack)continue;
const dop=0.5+0.5*Math.cos(a+0.7);c.globalAlpha=(0.9-0.5*p.u)*dop;c.fillStyle=ringColor(p.u,1.1);
c.fillRect(p.r*cs,p.r*sn*tilt,p.sz,p.sz);}
c.globalAlpha=1;}
const cv=createCanvas(W,H),c=cv.getContext('2d');
function frame(n){const t=n/FPS,k=t/DUR;
c.globalCompositeOperation='source-over';c.fillStyle='#000';c.fillRect(0,0,W,H);
c.drawImage(bg,-(BW-W)/2-30*k,-(BH-H)/2+12*k);
c.globalAlpha=0.9;c.drawImage(fg,-(BW-W)/2-90*k,-(BH-H)/2+30*k);c.globalAlpha=1;
c.save();c.translate(W/2,H/2);const z=1+0.25*k;c.scale(z,z);c.rotate(-0.10+0.04*Math.sin(t*0.5));
c.globalCompositeOperation='lighter';
const gl=c.createRadialGradient(0,0,rs,0,0,rs*6);gl.addColorStop(0,'rgba(255,150,40,0.42)');gl.addColorStop(0.35,'rgba(255,90,20,0.16)');gl.addColorStop(1,'rgba(255,60,10,0)');
c.fillStyle=gl;c.beginPath();c.arc(0,0,rs*6,0,7);c.fill();
drawDisk(c,t,'back');
c.globalCompositeOperation='source-over';c.fillStyle='#000';c.beginPath();c.arc(0,0,rs,0,7);c.fill();
c.globalCompositeOperation='lighter';
c.strokeStyle='rgba(255,170,60,0.3)';c.lineWidth=rs*0.16;c.beginPath();c.arc(0,0,rs*1.04,0,7);c.stroke();
c.strokeStyle='rgba(255,240,200,0.95)';c.lineWidth=rs*0.035;c.beginPath();c.arc(0,0,rs*1.01,0,7);c.stroke();
drawDisk(c,t,'front');
c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over';
const v=c.createRadialGradient(W/2,H/2,H*0.45,W/2,H/2,H*1.0);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,10,0.55)');c.fillStyle=v;c.fillRect(0,0,W,H);}
if(ONLY){for(const n of ONLY.split(',')){frame(+n);require('fs').writeFileSync('t_'+n+'.png',cv.toBuffer('image/png'));}process.exit(0);}
const ff=spawn('ffmpeg',['-loglevel','error','-f','rawvideo','-pix_fmt','bgra','-s',W+'x'+H,'-r',String(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-y',OUT],{stdio:['pipe','inherit','inherit']});
ff.on('close',code=>{if(code){console.error('FFMPEG FAILED',code);process.exit(1);}
console.log('DONE',OUT);console.log(execSync(`ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,duration -of default=nw=1 ${OUT}; ls -la ${OUT}`).toString());});
(async()=>{for(let n=0;n<N;n++){frame(n);const buf=cv.toBuffer('raw');if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(n%30==0)console.log('frame',n,'/',N);}ff.stdin.end();})();
