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
const ball=(x,y,r,a)=>`<ellipse cx="${x+6}" cy="${y+r*.96}" rx="${r*1.15}" ry="${r*.24}" fill="#0b1a10" opacity=".35"/><g transform="translate(${x} ${y})"><circle r="${r}" fill="#fff"/><g transform="rotate(${a})"><path d="M0-${r*.38}L${r*.36}-${r*.12} ${r*.22} ${r*.31}-${r*.22} ${r*.31}-${r*.36}-${r*.12}z" fill="${K}"/>${[0,72,144,216,288].map(q=>`<g transform="rotate(${q})"><path d="M0-${r*.38}V-${r*.7}" stroke="${K}" stroke-width="2.500"/><path d="M-${r*.27}-${r*.8}L0-${r*.66} ${r*.27}-${r*.8} ${r*.18}-${r*.98}h-${r*.36}z" fill="${K}"/></g>`).join('')}</g><circle r="${r}" fill="url(#bs)"/><circle r="${r}" fill="none" stroke="${K}" stroke-width="4"/></g>`;
// แมวกรรมการ: หัว + เสื้อ
function cat(L,t){ const P=t*6.283, s=Math.sin(P);
  const puff=L===1?1+.09*Math.max(0,Math.sin(P*2)):1, hy=L===3?Math.round(Math.sin(P*3)*1.4):L===2?0:Math.round(Math.max(0,Math.sin(P*2))*-3);
  const ear=(sx,c)=>`<g transform="scale(${sx} 1)"><path d="M-104-34Q-122-124-104-140-72-138-34-92z" fill="${c}" stroke="${K}" stroke-width="7" stroke-linejoin="round"/><path d="M-93-62Q-101-106-95-116-79-111-58-88z" fill="#f7a9a4"/></g>`;
  const eye=x=>L===1?`<g transform="translate(${x} -6)"><path d="M-19 4Q0-19 19 4" fill="none" stroke="${K}" stroke-width="8" stroke-linecap="round"/></g>`
    :`<g transform="translate(${x} -4)"><clipPath id="ey${x<0?1:2}"><path d="M${x<0?-30:30} ${L===3?-25:-14}L${x<0?30:-30} ${L===3?-3:-8}V40H${x<0?-30:30}z"/></clipPath><g clip-path="url(#ey${x<0?1:2})"><ellipse rx="19" ry="${L===3?20:19}" fill="${K}"/><circle cx="6" cy="${L===3?-3:-4}" r="6" fill="#fff"/><circle cx="-6" cy="9" r="3" fill="#fff"/></g><path d="M${x<0?-29:29} ${L===3?-29:-18}L${x<0?25:-25} ${L===3?-7:-12}" stroke="${K}" stroke-width="10" stroke-linecap="round"/></g>`;
  return `<g transform="translate(300 0)">
   <path d="M-168 560Q-170 408-92 378L-40 360H40L92 378Q170 408 168 560z" fill="url(#sh)" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>
   <path d="M-112 560Q-116 470-104 430M112 560Q116 470 104 430" stroke="#000" stroke-width="5" opacity=".35" fill="none"/>
   <path d="M-46 356L-66 384-20 424 0 392 20 424 66 384 46 356z" fill="#fff" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
   <g transform="translate(-74 474)"><path d="M0-27L25-17V4Q25 23 0 33-25 23-25 4V-17z" fill="#ffd34d" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><g fill="${K}"><ellipse cy="9" rx="9" ry="7"/><circle cx="-10" cy="-1" r="3.600"/><circle cx="-3.500" cy="-6" r="3.800"/><circle cx="3.500" cy="-6" r="3.800"/><circle cx="10" cy="-1" r="3.600"/></g></g>
   ${L>1?`<path d="M-44 384Q-20 470 20 474M44 384Q50 440 26 470" fill="none" stroke="#e23b3b" stroke-width="7"/><g transform="translate(22 482) rotate(12)"><path d="M-6-9H34v13H12z" fill="#d9dee8" stroke="${K}" stroke-width="4.500" stroke-linejoin="round"/><circle r="15" fill="#eef1f7" stroke="${K}" stroke-width="4.500"/><circle r="6" fill="#aab3c4"/></g>`:''}
   <g transform="translate(0 ${(250+hy).toFixed(1)})">${ear(1,W)}${ear(-1,'#f3a24a')}
    <path d="M0-104C78-104 128-56 128 8 128 74 76 116 0 116S-128 74-128 8C-128-56-78-104 0-104z" fill="${W}"/><clipPath id="hc"><path d="M0-104C78-104 128-56 128 8 128 74 76 116 0 116S-128 74-128 8C-128-56-78-104 0-104z"/></clipPath>
    <g clip-path="url(#hc)"><path d="M22-112C30-60 44-26 92-14 124-8 140-20 140-20V-120z" fill="#f3a24a"/><path d="M-34-112Q-24-62-2-62T28-112z" fill="#5a4a4a"/><path d="M-130 60Q0 150 130 60V130H-130z" fill="#d9cfd6" opacity=".55"/>${L===3?`<rect x="-130" y="-70" width="260" height="190" fill="url(#rd)"/>`:''}</g>
    <path d="M0-104C78-104 128-56 128 8 128 74 76 116 0 116S-128 74-128 8C-128-56-78-104 0-104z" fill="none" stroke="${K}" stroke-width="7"/>
    <path d="M-124 22l-40-9M-124 42l-38 5M124 22l40-9M124 42l38 5" stroke="${K}" stroke-width="4.500" stroke-linecap="round"/>
    ${eye(-52)}${eye(52)}
    ${L===1?`<g fill="#ffb9ae"><ellipse cx="${-80*puff}" cy="40" rx="${27*puff}" ry="${22*puff}"/><ellipse cx="${80*puff}" cy="34" rx="${27*puff}" ry="${20*puff}"/></g><path d="M${-106*puff} 52Q${-96*puff} ${76*puff}-66 74" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round" opacity=".6"/>`:`<ellipse cx="-82" cy="42" rx="18" ry="11" fill="${L===3?'#ff8d7d':'#ffc0b8'}"/><ellipse cx="82" cy="42" rx="18" ry="11" fill="${L===3?'#ff8d7d':'#ffc0b8'}"/>`}
    <path d="M-12 24h24L0 37z" fill="#ef7f7c" stroke="${K}" stroke-width="4.500" stroke-linejoin="round"/>
    ${L===2?`<path d="M0 38V47M-24 60Q-12 48 0 49 12 48 24 60" fill="none" stroke="${K}" stroke-width="6.500" stroke-linecap="round"/>`:L===3?`<path d="M-34 86Q-40 50 0 50T34 86Q18 78 0 78T-34 86z" fill="#8f1626" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M-24 56l5 13 8-15zM24 56l-5 13-8-15z" fill="#fff"/>`:''}
    ${L===3?`<g transform="translate(-92 -58)" stroke="#e2333f" stroke-width="7" stroke-linecap="round" fill="none"><path d="M-14-4q12 2 10-12M4-16q-1 13 12 12M16 5q-13-1-12 12M-4 17q1-13-12-12" transform="scale(${(1+.12*Math.sin(P*2)).toFixed(2)})"/></g>`:''}
   </g></g>`; }
// นกหวีดคาบในปาก: ปลายอยู่ในปาก ริมฝีปากทับ ตัวนกหวีดชี้ออกขวา สายคล้องคอเกี่ยวที่ห่วงท้าย
function whistle(t){ const P=t*6.283, j=Math.round(Math.sin(P*4)*1.5), hy=Math.round(Math.max(0,Math.sin(P*2))*-3); let w='';
  for(let i=0;i<3;i++){const u=(t*2+i/3)%1,r=30+u*120;w+=`<path d="M${(r*Math.cos(-.75)).toFixed(1)} ${(r*Math.sin(-.75)).toFixed(1)}A${r} ${r} 0 0 1 ${(r*Math.cos(.3)).toFixed(1)} ${(r*Math.sin(.3)).toFixed(1)}" fill="none" stroke="#fff" stroke-width="${(11-6*u).toFixed(1)}" stroke-linecap="round" opacity="${(u<.15?u/.15:1-u).toFixed(2)}"/>`;}
  const cord=(d)=>`<path d="${d}" fill="none" stroke="${K}" stroke-width="13" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#e23b3b" stroke-width="6.500" stroke-linecap="round"/>`;
  return `${cord('M250 380Q268 456 350 452 440 446 447 372')}${cord('M350 380Q372 424 408 416 440 406 447 372')}
  <g transform="translate(${452+j} ${330})">${w}</g>
  <g transform="translate(0 ${hy})">
  <g transform="translate(${301} ${305}) rotate(${(13+j*.7).toFixed(2)}) scale(1.28)">
   <circle cx="121" cy="14" r="9" fill="none" stroke="${K}" stroke-width="10"/><circle cx="121" cy="14" r="9" fill="none" stroke="#dfe5ee" stroke-width="4"/>
   <path d="M-2-7L30-14H86A30 30 0 1 1 57.100 8L-2 8z" fill="url(#ch)" stroke="${K}" stroke-width="5.500" stroke-linejoin="round"/>
   <circle cx="86" cy="16" r="21" fill="#b9c3d3" stroke="#7d889c" stroke-width="2.500"/><path d="M71 12A16 16 0 0 1 88 0" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/>
   <path d="M43-14H66L55 3z" fill="#2c3140" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><circle cx="${57+(Math.sin(P*4)>0?1:0)}" cy="${-7}" r="4" fill="#e8833a"/>
   <path d="M8-5.500L31-10H39" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/></g>
  <path d="M286 311Q283 330 303 331 323 331 325 318 319 314 316 306 302 300 290 304 286 311z" fill="${W}"/><path d="M285 312Q284 331 304 331 322 331 325 319" fill="none" stroke="${K}" stroke-width="5.500" stroke-linecap="round"/>
  <path d="M268 286Q264 310 284 312 296 312 301 303 308 314 322 311 336 307 332 286L300 284z" fill="${W}"/><path d="M267 294Q267 311 284 312 296 312 301 302 308 314 322 311 334 307 333 292" fill="none" stroke="${K}" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M301 303V287" stroke="${K}" stroke-width="5"/>
  <path d="M288 274h24L300 287z" fill="#ef7f7c" stroke="${K}" stroke-width="4.500" stroke-linejoin="round"/></g>`; }
// แขนชูใบ: ฝ่ามือหันหาคนดูอยู่หลังใบ นิ้วโป้งพับมาหนีบหน้าใบ
function card(L,t,back){ const P=t*6.283, up=Math.round(L===3?Math.sin(P*2)*6:Math.sin(P)*6), rot=7, c=L===3?['#ff5a52','#d61f2f','#a30f20']:['#ffe45a','#ffc916','#d99a00'], g=((t*1.6)%1.6)*1.0;
  let rays=''; for(let i=0;i<14;i++){const a=i*Math.PI/7+(L===3?0:.1),r1=150+((i%2)?14:0),r2=r1+26+10*Math.sin(P*2+i);rays+=`<path d="M${(Math.cos(a)*r1).toFixed(1)} ${(Math.sin(a)*r1).toFixed(1)}L${(Math.cos(a)*r2).toFixed(1)} ${(Math.sin(a)*r2).toFixed(1)}"/>`;}
  if(back) return `<g transform="translate(520 166)"><circle r="190" fill="url(#gl)" opacity=".9"/><g stroke="${L===3?'#ffd9a0':'#fff7cf'}" stroke-width="9" stroke-linecap="round" opacity=".95">${rays}</g></g>`;
  const arm='M404 452Q418 520 458 508 500 490 514 352';
  return `<g transform="translate(0 ${up.toFixed(1)})">
   <path d="${arm}" fill="none" stroke="${K}" stroke-width="90" stroke-linejoin="round"/><path d="M402 446L404 452Q418 520 458 508 500 490 514 372" fill="none" stroke="#2b2e3c" stroke-width="76" stroke-linejoin="round" stroke-linecap="round"/><path d="M452 482Q478 462 490 372" fill="none" stroke="#5a6078" stroke-width="7" stroke-linecap="round" opacity=".7"/><path d="M470 540Q524 500 540 384" fill="none" stroke="#15161f" stroke-width="10" stroke-linecap="round" opacity=".55"/>
   <path d="M474 338Q468 314 465 292 460 240 488 226H560Q586 238 582 276 576 310 562 344z" fill="${W}" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>
   <path d="M580 284Q575 312 567 336 556 326 559 304 565 288 580 284z" fill="#f3a24a"/>
   <path d="M514 306Q513 296 521 291 531 284 541 291 549 296 548 306 545 317 531 313 517 317 514 306z" fill="#f59c98"/>
   <path d="M464 330L566 343 562 371 460 358z" fill="#fff" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>
   <g transform="translate(526 156) rotate(${rot.toFixed(2)})"><rect x="-70" y="-101" width="152" height="204" rx="17" fill="#000" opacity=".22" transform="translate(5 7)"/><rect x="-76" y="-108" width="152" height="204" rx="17" fill="${c[1]}" stroke="${K}" stroke-width="7"/><clipPath id="cc"><rect x="-72" y="-104" width="144" height="196" rx="14"/></clipPath><g clip-path="url(#cc)"><path d="M-80-110H80V-30Q0-66-80-14z" fill="${c[0]}"/><rect x="-80" y="76" width="160" height="26" fill="${c[2]}" opacity=".7"/><path d="M${-190+g*260}-120h34l-70 240h-34z" fill="#fff" opacity=".55"/></g><rect x="-64" y="-96" width="128" height="180" rx="10" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/>
    <text y="-20" text-anchor="middle" font-size="84" font-weight="700" fill="${L===3?'#fff':K}" ${F}>${L===3?'5+':'3'}</text><text x="8" y="24" text-anchor="middle" font-size="38" font-weight="700" fill="${L===3?'#fff':K}" ${F}>วัน</text></g>
   <path d="M474 262Q470 226 484 212 500 200 513 214 522 228 512 250 504 268 508 290" fill="#000" opacity=".2" transform="translate(6 6)"/>
   <path d="M467 292Q458 250 474 220 488 200 506 212 520 224 511 248 501 268 504 290L498 306 474 308z" fill="${W}"/><path d="M465 292Q458 250 474 220 488 200 506 212 520 224 511 248 501 268 504 290" fill="none" stroke="${K}" stroke-width="7" stroke-linecap="round"/><path d="M482 226Q488 217 497 221" fill="none" stroke="#d9cfd6" stroke-width="5" stroke-linecap="round"/></g>`; }
function title(L,c,t){ const s=L===1?1+.03*Math.sin(t*6.283*2):1, T={1:['ปรี๊ด!','สะกิดเบาๆ นะ',150],2:['ใบเหลือง!','จ่ายได้แล้วนะ',84],3:['ใบแดง!!','จ่ายด่วนเลย!',98]}[L], x=L===1?800:812;
  return `<g transform="translate(${x} ${L===1?190:196}) rotate(-5) scale(${s.toFixed(3)})"><g text-anchor="middle" font-size="${T[2]}" font-weight="800" ${F} stroke-linejoin="round"><text x="5" y="10" fill="${c.ts}" stroke="${K}" stroke-width="26">${T[0]}</text><text x="4" y="8" fill="${c.ts}" stroke="${c.ts}" stroke-width="12">${T[0]}</text><text fill="#fff" stroke="${c.ts}" stroke-width="8" paint-order="stroke">${T[0]}</text></g></g>
  <g transform="translate(${x} 280)"><rect x="-150" y="-31" width="300" height="62" rx="31" fill="${K}" transform="translate(0 6)"/><rect x="-150" y="-31" width="300" height="62" rx="31" fill="#fff" stroke="${K}" stroke-width="5"/><text y="12" text-anchor="middle" font-size="33" font-weight="700" fill="${c.pill}" ${F}>${T[1]}</text></g>`; }
window.draw=(L,t)=>{const c=TH[L]; return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="546" viewBox="0 0 1024 546"><defs>
 <linearGradient id="sky" x2="0" y2="1"><stop offset="0" stop-color="${c.sky[0]}"/><stop offset=".25" stop-color="${c.sky[1]}"/><stop offset=".5" stop-color="${c.sky[2]}"/></linearGradient>
 <linearGradient id="pg" x2="0" y2="1"><stop offset="0" stop-color="${L===3?'#0a1430':L===2?'#ffcf7a':'#eaffd8'}" stop-opacity="${L===3?.35:.4}"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#06301a" stop-opacity=".45"/></linearGradient>
 <radialGradient id="gl"><stop offset="0" stop-color="${c.glow}" stop-opacity=".95"/><stop offset=".55" stop-color="${c.glow}" stop-opacity=".4"/><stop offset="1" stop-color="${c.glow}" stop-opacity="0"/></radialGradient><radialGradient id="lg"><stop offset="0" stop-color="#fffbe0" stop-opacity=".95"/><stop offset="1" stop-color="#fff2b0" stop-opacity="0"/></radialGradient>
 <radialGradient id="bs" cx=".35" cy=".3" r=".8"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#10203a" stop-opacity=".45"/></radialGradient>
 <linearGradient id="sh" x2="1" y2="1"><stop offset="0" stop-color="#4a4f63"/><stop offset=".45" stop-color="#2b2e3c"/><stop offset="1" stop-color="#1c1d28"/></linearGradient>
 <linearGradient id="rd" x2="0" y2="1"><stop offset=".15" stop-color="#ff4a3a" stop-opacity="0"/><stop offset="1" stop-color="#ff4a3a" stop-opacity=".42"/></linearGradient><linearGradient id="ch" x2="0" y2="1"><stop offset="0" stop-color="#fdfeff"/><stop offset=".45" stop-color="#cbd3e0"/><stop offset=".6" stop-color="#96a1b5"/><stop offset="1" stop-color="#dfe5ee"/></linearGradient></defs>
 <g filter="blur(1.1px)">${stadium(L,c,t)}</g>${ball(948,452,40,L===1?18:L===2?-20:40)}${L>1?card(L,t,1):''}${cat(L,t)}${L===1?whistle(t):card(L,t)}${title(L,c,t)}</svg>`};
