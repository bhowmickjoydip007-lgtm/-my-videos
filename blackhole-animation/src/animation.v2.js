const {createCanvas}=require('canvas');const {spawn,execSync}=require('child_process');
const W=+process.env.W||1280,H=+process.env.H||720,FPS=30,DUR=+process.env.DUR||5,N=FPS*DUR;
const OUT=process.env.OUT||'blackhole-v2.mp4';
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
const rs=H*0.11,rin=rs*1.5,rout=rs*4.2,P=[];
for(let i=0;i<7000;i++){const u=Math.pow(rnd(),1.6),r=rin+(rout-rin)*u;
P.push({u,r,a:rnd()*6.283,w:2.2*Math.pow(rin/r,1.5),sz:0.6+rnd()*1.6+(1-u)*0.6,z:(rnd()-0.5)*rs*0.05,
col:`hsl(${55-30*u},100%,${92-42*u}%)`});}
const cv=createCanvas(W,H),c=cv.getContext('2d');
const ff=spawn('ffmpeg',['-loglevel','error','-f','rawvideo','-pix_fmt','bgra','-s',W+'x'+H,'-r',String(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-y',OUT],{stdio:['pipe','inherit','inherit']});
ff.on('close',code=>{if(code){console.error('FFMPEG FAILED',code);process.exit(1);}
console.log('DONE',OUT);console.log(execSync(`ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate,duration -of default=nw=1 ${OUT}; ls -la ${OUT}`).toString());});
(async()=>{for(let n=0;n<N;n++){const t=n/FPS,k=t/DUR;
c.globalCompositeOperation='source-over';c.fillStyle='#000';c.fillRect(0,0,W,H);
c.drawImage(bg,-(BW-W)/2-30*k,-(BH-H)/2+12*k);
c.globalAlpha=0.9;c.drawImage(fg,-(BW-W)/2-90*k,-(BH-H)/2+30*k);c.globalAlpha=1;
c.save();c.translate(W/2,H/2);const z=1+0.25*k;c.scale(z,z);c.rotate(-0.10+0.04*Math.sin(t*0.5));
const tilt=0.26+0.05*Math.sin(t*0.6);
c.globalCompositeOperation='lighter';
const gl=c.createRadialGradient(0,0,rs,0,0,rs*5.5);gl.addColorStop(0,'rgba(255,150,40,0.35)');gl.addColorStop(0.4,'rgba(255,90,20,0.12)');gl.addColorStop(1,'rgba(255,60,10,0)');
c.fillStyle=gl;c.beginPath();c.arc(0,0,rs*5.5,0,7);c.fill();
for(const p of P){const a=p.a+p.w*t,sn=Math.sin(a),cs=Math.cos(a);if(sn>=0)continue;
const dop=0.55+0.45*Math.cos(a+0.6),al=(0.55-0.25*p.u)*dop;c.fillStyle=p.col;
c.globalAlpha=al*0.8;c.fillRect(p.r*cs,p.r*sn*tilt+p.z,p.sz,p.sz);
const rl=rs*(1.06+0.95*p.u);
c.globalAlpha=al;c.fillRect(rl*cs,-rl*(-sn),p.sz,p.sz);
c.globalAlpha=al*0.45;c.fillRect(rl*cs,rl*0.8*(-sn),p.sz,p.sz);}
c.globalAlpha=1;c.globalCompositeOperation='source-over';
c.fillStyle='#000';c.beginPath();c.arc(0,0,rs,0,7);c.fill();
c.globalCompositeOperation='lighter';
c.strokeStyle='rgba(255,170,60,0.25)';c.lineWidth=rs*0.14;c.beginPath();c.arc(0,0,rs*1.04,0,7);c.stroke();
c.strokeStyle='rgba(255,235,190,0.9)';c.lineWidth=rs*0.03;c.beginPath();c.arc(0,0,rs*1.01,0,7);c.stroke();
for(const p of P){const a=p.a+p.w*t,sn=Math.sin(a),cs=Math.cos(a);if(sn<0)continue;
const dop=0.55+0.45*Math.cos(a+0.6),al=(0.6-0.25*p.u)*dop;c.fillStyle=p.col;
c.globalAlpha=al;c.fillRect(p.r*cs,p.r*sn*tilt+p.z,p.sz*1.2,p.sz*1.2);}
c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over';
const buf=cv.toBuffer('raw');if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));
if(n%30==0)console.log('frame',n,'/',N);}
ff.stdin.end();})();
