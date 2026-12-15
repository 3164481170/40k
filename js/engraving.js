// 固定种子的分层铜版画。仅在本季更替时重新绘制。
export function engrave(canvas, seed, scene) {
  const w = canvas.width = 1000, h = canvas.height = 260;
  const ctx = canvas.getContext('2d');
  const random = () => ((seed = (1664525*seed+1013904223)>>>0)/4294967296);
  const rect = (x,y,a,b,color) => {
    ctx.fillStyle=color;
    ctx.fillRect(x,y,a,b);
  };
  const shape = (points,color) => {
    ctx.fillStyle=color;
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(x,y);
    ctx.fill();
  };
  const x = 595 + random()*215, y = 68+random()*65;
  const sky = ctx.createRadialGradient(x,y+45,10,x,y,400);
  sky.addColorStop(0,'#ffe6a6');
  sky.addColorStop(.37,'#a48957');
  sky.addColorStop(.77,'#4d4938');
  sky.addColorStop(1,'#1b211e');
  rect(0,0,w,h,sky);
  for(let i=0;i<290;i++) rect(random()*w,random()*h,2,1,'#fffbd588');
  const r = 72+random()*75;
  const orb = ctx.createLinearGradient(x-r,y-r,x+r,y+r);
  orb.addColorStop(0,'#272d27');
  orb.addColorStop(.62,'#796544');
  orb.addColorStop(.94,'#fada93');
  ctx.fillStyle=orb;
  ctx.beginPath();
  ctx.arc(x,y,r,0,2*Math.PI);
  ctx.fill();
  ctx.strokeStyle='#f6d99e';
  ctx.lineWidth=2;
  ctx.stroke();
  for(let i=0;i<1400;i++) {
    const a=random()*w, b=30+random()*220, l=random()*160;
    shape([[a,b],[a+l,b-13],[a+l*.6,b-4]],random()<.5?'#1f1d1614':'#ffe6ae14');
  }
  function tower(a,b,d,ink) {
    const top=b-d*2;
    rect(a-d/2,b,d,h,ink);
    shape([[a-d/2,b+1],[a,top],[a+d/2,b+1]],ink);
    rect(a-.9,top-13,1.8,18,ink);
    rect(a-4,top-7,8,1.5,ink);
    for(const side of [-1,1]) {
      const p=a+side*d*.52;
      rect(p-d*.1,b-3,d*.2,h,ink);
      shape([[p-d*.13,b],[p,b-d],[p+d*.13,b]],ink);
      rect(p-1,b,d*.06,h,'#dbbd792e');
    }
    for(let t=b;t<h;t+=d*1.4) {
      rect(a-d*.65,t,d*1.3,3,ink);
      rect(a-d*.65,t,d*1.3,1,'#d3b58059');
      for(let k=-2;k<=2;k++) rect(a+k*d*.17,t+5,d*.065,d*.72,random()<.4?'#fcd28790':'#050b0a66');
    }
  }
  if(scene===1) {
    // 远航舰列
    function cruiser(a,b,scale) {
      ctx.save();
      ctx.translate(a,b);
      ctx.scale(scale,scale);
      ctx.rotate(-.09);
      shape([[-140,4],[-90,-16],[94,-15],[137,0],[108,16],[15,23],[-22,38],[-30,22],[-109,18]],'#131715');
      for(let i=-5;i<=5;i++) {
        const high = 12+random()*24+(i===2?30:0);
        rect(i*17,-high,15,high,'#181b17');
        rect(i*17+3,-high-12,1.5,15,'#181b17');
        rect(i*17,-high,14,2,'#564c37');
        rect(i*17,0,2,18,'#433d2e');
        for(let j=0;j<3;j++) rect(i*17+4,j*4-2,random()*10,1.4,'#ffd98e');
      }
      rect(-110,-7,210,2,'#796849');
      for(let i=0;i<3;i++) rect(105,i*6-5,55-i*9,2,'#ffe0a5aa');
      ctx.restore();
    }
    cruiser(498,154,.62);
    cruiser(887,67,.45);
    cruiser(732,118,1.13);
    for(let i=0;i<55;i++) tower(random()*w,238+random()*45,5+random()*13,'#22251e');
  } else if(scene===2) {
    // 轨道巨环与星语中继塔
    ctx.save();
    ctx.translate(707,206);
    ctx.rotate(.42);
    for(const radius of [170,181,205]) {
      ctx.beginPath();
      ctx.arc(0,0,radius,0,Math.PI*2);
      ctx.lineWidth=radius===181?13:3;
      ctx.strokeStyle='#22221b';
      ctx.stroke();
    }
    for(let i=0;i<84;i++) {
      ctx.rotate(Math.PI/42);
      rect(-3,-210,6,35,'#272721');
      rect(-2,-201,4,4,'#facf8a');
    }
    ctx.restore();
    for(let i=0;i<42;i++) tower(random()*w,215+random()*55,6+random()*18,'#22241c');
    for(const a of [510,580,885,935]) tower(a,90+random()*70,30,'#161a16');
  } else {
    for(let i=0;i<90;i++) tower(random()*w,155+random()*92,3+random()*14,'#4e4836');
    const center= x<710 ? 826 : 614;
    for(let i=-4;i<=4;i++) {
      const t = 105+Math.abs(i)*19;
      tower(center+i*36,t, i===0?42:15+random()*18,'#242620');
    }
    for(let i=0;i<46;i++) tower(random()*w,203+random()*65,7+random()*25,'#191d19');
    for(let i=0;i<10;i++) tower(w-random()*100,95+random()*148,10+random()*31,'#111612');
  }
  for(let i=0;i<6;i++) {
    const a=x-54+random()*135, b=42+random()*70, l=8+random()*34;
    shape([[a,b],[a+l*.38,b-3],[a+l*.62,b-8],[a+l*.65,b-4],[a+l,b-5],[a+l,b],[a+l*.62,b+3]],'#23251e');
  }
  const image=ctx.getImageData(0,0,w,h);
  for(let i=0;i<image.data.length;i+=4) {
    const grain=(random()-.5)*45;
    for(let j=0;j<3;j++) image.data[i+j]+=grain;
  }
  ctx.putImageData(image,0,0);
}
