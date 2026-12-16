import { date } from './engine.js';
import { originOf } from './data/origins.js';
import { IMPERIAL_RELICS } from './data/relics.js';
import { ACHIEVEMENTS } from './data/achievements.js';
import { era } from './era.js';
import { terminal } from './vault.js';

export function chronicle(s) {
  const {empire:e,lord,archive}=s;
  const end=s.ending==='night'?'泰拉永夜 · 星炬熄灭':s.ending==='ruin'?'太阳星域沦陷 · 帝国覆灭':
    s.ending?'高领主陨落 · 议会待立':'星炬仍燃 · 当朝在位';
  const lords=e.deadLordsHistory.map(r=>({...r,when:date(r.turn)}));
  if(!s.ending || terminal(s)) lords.push({
    name:lord.name,office:originOf(lord.origin).title,reignQuarters:lord.reignQuarters,
    when:date(e.turn),title:end,cause:terminal(s)?'终局已定，圣座无继任之人。':'御前书记官仍在等候下一道批示。'
  });
  const relics=s.unlockedRelicIds.length+'/'+IMPERIAL_RELICS.length;
  const honors=archive.unlocked.length+'/'+ACHIEVEMENTS.length;
  const stats=[['时间线存续',e.turn+1+' 季'],['黄金王座',e.throneStability+'/100'],['圣物收录',relics],['档案成就',honors]];
  const heading='帝国兴衰编年史战报';
  const stamp=date(e.turn)+'    /    时代 '+era(e.turn).name;
  const memo='本纪元殉职 '+e.deadLordsHistory.length+' 任　·　历世远征返航 '+archive.voyages+' 次';
  const text=[heading,stamp,end,stats.map(([k,n])=>k+' '+n).join('　'),memo,'','历任高领主',
    ...lords.map((r,i)=>`第 ${i+1} 任　${r.name} · ${r.office}　${r.when} · 在位 ${r.reignQuarters} 季\n${r.title}　${r.cause}`),
    '','唯有职责，至死方休。'].join('\n');
  return {heading,stamp,stats,lords,end,memo,text,quarter:e.turn+1};
}

const ink='#2b2018',red='#80271d',gold='#dfbd7b';
const serif='"Songti SC","Noto Serif CJK SC","SimSun",serif';
const face=(size,bold=false)=>(bold?'bold ':'')+size+'px '+serif;

// 以对称路径绘制双首、羽列和冠冕，图像不依赖外部字体图标或网络素材。
function eagle(c,x,y,scale,color) {
  c.save();
  c.translate(x,y);
  c.scale(scale,scale);
  c.fillStyle=color;
  for(const dir of [-1,1]) {
    c.save();
    c.scale(dir,1);
    for(let i=0;i<7;i++) {
      const a=180-17*i,b=-35+15*i;
      c.beginPath();
      c.moveTo(18+i*2,5+i*5);
      c.lineTo(a,b);
      c.lineTo(a-14,b+13);
      c.lineTo(24+i*2,9+i*5);
      c.fill();
    }
    c.fill(new Path2D('M3 9 L12 -16 L9 -28 L28 -34 L45 -30 L55 -20 L51 -13 L46 -20 L28 -18 L21 -10 L33 8 L24 32 L3 55 Z'));
    c.fill(new Path2D('M3 32 L23 42 L37 59 L23 54 L17 60 L8 50 Z'));
    c.restore();
  }
  c.fill(new Path2D('M-13 -48 L-5 -44 L0 -56 L5 -44 L13 -48 L9 -35 L-9 -35 Z M-8 45 L8 45 L0 70 Z'));
  c.restore();
}

function paper(c,w,h) {
  const g=c.createRadialGradient(w/2,h/2,70,w/2,h/2,Math.hypot(w,h)*.52);
  g.addColorStop(0,'#f9ebc9');g.addColorStop(.8,'#ebd4a3');g.addColorStop(1,'#bc905a');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  let seed=541;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  c.fillStyle='#613b1712';
  for(let i=0;i<h*14;i++) c.fillRect(rand()*w,rand()*h,rand()*5+1,rand()*2);
  for(const [margin,size,tint] of [[16,9,ink],[31,2,ink],[39,2,red],[51,1,ink]]) {
    c.strokeStyle=tint;c.lineWidth=size;c.strokeRect(margin,margin,w-margin*2,h-margin*2);
  }
  for(const x of [39,w-39]) for(const y of [39,h-39]) {
    c.save();c.translate(x,y);c.rotate(Math.PI/4);
    c.fillStyle=ink;c.fillRect(-20,-20,40,40);
    c.fillStyle=gold;c.fillRect(-10,-10,20,20);
    c.restore();
  }
}

function lines(c,str) {
  const rows=[];
  let line='';
  for(const char of str) {
    if(c.measureText(line+char).width>865) { rows.push(line);line=''; }
    line+=char;
  }
  return [...rows,line];
}

// 常规纪元整卷一张，超长世系按实际行高分卷，避免移动浏览器的 Canvas 像素上限。
export function paginate(report) {
  const c=document.createElement('canvas').getContext('2d');
  c.font=face(23);
  const pages=[];
  let rows=[],height=0;
  report.lords.forEach((lord,i)=>{
    const body=lines(c,lord.cause),size=118+body.length*35;
    if(height+size>11000) {pages.push({rows,height});rows=[];height=0;}
    rows.push({lord,i,body,size});
    height+=size;
  });
  pages.push({rows,height});
  return pages;
}

export function drawReport(canvas,r,pages,index=0) {
  const page=pages[index],w=1080,h=810+page.height;
  canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d');
  const text=(str,x,y,size,color=ink,bold=false,align='center',width=900)=>{
    c.font=face(size,bold);c.fillStyle=color;c.textAlign=align;
    c.fillText(str,x,y,width);
  };
  const block=(x,y,width,height,color=ink)=>{ c.fillStyle=color;c.fillRect(x,y,width,height); };
  paper(c,w,h);
  text('TERRA   /   M42',90,114,19,red,true,'left');
  text('卷 '+String(index+1).padStart(2,'0')+'  /  '+String(pages.length).padStart(2,'0'),990,114,19,red,true,'right');
  eagle(c,540,138,1.1,ink);
  text(r.heading,540,292,73,ink,true);
  text(r.stamp,540,350,27,red,true);
  block(86,385,908,110);
  for(const [i,[label,value]] of r.stats.entries()) {
    if(i) block(86+227*i,398,1,84,gold);
    text(label,200+i*227,425,23,gold);
    text(value,200+i*227,473,39,'#fceac3',true,'center',205);
  }
  text(r.end,540,560,35,red,true);
  block(88,603,282,2);block(710,603,282,2);
  text('历任高领主',540,616,33,ink,true);
  let y=650;
  for(const {lord,i,body,size} of page.rows) {
    text(String(i+1).padStart(2,'0'),98,y+41,28,red,true,'left',66);
    text(lord.name,173,y+41,32,ink,true,'left',454);
    text(lord.office+' · 在位 '+lord.reignQuarters+' 季',980,y+40,23,ink,false,'right',347);
    text(lord.title,98,y+84,26,red,true,'left',590);
    text(lord.when,980,y+84,22,red,false,'right',285);
    body.forEach((line,j)=>text(line,98,y+121+j*35,23,ink,false,'left'));
    y+=size;
    block(92,y-7,896,1,'#865e38');
  }
  text(r.memo,100,y+45,22,ink,false,'left',680);
  text('唯有职责，至死方休。',100,y+91,26,ink,true,'left');
  c.translate(896,y+52);c.rotate(-.18);
  for(const [radius,color] of [[68,red],[59,gold],[56,red]]) {
    c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.fillStyle=color;c.fill();
  }
  eagle(c,0,-12,.27,gold);
  text('泰拉敕印',0,27,18,gold,true);
}
