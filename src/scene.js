import {drawField} from './paper-field.js';
import {heroTrack, sample, depthTime} from './motion.js';

export const defaultLines=['Опиши момент,','когда ты понял(а),','что влюблен(а)'];
const TAU = Math.PI * 2;

function background(ctx, f) {
  const lift=depthTime(f)*29;
  const wash=ctx.createLinearGradient(0,-lift,0,670-lift);
  for(const [s,c] of [[0,'#310006'],[.15,'#360008'],[.28,'#500b13'],[.46,'#8b262d'],[.59,'#bb514f'],[.73,'#e3837a'],[.81,'#de7a72'],[.90,'#b95758'],[1,'#792d36']]) wash.addColorStop(s,c);
  ctx.fillStyle=wash;ctx.fillRect(0,0,360,640);
  const shade=ctx.createRadialGradient(143,472-lift,44,143,472-lift,370);
  shade.addColorStop(0,'rgba(64,0,11,0)');shade.addColorStop(.5,'rgba(61,0,9,.06)');shade.addColorStop(1,'rgba(39,0,6,.27)');
  ctx.fillStyle=shade;ctx.fillRect(0,0,360,640);
}

function ornament(ctx,w,h){
  ctx.strokeStyle='#6a3037';ctx.fillStyle='#782e39';ctx.lineWidth=.75;
  ctx.strokeRect(-w/2+3,-h/2+2,w-6,h-4);
  ctx.strokeRect(-w/2+5,-h/2+3,w-10,h-6);
  for(let x=-w/2+13;x<w/2-6;x+=17){
    for(const y of [-h*.19,h*.19]){
      ctx.beginPath();ctx.ellipse(x,y,4.7,2.1,x*.025,0,TAU);ctx.stroke();
      ctx.beginPath();ctx.moveTo(x-4,y);ctx.quadraticCurveTo(x,y-6,x+3,y);ctx.quadraticCurveTo(x,y+5,x-4,y);ctx.fill();
    }
  }
}

function littlePlane(ctx, [x,y,angle,w,h], tint, kind, blur) {
  ctx.save();ctx.translate(x,y);ctx.rotate(angle*Math.PI/180);
  ctx.filter='blur('+(blur*1.64)+'px)';
  const g=ctx.createLinearGradient(-w/2,-h/2,w/2,h/2);
  g.addColorStop(0,tint);g.addColorStop(.64,tint);
  const rgb=tint.slice(1).match(/../g).map(c => parseInt(c,16)-11);
  g.addColorStop(1,'rgb('+rgb.join(',')+')');
  ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,Math.min(3,h*.1));ctx.fill();
  if(kind==='ornament') ornament(ctx,w,h);
  if(kind==='muted'||kind==='question'){
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle=kind==='question'?'#907c7b':'#867573';
    ctx.font='600 '+(kind==='question'?7.3:6)+'px CardPrint, sans-serif';
    defaultLines.forEach((line,i)=>ctx.fillText(line,0,(i-1)*6.5,w*.65));
  }
  ctx.restore();
}

// Bow the two long paper edges independently of the four-corner perspective.
function sheetPath(ctx, q){
  const [ax,ay,bx,by,cx,cy,dx,dy]=q;
  const mix=(a,b,t)=>a+(b-a)*t;
  const p=(x1,y1,x2,y2,t)=>[mix(x1,x2,t),mix(y1,y2,t)];
  const r=.024;
  ctx.beginPath();ctx.moveTo(...p(ax,ay,bx,by,r));
  ctx.lineTo(...p(bx,by,ax,ay,r));ctx.quadraticCurveTo(bx,by,...p(bx,by,cx,cy,r));
  ctx.quadraticCurveTo((bx+cx)/2+8,(by+cy)/2+1,...p(cx,cy,bx,by,r));
  ctx.quadraticCurveTo(cx,cy,...p(cx,cy,dx,dy,r));
  ctx.lineTo(...p(dx,dy,cx,cy,r));ctx.quadraticCurveTo(dx,dy,...p(dx,dy,ax,ay,r));
  ctx.quadraticCurveTo((ax+dx)/2+10,(ay+dy)/2,...p(ax,ay,dx,dy,r));
  ctx.quadraticCurveTo(ax,ay,...p(ax,ay,bx,by,r));ctx.closePath();
}

function printHero(ctx,q,lines,f) {
  const [ax,ay,bx,by,cx,cy,dx,dy]=q;
  const x=(ax+bx+cx+dx)/4+4, y=(ay+by+cy+dy)/4+1.4;
  const hX=(bx-ax+cx-dx)/2,hY=(by-ay+cy-dy)/2;
  const vX=(dx-ax+cx-bx)/2,vY=(dy-ay+cy-by)/2;
  const shutter=sample([[0,23],[2,13],[4,8],[6,4.8],[9,1.7],[12,.35],[16,0],[54,0],[58,1.2],[61,4.7],[64,11]],f)[0];
  ctx.save();
  ctx.fillStyle='#4b0715';ctx.textAlign='center';ctx.textBaseline='alphabetic';
  // The stock is physically sheared by the lens. Ink sits on that surface.
  ctx.transform(hX/242,hY/242,vX/192,vY/192,x,y);
  ctx.font='600 14.7px CardPrint, sans-serif';
  // Fixed widths preserve the proportions of the three printed lines.
  const widths=[132.8,152.6,129.1];
  const steps=shutter>1 ? Math.min(23,Math.ceil(shutter*2)+1) : 1;
  for(let s=0;s<steps;s++){
    ctx.globalAlpha=1/steps;
    const offset=steps===1 ? 0 : shutter*(s/(steps-1)-.5);
    lines.forEach((line,i)=>{
      ctx.save();
      const natural=ctx.measureText(line).width||1;
      const width=lines[i]===defaultLines[i]?widths[i]:Math.min(190,natural);
      ctx.translate(0,(i-(lines.length-1)/2)*15.2+5.2+offset);ctx.scale(width/natural,1);
      ctx.strokeStyle='#4b0715';ctx.lineWidth=.33;ctx.lineJoin='round';
      ctx.strokeText(line,0,0);ctx.fillText(line,0,0);ctx.restore();
    });
  }
  ctx.globalAlpha=.34;ctx.fillStyle='#84534e';ctx.font='600 3.1px CardPrint, sans-serif';
  for(const [px,py,rotate] of [[106,-77,1.4],[-106,78,-1.46]]){
    ctx.save();ctx.translate(px,py);ctx.rotate(rotate);ctx.fillText('p. couple',0,0);ctx.restore();
  }
  ctx.restore();
}

function drawHero(ctx,f,lines){
  const q=sample(heroTrack,f);
  const [ax,ay,bx,by,cx,cy,dx,dy]=q;
  ctx.save();sheetPath(ctx,q);ctx.clip();
  const base=ctx.createLinearGradient(ax,ay,cx,cy);
  base.addColorStop(0,'#d6d0cf');base.addColorStop(.35,'#d7d4d4');base.addColorStop(.68,'#c6c1c0');base.addColorStop(1,'#a79f9d');
  ctx.fillStyle=base;ctx.fillRect(0,0,360,640);
  const glint=ctx.createRadialGradient(ax+28,(ay+dy)/2+11,1,ax+28,(ay+dy)/2+11,220);
  glint.addColorStop(0,'rgba(241,238,237,.26)');glint.addColorStop(1,'rgba(241,238,237,0)');
  ctx.fillStyle=glint;ctx.fillRect(0,0,360,640);
  ctx.lineWidth=.65;ctx.strokeStyle='rgba(250,245,241,.44)';sheetPath(ctx,q);ctx.stroke();
  const fold=ctx.createLinearGradient(ax,ay,bx,by);
  fold.addColorStop(0,'rgba(76,60,52,0.04)');fold.addColorStop(.43,'rgba(76,60,52,0)');
  fold.addColorStop(1,'rgba(76,60,52,0.17)');
  ctx.fillStyle=fold;ctx.fillRect(0,0,360,640);
  printHero(ctx,q,lines,f);ctx.restore();
}

export function paintFrame(ctx,resources,frame,lines=defaultLines){
  ctx.save();ctx.setTransform(ctx.canvas.width/360,0,0,ctx.canvas.height/640,0,0);
  background(ctx,frame);drawField(ctx,resources,frame,littlePlane);drawHero(ctx,frame,lines);
  if(frame<2){
    // Last sheet of the preceding cascade flashes across the lens at the cut-in.
    const sweep=sample([[0,150,42,-.5,490,480],[1,145,-99,9,525,444],[2,151,-370,13,520,420]],frame);
    ctx.save();ctx.filter='blur(10px)';ctx.globalAlpha=.92;
    littlePlane(ctx,sweep,'#927b74','ornament',12);ctx.restore();
  }
  ctx.restore();
}
