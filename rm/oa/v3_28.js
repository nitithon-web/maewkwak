// การ์ดทวง 3 ระดับ (นกหวีด / ใบเหลือง / ใบแดง) · draw(level, t 0..1) → SVG 1024×546
const K='#1b1a22', W='#fffdf8', F="font-family=\"'Kanit','Prompt','Anuphan','Noto Sans Thai',sans-serif\"";
let sd=1; const rs=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const TH={1:{sky:['#5db8ec','#bfe8fb','#f3fbff'],hill:'#8fcbe8',st1:'#5a83b8',st2:'#466a9d',roof:'#f7fafc',roofD:'#c3d3e2',seat:['#ffffff','#ffd35c','#ff8f7a','#8fd0ff','#7fb0e8'],g:['#57bd62','#49ad56'],line:'#ffffff',ad:['#1f9d6b','#167a53'],tx:'#ffffff',ts:'#12667c',pill:'#12667c',glow:'#fff8d0'},
2:{sky:['#f27f4b','#ffc06a','#ffe9b5'],hill:'#e79a6a',st1:'#8d5a72',st2:'#6f4560',roof:'#ffe6c4',roofD:'#c98d76',seat:['#ffe2b0','#ffc24a','#ff8a66','#d9a0b8','#a8718c'],g:['#6fae4a','#5f9d41'],line:'#fff4dc',ad:['#c9651f','#a34c12'],tx:'#ffffff',ts:'#a14708',pill:'#7a3506',glow:'#ffd23d'},
3:{sky:['#120f2e','#2b1c56','#5b2a68'],hill:'#2a1d50',st1:'#34265f',st2:'#251a49',roof:'#6b5c9c',roofD:'#3f3370',seat:['#ffd9a8','#8d7ad0','#ff7d8a','#5c4a9c','#c6b8f2'],g:['#2c7f52','#256f47'],line:'#d7efe2',ad:['#c2203a','#8f1228'],tx:'#ffffff',ts:'#8f1228',pill:'#c2203a',glow:'#ff4456'}};
function stadium(L,c,t){ sd=77; let o='';
  o+=`<rect width="1024" height="546" fill="url(#sky)"/>`;
  if(L===1) o+=`<circle cx="860" cy="66" r="120" fill="#fff" opacity=".28"/><circle cx="860" cy="66" r="74" fill="#fff" opacity=".4"/><circle cx="860" cy="66" r="42" fill="#fffbe0"/>`+[[120,58,1],[560,40,.8]].map(q=>`<g transform="translate(${q[0]} ${q[1]}) scale(${q[2]})" fill="#fff" opacity=".9"><ellipse cx="0" cy="18" rx="74" ry="15"/><circle cx="-22" cy="6" r="22"/><circle cx="14" cy="-2" r="28"/><circle cx="42" cy="10" r="17"/></g>`).join('');
  if(L===2) o+=`<circle cx="700" cy="150" r="190" fill="#fff3c0" opacity=".35"/><circle cx="700" cy="150" r="110" fill="#fff3c0" opacity=".55"/><circle cx="700" cy="150" r="56" fill="#fffbe4"/>`+[[180,54,220],[430,84,150],[900,50,170]].map(q=>`<path d="M${q[0]-q[2]/2} ${q[1]}q${q[2]/2}-16 ${q[2]} 0q-${q[2]/2} 12-${q[2]} 0z" fill="#ffdfae" opacity=".8"/>`).join('');
  if(L===3) for(let i=0;i<34;i++) o+=`<circle cx="${rs()*1024}" cy="${rs()*120}" r="${.8+rs()*1.5}" fill="#fff" opacity="${.35+rs()*.6}"/>`;
  // อัฒจันทร์โค้ง 2 ชั้น + หลังคา
  o+=`<path d="M-10 118Q512 44 1034 118V300H-10z" fill="${c.st2}"/>`;
  const rows=(y0,n,dy,cv,op)=>{let s='';for(let r=0;r<n;r++){for(let x=-6;x<1030;x+=13){const u=(x-512)/522,y=y0+r*dy+cv*u*u;if(rs()<.12)continue;const cl=c.seat[Math.floor(rs()*5)];s+=`<circle cx="${(x+(r%2)*6.5).toFixed(1)}" cy="${y.toFixed(1)}" r="4.600" fill="${cl}" opacity="${(op*(.62+rs()*.38)).toFixed(2)}"/>`;}}return s;};
  o+=rows(100,4,12,48,.85);
  o+=`<path d="M-10 172Q512 124 1034 172V188Q512 140-10 188z" fill="${c.roofD}"/><path d="M-10 188Q512 140 1034 188V300H-10z" fill="${c.st1}"/>`+rows(160,5,12,46,1);
  o+=`<path d="M-10 74Q512 14 1034 74V124Q512 56-10 124z" fill="${c.roofD}"/><path d="M-10 66Q512 6 1034 66V96Q512 34-10 96z" fill="${c.roof}"/>`;
  for(let i=0;i<9;i++){const x=40+i*118,u=(x-512)/522;o+=`<path d="M${x} ${64+50*u*u}V${120+46*u*u}" stroke="${c.roofD}" stroke-width="5"/>`;}
  // ไฟสนาม
  const lamp=(x,s)=>{const f=L===3?.9:0;return `<g transform="translate(${x} 0)">${L===3?`<path d="M-30 44L${s*300-70} 420H${s*300+190}L30 44z" fill="#fff6cf" opacity="${(.13*f+.05).toFixed(3)}"/><circle cy="40" r="96" fill="url(#lg)" opacity="${f.toFixed(2)}"/>`:''}<path d="M-6 58h12l4 120h-20z" fill="${L===3?'#4a3f78':'#6d7f92'}"/><rect x="-46" y="16" width="92" height="46" rx="8" fill="${L===3?'#5b4f8c':'#8296a8'}" stroke="${K}" stroke-width="3"/>${[0,1,2,3].map(i=>[0,1].map(j=>`<circle cx="${-31.500+i*21}" cy="${29+j*20}" r="7.500" fill="${L===3?'#fffbe0':'#eaf4fb'}"/>`).join('')).join('')}</g>`};
  o+=lamp(70,1)+lamp(954,-1);
  // ป้ายข้างสนาม
  o+=`<path d="M-10 252Q512 214 1034 252V290Q512 252-10 290z" fill="${c.ad[0]}"/><path d="M-10 282Q512 244 1034 282V290Q512 252-10 290z" fill="${c.ad[1]}"/>`;
  for(let i=0;i<9;i++){const x=20+i*123,u=(x-512)/522,y=233+36*u*u+3;const paw=`<g transform="translate(${x} ${y+4})" fill="#fff" opacity=".92"><ellipse cy="5" rx="7.500" ry="6"/><circle cx="-8.500" cy="-3" r="3"/><circle cx="-3" cy="-7" r="3.200"/><circle cx="3" cy="-7" r="3.200"/><circle cx="8.500" cy="-3" r="3"/></g>`;o+=i%2?paw:`<text x="${x}" y="${y+12}" text-anchor="middle" font-size="21" font-weight="700" fill="#fff" ${F}>แมวกวัก</text>`;}
  // สนามเปอร์สเปกทีฟ
  o+=`<clipPath id="pc"><path d="M-10 288Q512 250 1034 288V556H-10z"/></clipPath><g clip-path="url(#pc)"><rect y="240" width="1024" height="310" fill="${c.g[0]}"/>`;
  for(let i=-9;i<10;i+=2) o+=`<path d="M${512+i*46} 240L${512+(i+1)*46} 240L${512+(i+1)*210} 560L${512+i*210} 560z" fill="${c.g[1]}"/>`;
  o+=`<g fill="none" stroke="${c.line}" stroke-linecap="round" opacity=".92"><path d="M-10 292Q512 254 1034 292" stroke-width="3.500"/><path d="M-20 398H1044" stroke-width="5"/><ellipse cx="700" cy="398" rx="236" ry="58" stroke-width="5"/></g><ellipse cx="700" cy="398" rx="8" ry="4" fill="${c.line}"/>`;
  o+=`<rect y="240" width="1024" height="310" fill="url(#pg)"/></g>`;
  return o; }
// มือถือของ (ใช้ร่วมกันทั้งสองข้าง ข้างซ้ายกลับด้าน)
const HB=`<path d="M474 338Q468 314 465 292 460 240 488 226H560Q586 238 582 276 576 310 562 344z" fill="${W}" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>
   <path d="M556 240H580Q582 300 564 342L534 338Q560 300 556 240z" fill="#dcd3dc"/><path d="M473 326L566 338 564 348 474 336z" fill="#dcd3dc"/>
   <path d="M514 306Q513 296 521 291 531 284 541 291 549 296 548 306 545 317 531 313 517 317 514 306z" fill="#f2918e"/><path d="M520 296Q526 289 535 291" fill="none" stroke="#ffc9c4" stroke-width="4" stroke-linecap="round"/>
   <path d="M464 330L566 343 562 371 460 358z" fill="#fff" stroke="${K}" stroke-width="7" stroke-linejoin="round"/><path d="M536 343L561 346 559 366 532 363z" fill="#cfd3de"/><circle cx="476" cy="346" r="4.500" fill="#c9ced9" stroke="${K}" stroke-width="2.500"/>`;
const HT=`<path d="M474 262Q470 226 484 212 500 200 513 214 522 228 512 250 504 268 508 290" fill="#000" opacity=".2" transform="translate(6 6)"/>
   <path d="M467 292Q458 250 474 220 488 200 506 212 520 224 511 248 501 268 504 290L498 306 474 308z" fill="${W}"/><path d="M465 292Q458 250 474 220 488 200 506 212 520 224 511 248 501 268 504 290" fill="none" stroke="${K}" stroke-width="7" stroke-linecap="round"/><path d="M506 226Q508 240 500 254 494 268 497 284" fill="none" stroke="#dcd3dc" stroke-width="6" stroke-linecap="round"/><path d="M480 256Q486 252 493 254" fill="none" stroke="#cfc4cf" stroke-width="4" stroke-linecap="round"/>`;
const kf=(a,t)=>a[Math.floor(((t%1)+1)%1*12+.001)%12];
const BL=[1,1,1,1,1,1,.8,.4,0,0,.25,.7], BV=[1,-1,1,-1,1,-1,1,0,0,0,0,0];           // แรงเป่า / สั่น
const AN={2:[0,0,0,0,-1,-3,-5,-5,-3,.8,.4,0],3:[0,-3.5,0,-3.5,0,0,0,-2,-5,-5,1,.4]}, LG={2:[0,0,0,0,1,1.5,1,-.5,-1.5,-1,.5,0],3:[0,1.5,-1.5,1.5,-1.5,.5,0,1.5,1,-.5,-1.5,.5]}; // องศาแขน / ใบตามหลัง
const HD={1:[0],2:[0,0,-3,-3,-3,0,0,3,3,3,0,0],3:[0,0,0,0,0,0,-3,-3,-3,-3,0,0]}, BK={2:5,3:9};           // เอียงหัว / กะพริบตา
const MO=[1,.7,1,.7,1,1,.5,1,1,1,.7,1], LA={1:[0,-2,-4,-5,-4,-2,0,1,2,1,0,0],2:[0,0,1,2,2,1,0,-1,-2,-2,-1,0],3:[0,-4,0,-4,0,0,0,0,0,0,0,0]};
// โครงตัว: ไหล่ S → ศอก E → ข้อมือ W (ซ้าย = กลับด้านรอบ x=300)
const SK='#2b2e3c', SH=[396,430], EX=496, EY=508, WX=514, WY=350;
const EL={1:{R:[524,532],L:[EX,EY]},2:{R:[EX,EY],L:[430,640]},3:{R:[EX,EY],L:[EX,EY]}};
const mir=q=>`<g transform="translate(600 0) scale(-1 1)">${q}</g>`;
function torso(L){ const T='M192 566L190 442Q190 402 226 388L262 360H338L374 388Q410 402 410 442L408 566z', e=EL[L];
  const up=(E,w,c)=>`<path d="M${SH.join(' ')}L${E.join(' ')}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  const both=(w,c)=>up(e.R,w,c)+mir(up(e.L,w,c));
  const dn='<path d="M388 482Q398 512 402 552" fill="none" stroke="#12131b" stroke-width="6" stroke-linecap="round"/>';
  const hl='<path d="M388 398Q414 402 424 420" fill="none" stroke="#565c74" stroke-width="6" stroke-linecap="round"/>';
  return `${both(98,K)}<path d="${T}" fill="${SK}" stroke="${K}" stroke-width="14" stroke-linejoin="round"/>${both(84,SK)}<path d="${T}" fill="${SK}"/>${mir((L===2?dn:'')+hl)}`; }
// ปลายแขน: เรียวจากศอกไปข้อมือ มีเส้นขอบสองข้าง รอยยับที่ข้อพับ
function fore(E,W){ const dx=W[0]-E[0],dy=W[1]-E[1],l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l,nx=-uy,ny=ux, P=(k,h)=>`${(E[0]+ux*k*l+nx*h).toFixed(1)} ${(E[1]+uy*k*l+ny*h).toFixed(1)}`;
  return `<path d="M${P(.1,-42)}L${P(1,-37)}M${P(0,42)}L${P(1,37)}" fill="none" stroke="${K}" stroke-width="14" stroke-linecap="round"/><path d="M${P(0,-42)}L${P(1,-37)}L${P(1,37)}L${P(0,42)}z" fill="${SK}"/><circle cx="${E[0]}" cy="${E[1]}" r="42" fill="${SK}"/>
   <path d="M${P(.08,30)}L${P(.95,26)}" stroke="#191a24" stroke-width="13" stroke-linecap="round"/><path d="M${P(.42,-26)}L${P(.9,-23)}" stroke="#565c74" stroke-width="7" stroke-linecap="round"/>
   <path d="M${P(.2,-34)}Q${P(.1,-16)} ${P(.14,6)}M${P(.02,-34)}Q${P(-.06,-14)} ${P(0,6)}" fill="none" stroke="#12131b" stroke-width="5" stroke-linecap="round"/>`; }
const rotW=an=>{const A=an*Math.PI/180;return [EX+(WX-EX)*Math.cos(A)-(WY-EY)*Math.sin(A),EY+(WX-EX)*Math.sin(A)+(WY-EY)*Math.cos(A)]};
// แขนอีกข้าง: 1 ฝ่ามือ "เดี๋ยวก่อน" · 2 ชี้นิ้วเตือน · 3 ชี้ออกนอกสนาม
function larm(L,t){ const v=LA[L][Math.floor(((t%1)+1)%1*12+.001)%12];
  if(L===2) return ''; // ใบเหลือง: ปล่อยแขนข้างตัว (วาดใน torso)
  const cuff=`<rect x="-49" y="-10" width="98" height="30" rx="4" fill="#fff" stroke="${K}" stroke-width="7"/><rect x="20" y="-6" width="25" height="22" fill="#cfd3de"/><circle cx="-33" cy="5" r="4.500" fill="#c9ced9" stroke="${K}" stroke-width="2.500"/>`;
  const palm=`<path d="M-28 4Q-48-30-44-54-40-72-25-67-22-88-7-86 3-85 5-77 11-90 25-84 35-78 33-64 47-66 47-46 46-22 28 4z" fill="${W}" stroke="${K}" stroke-width="6.500" stroke-linejoin="round"/><path d="M36-60Q48-40 22 0H36Q50-30 44-56z" fill="#dcd3dc"/><path d="M-20-18Q-18-42 1-44 20-42 22-18 14-10 1-13-12-10-20-18z" fill="#f2918e"/><ellipse cx="-30" cy="-50" rx="7" ry="9" fill="#f2918e"/><ellipse cx="-8" cy="-67" rx="7.500" ry="10" fill="#f2918e"/><ellipse cx="18" cy="-66" rx="7.500" ry="10" fill="#f2918e"/><ellipse cx="36" cy="-46" rx="6.500" ry="9" fill="#f2918e"/>`;
  const fist=`<path d="M-28 4Q-46-22-46-54-45-80-28-79-21-90-7-86 3-92 13-84 28-88 34-76 48-70 46-48 45-22 28 4z" fill="${W}" stroke="${K}" stroke-width="6.500" stroke-linejoin="round"/><path d="M-46-52Q-44-22-28 0H-12Q-32-26-32-56z" fill="#dcd3dc"/><path d="M-26-78Q-22-64-25-52M-6-85Q-2-66-5-54M15-83Q19-66 16-54" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/><path d="M34-14Q44-40 26-50 8-54-14-48-26-42-20-33-14-26 4-29 16-28 18-14z" fill="${W}"/><path d="M36-20Q42-42 26-50 8-54-14-48-26-42-20-33-14-26 4-29 14-28 16-16" fill="none" stroke="${K}" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round"/>`;
  const H=(q,c)=>`<g transform="translate(514 344) rotate(7.3)"><g transform="translate(0 -8) scale(-1.17 1.17)">${q}</g><g transform="scale(-1 1)">${c}</g></g>`;
  return `<g transform="translate(600 0) scale(-1 1)">${fore([EX,EY],rotW(v))}<g transform="rotate(${v} ${EX} ${EY})">${H(L===1?palm:fist,cuff)}</g></g>`; }
const ball=(x,y,r,a)=>`<ellipse cx="${x+6}" cy="${y+r*.96}" rx="${r*1.15}" ry="${r*.24}" fill="#0b1a10" opacity=".35"/><g transform="translate(${x} ${y})"><circle r="${r}" fill="#fff"/><g transform="rotate(${a})"><path d="M0-${r*.38}L${r*.36}-${r*.12} ${r*.22} ${r*.31}-${r*.22} ${r*.31}-${r*.36}-${r*.12}z" fill="${K}"/>${[0,72,144,216,288].map(q=>`<g transform="rotate(${q})"><path d="M0-${r*.38}V-${r*.7}" stroke="${K}" stroke-width="2.500"/><path d="M-${r*.27}-${r*.8}L0-${r*.66} ${r*.27}-${r*.8} ${r*.18}-${r*.98}h-${r*.36}z" fill="${K}"/></g>`).join('')}</g><circle r="${r}" fill="url(#bs)"/><circle r="${r}" fill="none" stroke="${K}" stroke-width="4"/></g>`;
// แมวกรรมการ: หัว + เสื้อ
function cat(L,t){ const P=t*6.283, s=Math.sin(P);
  const puff=L===1?.9+.2*kf(BL,t):1, hy=L===1?Math.round((1-kf(BL,t))*-4):0;
  const ear=(sx,c)=>`<g transform="scale(${sx} 1)"><path d="M-104-34Q-122-124-104-140-72-138-34-92z" fill="${c}" stroke="${K}" stroke-width="7" stroke-linejoin="round"/><path d="M-93-62Q-101-106-95-116-79-111-58-88z" fill="#f7a9a4"/></g>`;
  const bk=L>1&&Math.floor(t*12+.001)%12===BK[L];
  const eye=x=>bk?`<g transform="translate(${x} -4)"><path d="M-18 6Q0 14 18 6" fill="none" stroke="${K}" stroke-width="8" stroke-linecap="round"/><path d="M${x<0?-29:29} ${L===3?-27:-16}L${x<0?25:-25} ${L===3?-5:-10}" stroke="${K}" stroke-width="10" stroke-linecap="round"/></g>`:L===1?`<g transform="translate(${x} -6)"><path d="M-19 4Q0-19 19 4" fill="none" stroke="${K}" stroke-width="8" stroke-linecap="round"/></g>`
    :`<g transform="translate(${x} -4)"><clipPath id="ey${x<0?1:2}"><path d="M${x<0?-30:30} ${L===3?-25:-14}L${x<0?30:-30} ${L===3?-3:-8}V40H${x<0?-30:30}z"/></clipPath><g clip-path="url(#ey${x<0?1:2})"><ellipse rx="19" ry="${L===3?20:19}" fill="${K}"/><circle cx="6" cy="${L===3?-3:-4}" r="6" fill="#fff"/><circle cx="-6" cy="9" r="3" fill="#fff"/></g><path d="M${x<0?-29:29} ${L===3?-29:-18}L${x<0?25:-25} ${L===3?-7:-12}" stroke="${K}" stroke-width="10" stroke-linecap="round"/></g>`;
  return `<g transform="translate(300 0)">
   <path d="M-66 376Q0 436 66 376L58 366H-58z" fill="#14151d"/><path d="M-46 356L-66 384-20 424 0 392 20 424 66 384 46 356z" fill="#fff" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
   <g transform="translate(-52 484) scale(.86)"><path d="M0-27L25-17V4Q25 23 0 33-25 23-25 4V-17z" fill="#ffd34d" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><g fill="${K}"><ellipse cy="9" rx="9" ry="7"/><circle cx="-10" cy="-1" r="3.600"/><circle cx="-3.500" cy="-6" r="3.800"/><circle cx="3.500" cy="-6" r="3.800"/><circle cx="10" cy="-1" r="3.600"/></g></g>
   ${L>1?`<path d="M-44 384Q-20 470 20 474M44 384Q50 440 26 470" fill="none" stroke="${K}" stroke-width="13" stroke-linecap="round"/><path d="M-44 384Q-20 470 20 474M44 384Q50 440 26 470" fill="none" stroke="#d8332f" stroke-width="7" stroke-linecap="round"/><path d="M-44 384Q-20 470 20 474M44 384Q50 440 26 470" fill="none" stroke="#ff8a7c" stroke-width="2" stroke-linecap="round" stroke-dasharray="5 7"/><g transform="translate(22 482) rotate(12)"><path d="M-6-9H34v13H12z" fill="#d9dee8" stroke="${K}" stroke-width="4.500" stroke-linejoin="round"/><circle r="15" fill="#eef1f7" stroke="${K}" stroke-width="4.500"/><circle r="6" fill="#aab3c4"/></g>`:''}
   <g transform="translate(0 ${250+hy}) rotate(${L===1?0:kf(HD[L],t)} 0 110)">${ear(1,W)}${ear(-1,'#f3a24a')}
    <path d="M0-104C78-104 128-56 128 8 128 74 76 116 0 116S-128 74-128 8C-128-56-78-104 0-104z" fill="${W}"/><clipPath id="hc"><path d="M0-104C78-104 128-56 128 8 128 74 76 116 0 116S-128 74-128 8C-128-56-78-104 0-104z"/></clipPath>
    <g clip-path="url(#hc)"><path d="M22-112C30-60 44-26 92-14 124-8 140-20 140-20V-120z" fill="#f3a24a"/><path d="M-34-112Q-24-62-2-62T28-112z" fill="#5a4a4a"/><path d="M-130 60Q0 150 130 60V130H-130z" fill="#d9cfd6" opacity=".55"/>${L===1?`<path d="M24 66L84 80V110Q44 98 24 66z" fill="#c9bfd0" opacity=".6"/>`:''}${L===3?`<rect x="-130" y="-70" width="260" height="190" fill="url(#rd)"/>`:''}</g>
    <path d="M0-104C78-104 128-56 128 8 128 74 76 116 0 116S-128 74-128 8C-128-56-78-104 0-104z" fill="none" stroke="${K}" stroke-width="7"/>
    <path d="M-124 22l-40-9M-124 42l-38 5M124 22l40-9M124 42l38 5" stroke="${K}" stroke-width="4.500" stroke-linecap="round"/>
    ${eye(-52)}${eye(52)}
    ${L===1?`<g fill="#ffb9ae"><ellipse cx="${-80*puff}" cy="40" rx="${27*puff}" ry="${22*puff}"/><ellipse cx="${80*puff}" cy="34" rx="${27*puff}" ry="${20*puff}"/></g><path d="M${-106*puff} 52Q${-96*puff} ${76*puff}-66 74" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round" opacity=".6"/>`:`<ellipse cx="-82" cy="42" rx="18" ry="11" fill="${L===3?'#ff8d7d':'#ffc0b8'}"/><ellipse cx="82" cy="42" rx="18" ry="11" fill="${L===3?'#ff8d7d':'#ffc0b8'}"/>`}
    <path d="M-12 24h24L0 37z" fill="#ef7f7c" stroke="${K}" stroke-width="4.500" stroke-linejoin="round"/>
    ${L===2?`<path d="M0 38V47M-24 60Q-12 48 0 49 12 48 24 60" fill="none" stroke="${K}" stroke-width="6.500" stroke-linecap="round"/>`:L===3?`<g transform="translate(0 50) scale(1 ${kf(MO,t)}) translate(0 -50)"><path d="M-34 86Q-40 50 0 50T34 86Q18 78 0 78T-34 86z" fill="#8f1626" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M-24 56l5 13 8-15zM24 56l-5 13-8-15z" fill="#fff"/></g>`:''}
    ${L===3?`<g transform="translate(-92 -58)" stroke="#e2333f" stroke-width="7" stroke-linecap="round" fill="none"><path d="M-14-4q12 2 10-12M4-16q-1 13 12 12M16 5q-13-1-12 12M-4 17q1-13-12-12" transform="scale(${(1+.12*Math.sin(P*2)).toFixed(2)})"/></g>`:''}
   </g></g>`; }
// นกหวีดคาบในปาก: ปลายอยู่ในปาก ริมฝีปากทับ ตัวนกหวีดชี้ออกขวา สายคล้องคอเกี่ยวที่ห่วงท้าย
function whistle(t){ const b=kf(BL,t), v=kf(BV,t), hy=Math.round((1-b)*-4), a=(12+(1-b)*7+v*.9); let w='';
  if(b>.5) for(let i=0;i<3;i++){const u=(t*3+i/3)%1,r=26+u*96;w+=`<path d="M${(r*Math.cos(-1.25)).toFixed(1)} ${(r*Math.sin(-1.25)).toFixed(1)}A${r} ${r} 0 0 1 ${(r*Math.cos(-.25)).toFixed(1)} ${(r*Math.sin(-.25)).toFixed(1)}" fill="none" stroke="#fff" stroke-width="${(10-5*u).toFixed(1)}" stroke-linecap="round" opacity="${((u<.15?u/.15:1-u)*b).toFixed(2)}"/>`;}
  const R=a*Math.PI/180, X=301+1.28*(121*Math.cos(R)-14*Math.sin(R)), Y=305+hy+1.28*(121*Math.sin(R)+14*Math.cos(R))+10, x=X.toFixed(1), y=Y.toFixed(1), sg=Math.round(v*2);
  const dx=301+1.28*(86*Math.cos(R)-16*Math.sin(R)), dy=305+hy+1.28*(86*Math.sin(R)+16*Math.cos(R)), wx=(dx+80).toFixed(1), wy=(dy+86).toFixed(1), D=`translate(${dx.toFixed(1)} ${dy.toFixed(1)})`;
  const cord=(d)=>`<path d="${d}" fill="none" stroke="${K}" stroke-width="13" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#d8332f" stroke-width="7" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#ff8a7c" stroke-width="2" stroke-linecap="round" stroke-dasharray="5 7"/>`;
  return `${cord(`M250 380Q268 ${456+sg} 350 ${454+sg} 438 448 ${x} ${y}`)}${cord(`M350 380Q372 ${424+sg} 408 ${418+sg} 438 408 ${x} ${y}`)}
  <g transform="translate(424 294)">${w}</g>
  <path d="${D.replace(/.*\((.*) (.*)\)/,(m,a,b)=>`M${+a-26} ${+b+20}q-10 30 18 36 30 2 40-20z`)}" fill="${W}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
  <g transform="translate(0 ${hy})"><g transform="translate(301 305) rotate(${a.toFixed(2)}) scale(1.28)">
   <circle cx="121" cy="14" r="9" fill="none" stroke="${K}" stroke-width="10"/><circle cx="121" cy="14" r="9" fill="none" stroke="#dfe5ee" stroke-width="4"/>
   <clipPath id="wb"><path d="M-2-7L30-14H86A30 30 0 1 1 57.100 8L-2 8z"/></clipPath>
   <path d="M-2-7L30-14H86A30 30 0 1 1 57.100 8L-2 8z" fill="#c3ccda" stroke="${K}" stroke-width="5.500" stroke-linejoin="round"/>
   <g clip-path="url(#wb)"><path d="M-4-16H120V-9H-4z" fill="#f7f9fc"/><path d="M-4 2H57V8H-4z" fill="#8591a7"/><path d="M116 16A30 30 0 0 1 56 20 34 34 0 0 0 110-2z" fill="#8591a7"/></g>
   <circle cx="86" cy="16" r="20" fill="url(#wd)" stroke="#6c778c" stroke-width="2.500"/><path d="M72 13A15 15 0 0 1 84 2" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M99 22A15 15 0 0 1 90 30" fill="none" stroke="#eef2f8" stroke-width="2.500" stroke-linecap="round"/>
   <path d="M42-15H68L60 4H56z" fill="#1d212d" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><path d="M68-14L60 4" stroke="#f2f5fa" stroke-width="2.500"/><circle cx="${57+v*2}" cy="${b>.5?-5-Math.abs(v)*2:-3}" r="4.500" fill="#d98a4a" stroke="#8a4a1c" stroke-width="1.500"/>
   <path d="M34-14V8M38-14V8" stroke="#6c778c" stroke-width="2"/></g>
  <path d="M286 311Q283 330 303 331 323 331 325 318 319 314 316 306 302 300 290 304 286 311z" fill="${W}"/><path d="M285 312Q284 331 304 331 322 331 325 319" fill="none" stroke="${K}" stroke-width="5.500" stroke-linecap="round"/><path d="M296 321Q304 325 312 321" fill="none" stroke="#d9cfd6" stroke-width="4" stroke-linecap="round"/>
  <path d="M268 286Q264 310 284 312 296 312 301 303 308 314 322 311 336 307 332 286L300 284z" fill="${W}"/><path d="M267 294Q267 311 284 312 296 312 301 302 308 314 322 311 334 307 333 292" fill="none" stroke="${K}" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M301 303V287" stroke="${K}" stroke-width="5"/>
  <path d="M288 274h24L300 287z" fill="#ef7f7c" stroke="${K}" stroke-width="4.500" stroke-linejoin="round"/></g>
  
  ${fore(EL[1].R,[+wx,+wy])}
  <g transform="${D} rotate(${(v*.9).toFixed(1)}) scale(1.12)"><path d="M90 66Q104 22 84-12 68-36 44-34L24-32Q6-30 6-16 6-5 18-3-2-3-2 9-2 21 14 22 2 23 3 34 5 46 22 46 38 50 46 86z" fill="${W}" stroke="${K}" stroke-width="6.200" stroke-linejoin="round"/>
   <path d="M82-10Q102 24 88 66L70 74Q88 30 66-22z" fill="#dcd3dc"/>
   <path d="M17-3Q28-4 38-1M13 22Q26 21 36 23M22 46Q32 45 38 40" fill="none" stroke="${K}" stroke-width="5.500" stroke-linecap="round"/><path d="M16-23Q22-25 28-24M8 6Q14 3 21 4M12 32Q17 30 23 31" fill="none" stroke="#dcd3dc" stroke-width="4" stroke-linecap="round"/></g>
  <g transform="translate(${wx} ${wy}) rotate(-22)"><rect x="-49" y="-10" width="98" height="30" rx="4" fill="#fff" stroke="${K}" stroke-width="7"/><rect x="20" y="-6" width="25" height="22" fill="#cfd3de"/><circle cx="-33" cy="5" r="4.500" fill="#c9ced9" stroke="${K}" stroke-width="2.500"/></g>`; }
// แขนชูใบ: ฝ่ามือหันหาคนดูอยู่หลังใบ นิ้วโป้งพับมาหนีบหน้าใบ
function card(L,t,back){ const P=t*6.283, an=kf(AN[L],t), lg=kf(LG[L],t), rot=7+lg, c=L===3?['#ff5a52','#d61f2f','#a30f20']:['#ffe45a','#ffc916','#d99a00'], g=((t*1.6)%1.6)*1.0;
  let rays=''; for(let i=0;i<14;i++){const a=i*Math.PI/7+(L===3?0:.1),r1=150+((i%2)?14:0),r2=r1+26+(i%2?8:0);rays+=`<path d="M${(Math.cos(a)*r1).toFixed(1)} ${(Math.sin(a)*r1).toFixed(1)}L${(Math.cos(a)*r2).toFixed(1)} ${(Math.sin(a)*r2).toFixed(1)}"/>`;}
  if(back) return `<g transform="translate(520 166)"><circle r="190" fill="url(#gl)" opacity=".9"/><g stroke="${L===3?'#ffd9a0':'#fff7cf'}" stroke-width="9" stroke-linecap="round" opacity=".95">${rays}</g></g>`;
  return `<g>
   ${fore([EX,EY],rotW(an))}
   <g transform="rotate(${an} ${EX} ${EY})">
   ${HB}
   <g transform="translate(526 156) rotate(${rot.toFixed(2)})"><rect x="-70" y="-101" width="152" height="204" rx="17" fill="#000" opacity=".22" transform="translate(5 7)"/><rect x="-76" y="-108" width="152" height="204" rx="17" fill="${c[1]}" stroke="${K}" stroke-width="7"/><clipPath id="cc"><rect x="-72" y="-104" width="144" height="196" rx="14"/></clipPath><g clip-path="url(#cc)"><path d="M-80-110H80V-30Q0-66-80-14z" fill="${c[0]}"/><rect x="-80" y="76" width="160" height="26" fill="${c[2]}" opacity=".7"/><path d="M${-190+g*260}-120h34l-70 240h-34z" fill="#fff" opacity=".55"/></g><rect x="-64" y="-96" width="128" height="180" rx="10" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/>
    <text y="-20" text-anchor="middle" font-size="84" font-weight="700" fill="${L===3?'#fff':K}" ${F}>${L===3?'5+':'3'}</text><text x="8" y="24" text-anchor="middle" font-size="38" font-weight="700" fill="${L===3?'#fff':K}" ${F}>วัน</text></g>
   ${HT}</g></g>`; }
function title(L,c,t){ const s=1, T={1:['ปรี๊ด!','สะกิดเบาๆ นะ',150],2:['ใบเหลือง!','จ่ายได้แล้วนะ',84],3:['ใบแดง!!','จ่ายด่วนเลย!',98]}[L], x=L===1?800:812;
  return `<g transform="translate(${x} ${L===1?190:196}) rotate(-5) scale(${s.toFixed(3)})"><g text-anchor="middle" font-size="${T[2]}" font-weight="800" ${F} stroke-linejoin="round"><text x="5" y="10" fill="${c.ts}" stroke="${K}" stroke-width="26">${T[0]}</text><text x="4" y="8" fill="${c.ts}" stroke="${c.ts}" stroke-width="12">${T[0]}</text><text fill="#fff" stroke="${c.ts}" stroke-width="8" paint-order="stroke">${T[0]}</text></g></g>
  <g transform="translate(${x} 280)"><rect x="-150" y="-31" width="300" height="62" rx="31" fill="${K}" transform="translate(0 6)"/><rect x="-150" y="-31" width="300" height="62" rx="31" fill="#fff" stroke="${K}" stroke-width="5"/><text y="12" text-anchor="middle" font-size="33" font-weight="700" fill="${c.pill}" ${F}>${T[1]}</text></g>`; }
window.draw=(L,t)=>{const c=TH[L]; return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="546" viewBox="0 0 1024 546"><defs>
 <linearGradient id="sky" x2="0" y2="1"><stop offset="0" stop-color="${c.sky[0]}"/><stop offset=".25" stop-color="${c.sky[1]}"/><stop offset=".5" stop-color="${c.sky[2]}"/></linearGradient>
 <linearGradient id="pg" x2="0" y2="1"><stop offset="0" stop-color="${L===3?'#0a1430':L===2?'#ffcf7a':'#eaffd8'}" stop-opacity="${L===3?.35:.4}"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#06301a" stop-opacity=".45"/></linearGradient>
 <radialGradient id="gl"><stop offset="0" stop-color="${c.glow}" stop-opacity=".95"/><stop offset=".55" stop-color="${c.glow}" stop-opacity=".4"/><stop offset="1" stop-color="${c.glow}" stop-opacity="0"/></radialGradient><radialGradient id="lg"><stop offset="0" stop-color="#fffbe0" stop-opacity=".95"/><stop offset="1" stop-color="#fff2b0" stop-opacity="0"/></radialGradient>
 <radialGradient id="bs" cx=".35" cy=".3" r=".8"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#10203a" stop-opacity=".45"/></radialGradient>
 <linearGradient id="sh" x2="1" y2="1"><stop offset="0" stop-color="#4a4f63"/><stop offset=".45" stop-color="#2b2e3c"/><stop offset="1" stop-color="#1c1d28"/></linearGradient>
 <linearGradient id="sa" gradientUnits="userSpaceOnUse" x1="190" y1="400" x2="150" y2="500"><stop offset="0" stop-color="#3f4356"/><stop offset="1" stop-color="#2b2e3c"/></linearGradient><linearGradient id="wd" x2="1" y2="1"><stop offset="0" stop-color="#e6ebf3"/><stop offset="1" stop-color="#93a0b6"/></linearGradient><linearGradient id="rd" x2="0" y2="1"><stop offset=".15" stop-color="#ff4a3a" stop-opacity="0"/><stop offset="1" stop-color="#ff4a3a" stop-opacity=".42"/></linearGradient><linearGradient id="ch" x2="0" y2="1"><stop offset="0" stop-color="#fdfeff"/><stop offset=".45" stop-color="#cbd3e0"/><stop offset=".6" stop-color="#96a1b5"/><stop offset="1" stop-color="#dfe5ee"/></linearGradient></defs>
 <g filter="blur(1.1px)">${stadium(L,c,t)}</g>${ball(948,452,40,L===1?18:L===2?-20:40)}${L>1?card(L,t,1):''}${torso(L)}${cat(L,t)}${larm(L,t)}${L===1?whistle(t):card(L,t)}${title(L,c,t)}</svg>`};
