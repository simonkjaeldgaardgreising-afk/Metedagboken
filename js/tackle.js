/* Metedagboken – Tacklebox: riggar och beten med kategorier, bilder och ikoner.
   Riggar: en post (kind 'settings', id settings-rigs) med rigs:[{id,name,hook,hooklink,lead,notes,photo,icon}] och photos (alla riggbilder, så att
   synken och säkerhetskopian tar med dem, se photoIds). Namnen föreslås när du väljer rigg på ett spö.
   Beten: en post per bete (kind 'bait') {id,name,cat,notes,icon,photos:[id]} och en per kategori (kind 'bcat') {id,name,parent,icon,photos:[id]}.
   En kategori utan parent är en huvudkategori, med parent en undergrupp. Två nivåer.
   Beten i dagboken som saknar post visas under Inte sorterade. Namnet (normB) kopplar ihop betet med passen. */

/* ---------- ikoner ---------- */
const TB_ICONS=(()=>{
  const M='#9aa9b1',D='#6d7f88';
  const ball=(x,y,r,c,h)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x-r*.35}" cy="${y-r*.35}" r="${r*.25}" fill="${h}"/>`;
  const eye=(x,y,r=2.4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${r*.5}" fill="#1b2a30"/>`;
  /* Riggar och naturliga beten är ritade efter ägarens referensbilder. Volymen görs med tre toner (mörk, färg, ljus), utan
     toningar: en toning behöver ett id, och samma ikon kan finnas flera gånger på sidan. */
  const st=(d,c,w,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
  const orb=(x,y,r,c,d,h)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${d}"/><circle cx="${x-r*.1}" cy="${y-r*.12}" r="${r*.87}" fill="${c}"/><ellipse cx="${x-r*.36}" cy="${y-r*.42}" rx="${r*.3}" ry="${r*.2}" transform="rotate(-35 ${x-r*.36} ${y-r*.42})" fill="${h}"/>`;
  const at=(x,y,a,k,g)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${g}</g>`;
  const steel=(d,w=2.8)=>st(d,'#5c6c75',w)+st(d,'#a9b7be',w*.55);
  /* Trekrok längs x-axeln: öglan i origo, långt skaft och spetsarna bakåt längs skaftet. treb = samma krok hängande rakt ner. */
  const tre=`<circle r="1.8" fill="none" stroke="#7f8f98" stroke-width="1.4"/>`+steel('M9 0C13 .4 15 1.2 14.6 2.4 14 3.4 12 3 10 2.6',1.7)+steel('M1.8 0H9C14 0 17-1.8 16.6-4.5 16.2-7 12.5-6.8 7.5-6',2)+steel('M9 0C14 0 17 1.8 16.6 4.5 16.2 7 12.5 6.8 7.5 6',2)+st('M9.6-6.3L11.4-4.8M9.6 6.3L11.4 4.8','#8796a0',1);
  const treb=(x,y,k=.85)=>at(x,y,90,k,tre);
  const tunna=(c,d,h)=>`<path d="M-4-9.5C-1.5-10.3 1.5-10.3 4-9.5 6-8.8 6.6-7.3 6.3-5.5 5.5-2 5.5 2 6.3 5.5 6.6 7.3 6 8.8 4 9.5 1.5 10.3-1.5 10.3-4 9.5-6 8.8-6.6 7.3-6.3 5.5-5.5 2-5.5-2-6.3-5.5-6.6-7.3-6-8.8-4-9.500z" fill="${d}"/><path d="M-4-8.900C-2-9.6 0-9.6 2-9 3.9-8.4 4.6-7.2 4.3-5.5 3.5-2 3.5 2 4.3 5.3 4.5 7 3.7 8.2 2 8.7 0 9.3-2 9.3-4 8.8-5.5 8.3-6 7-5.7 5.4-4.9 2-4.9-2-5.7-5.4-6-7-5.5-8.3-4-8.900z" fill="${c}"/><path d="M-3.3-6.300C-2.5-3-2.5-1-2.8 2" fill="none" stroke="${h}" stroke-width="1.7" stroke-linecap="round"/>`;
  /* Kropp med varierande tjocklek längs en böj: p = startpunkt och sedan sex tal per kubisk böj, w(t) = halva tjockleken, t 0–1 */
  const kropp=(p,w)=>{const n=(p.length-2)/6,pt=t=>{const i=Math.min(n-1,Math.floor(t*n)),u=t*n-i,q=p.slice(i*6,i*6+8),B=[(1-u)**3,3*u*(1-u)**2,3*u*u*(1-u),u**3],D=[-3*(1-u)**2,3*(1-u)**2-6*u*(1-u),6*u*(1-u)-3*u*u,3*u*u],
      f=(c,k)=>c.reduce((a,b,m)=>a+b*q[m*2+k],0),dx=f(D,0),dy=f(D,1),l=Math.hypot(dx,dy)||1;return {x:f(B,0),y:f(B,1),nx:-dy/l,ny:dx/l}};
    const at2=(t,k)=>{const a=pt(t),r=w(t)*k;return `${(a.x+a.nx*r).toFixed(1)} ${(a.y+a.ny*r).toFixed(1)}`};
    return {ut:(a=0,b=1,k=1)=>{const T=Array.from({length:61},(_,i)=>a+(b-a)*i/60);return 'M'+T.map(t=>at2(t,k)).join('L')+'L'+T.reverse().map(t=>at2(t,-k)).join('L')+'z'},
      ring:(t,k=.85)=>`M${at2(t,k)}L${at2(t,-k)}`,linje:(a,b,k)=>'M'+Array.from({length:25},(_,i)=>at2(a+(b-a)*i/24,k)).join('L'),pt}};
  const fyll=(d,c,x='')=>`<path d="${d}" fill="${c}"${x}/>`;
  /* Maggot: trubbig ände med två små ögon (t=0), spetsig stjärt (t=1) */
  const larv=p=>{const K=kropp(p,t=>4.1*(t<.12?Math.sqrt(1-(1-t/.12)**2):t<.35?1:1-.93*((t-.35)/.65)**1.5)),e=K.pt(.075),o=k=>`<circle cx="${(e.x+e.nx*1.5*k).toFixed(1)}" cy="${(e.y+e.ny*1.5*k).toFixed(1)}" r=".85" fill="#3a2a20"/>`,d=K.ut();
    return fyll(d,'#eadbb0',' stroke="#a88a5a" stroke-width="1.1" stroke-linejoin="round"')+st([.2,.3,.4,.5,.6,.7,.8].map(t=>K.ring(t)).join(''),'#c4a874',.8)+st(K.linje(.18,.72,-.42),'#fdf8e4',1.4)+o(1)+o(-1)};
  const fodk=`<path d="M-5.5-4C-3-8 3-8 5.5-4 7 0 4.5 5 2 7.5 1 8.5-1 8.5-2 7.5-4.5 5-7 0-5.5-4z" fill="#c4740c"/><path d="M-5-4C-3-7.5 2-7.5 4.2-4.5 5.5-1 3 4 .8 6.5-1 7.5-2 7-2.8 6-5 3-6.2-1-5-4z" fill="#f2a51e"/><path d="M-2.5-3.5C-.5-4.5 1.5-3 1.2 0 1 2.5 0 4-.8 4.5-2.5 3-3.5-1-2.5-3.5z" fill="#ffd564"/><path d="M-2 6C-1 5.2 1 5.2 2 6 1.8 8.6-1.8 8.6-2 6z" fill="#e8d6a4"/>`;
  const burk=`<path d="M-5-6C-2-7.5 3-7.5 5.5-6 7-2 6.5 3 4 6.5 1 7.5-2 7.5-4.5 6.5-6.5 3-7-2-5-6z" fill="#dba20c"/><path d="M-5-5.5C-2-7 2-7 4-5.8 5.5-2 5 2.5 2.8 5.8 0 6.8-2.5 6.8-4.2 5.8-6 3-6.3-2-5-5.5z" fill="#ffdc34"/><path d="M-4-4.5C-2-5.5 1-5.5 2.5-4.6 2-2.5-3-2-4.5-2.5z" fill="#fff6bd"/><path d="M-3.5 1C-3.2 2.5-2.8 3.5-2.2 4.3" fill="none" stroke="#fff0a0" stroke-width="1.2" stroke-linecap="round"/>`;
  const tiger=`<circle r="9" fill="#96571f"/><circle cx="-.7" cy="-.9" r="8.1" fill="#e2ab60"/><path d="M-7.2 0C-5 2.5-2 2 0 3.500M1-7.500C3.5-6 5-4 5.800-1.500M-4 5.500C-2 6.5 0 6 2 6.8" fill="none" stroke="#a5642a" stroke-width="1.3" stroke-linecap="round"/><path d="M-1-1l1.800-.6M2.5-3l.8 1.300M-4.5-1.500l1.300.4M-1.5 1.800l-.2.1" stroke="#8a4e1c" stroke-width="1.2" stroke-linecap="round"/><ellipse cx="-3" cy="-5" rx="2.8" ry="1.5" transform="rotate(-25 -3 -5)" fill="#fde7b6"/><path d="M3 2.500l1.500.5 1.700-1 .3 2.200 1 1.300-1.800.8-.9 1.5-1.300-1.5-1.700.1.800-1.800z" fill="#432010"/>`;
  const para=`<path d="M-16 3C-15-6-5-11 5-9 12-7.5 17-2 16 2 14 7 5 9-4 9-11 9-16 7-16 3z" fill="#5a2a17"/><path d="M-13 4C-11-3-3-7 5-6 11-5 14.5-1 13.8 1.5 12 5 4 6.8-4 7-9 7-13 6.5-13 4z" fill="#f0d99a"/><path d="M-10 4C-8 0-2-3.5 4-3.5" fill="none" stroke="#fdf1cc" stroke-width="1.8" stroke-linecap="round"/><path d="M8-6.5C12-5.5 15-1.5 14.5 1.5 12.5 3 9.5 1 9-1.5 8.8-3 7-4.5 8-6.5z" fill="#7a3a1f"/>`;
  /* Hundfoder: kantrund, torr kula med skrovlig yta */
  const kula='<path d="M-6-7.5Q0-9.6 6-7.5Q8.8-6 8.8 0Q8.8 6 6.2 7.4Q0 9.4-6.2 7.4Q-8.8 6-8.8 0Q-8.8-6-6-7.5Z" fill="#6b4120"/><path d="M-6-7.5Q0-9.6 6-7.5Q8.2-6.3 8 0Q7.6 4.8 4.8 5.4Q-1 6.8-6 5.2Q-8.8 4-8.8-1Q-8.6-6.2-6-7.5Z" fill="#9c6735"/><path d="M-5.6-6Q-2-8 2-7.2Q3-5.4 .4-4.6Q-3.6-3.6-4.8-1.4Q-6.4 1.6-7.4 0Q-8-3.8-5.6-6Z" fill="#c08c52"/><g fill="#6b4120"><circle cx="-4.6" cy="1.4" r=".9"/><circle cx="1" cy=".4" r=".8"/><circle cx="5" cy="2.4" r=".9"/><circle cx="-1.2" cy="4" r=".8"/></g><g fill="#e0b27a"><circle cx="-2.6" cy="-5" r=".8"/><circle cx="2.4" cy="-5.4" r=".7"/><circle cx="-6.2" cy="-1" r=".7"/><circle cx="3.6" cy="-1" r=".7"/></g>';
  return {
    krok:['Krok',`<ellipse cx="29.2" cy="5.6" rx="2.1" ry="3.1" transform="rotate(-5 29.2 5.6)" fill="none" stroke="#8a6a2c" stroke-width="1.9"/>`+st('M29.6 9.2L31.8 27C33 36.5 28 43.6 22.5 43.6 17 43.6 14.4 39.5 16 35','#6e5220',3.4)+st('M29.6 9.2L31.8 27C33 36.5 28 43.6 22.5 43.6 17 43.6 14.4 39.5 16 35','#d3ab5c',2)+fyll('M14.3 36.8C14.3 32.5 15.2 28.5 16.8 24.8L17.6 31 20.4 37.4 17.6 35.4 17.4 37z','#d3ab5c',' stroke="#6e5220" stroke-width=".7" stroke-linejoin="round"')],
    harrigg:['Hårrigg',st('M38 19C42 19 44 21 47 20','#8a7a4a',1.6)+st('M25 18C21 17 18 15 13 13','#8a7a4a',1.6)+steel('M35 19H27C19 19 16 24 17 30 18 37 27 40 31 32')+st('M31 32l-3.5 1.2','#8796a0',1.4)+`<circle cx="36.5" cy="19" r="2.4" fill="none" stroke="#7f8f98" stroke-width="1.8"/>`+st('M26 19h6','#6b4a2b',4.2)+at(13,16,55,.72,tunna('#f6efda','#c8b88e','#fff'))+at(8,8,55,.72,tunna('#f6efda','#c8b88e','#fff'))],
    popuprigg:['Popup-rigg',st('M31 44H47','#5b6a72',1.8)+steel('M31 29C30 23 27 19.5 23 18 18 15.5 12 16.5 12.5 21.5 13 24.5 16 26.5 19 30.5')+st('M15.5 25.8l.6-2.6','#8796a0',1.4)+st('M31 29C31.5 33 29 35 29.5 40','#3f5a4c',4)+st('M29.3 33C29.6 31 30 31 30 29.5','#6f8f7c',1.2)+`<ellipse cx="30" cy="44" rx="3.2" ry="1.9" fill="none" stroke="#7f8f98" stroke-width="1.8"/>`+st('M25 18.5V16','#7f8f98',1.8)+st('M23 18.6l2.2 1','#7a3a1f',3.6)+orb(25,8.7,8,'#c2402c','#7e2216','#f3a08c')+`<circle cx="28" cy="6" r=".8" fill="#e9905c"/><circle cx="24" cy="11.5" r=".9" fill="#e9905c"/><circle cx="29" cy="11" r=".7" fill="#7e2216"/>`],
    zig:['Zig-rigg',st('M22 15C20 24 26 30 25 41','#9aa9b1',1.3)+at(18,7,78,.72,tunna('#56646c','#333f46','#8b99a1')+`<path d="M-5.4-2.5C-2-3.5 2-3.5 5.4-2.5 5.2 0 5.2 1 5.4 3 2 4 -2 4-5.4 3-5.2 1-5.2 0-5.4-2.5z" fill="#f5c518"/>`)+steel('M22 15V10C22.5 5 29 3.5 31 7.5 32 10 31 12 30 14',2.2)+st('M30 14l-1.6-1.6','#8796a0',1.2)+`<ellipse cx="14" cy="42" rx="11" ry="4.5" fill="#4c4238"/><ellipse cx="12.5" cy="40.7" rx="8" ry="2.3" fill="#7b6d5e"/><path d="M25 40.5l5-1.5 13 3.4-13 1.9-5-1z" fill="#7d8c77"/>`],
    flote:['Flöte',`<path d="M24 3v10M24 33v12" stroke="${M}" stroke-width="2.4" stroke-linecap="round"/><path d="M24 11c7 0 9 6 9 11H15c0-5 2-11 9-11z" fill="#e8442e"/><path d="M15 22h18c0 7-4 13-9 13s-9-6-9-13z" fill="#f1f4f5" stroke="${M}"/>`],
    sanke:['Sänke',`<circle cx="24" cy="8" r="3.5" fill="none" stroke="${M}" stroke-width="2.4"/><path d="M24 12c4 6 11 14 11 21a11 11 0 0 1-22 0c0-7 7-15 11-21z" fill="${D}"/><path d="M19 27c-2 3-2 7 0 9" stroke="#c3ced3" stroke-width="2.2" fill="none" stroke-linecap="round"/>`],
    trekrok:['Trekrok',at(24,6,90,2.2,tre)],
    boilie:['Boilie',ball(17,29,11,'#a8622c','#e0a06a')+ball(34,17,8.5,'#c23b2b','#f09a8c')+ball(36,36,6.5,'#d99a2b','#ffe0a0')],
    popup:['Popup',at(1.5,.5,0,.95,steel('M34 45C33 38 30 32 25 29.5 19 26.5 12 27.5 12.5 33.5 13 37 16 40 19.5 45')+st('M15.8 39.6l.7-2.8','#8796a0',1.5)+st('M23.5 29.8C24 26 29 25.5 31 29 33 33 34 38 34.5 42','#3f5a4c',2.6)+st('M34.2 41L34.5 46','#3f5a4c',4.4)+st('M23.2 29.2l2.4 1.2','#3f5a4c',4.2)+`<circle cx="27" cy="25.6" r="1.9" fill="none" stroke="#7f8f98" stroke-width="1.6"/>`+orb(27,12.8,11.3,'#ff78a8','#cf3f74','#ffd3e2'))],
    wafter:['Wafter',st('M37 28C41 28 43 27 47 28','#8a7a4a',1.6)+st('M27 29C23 29 21 27 18 25','#8a7a4a',1.6)+steel('M35 28C27 27 19 30 18.5 36 18.5 43 27 45 34 38')+st('M34 38l-3.3.4','#8796a0',1.4)+st('M27 28.5l5-.5','#8a7a4a',4)+`<circle cx="35.8" cy="28" r="2.3" fill="none" stroke="#7f8f98" stroke-width="1.8"/>`+at(15,14,-12,1.35,tunna('#f4405a','#b01f38','#ff9fac'))],
    partikel:['Partiklar',at(33,12,24,.8,para)+at(12,13,-20,1,burk)+at(38,25,62,.95,fodk)+at(24,23,12,.95,tiger)+at(9,27,-38,.95,fodk)+at(16,37,-14,.85,para)+at(39,37,30,.85,tiger)+at(29,39,-8,.95,burk)],
    majs:['Fodermajs',[[24,11,8],[14,23,-22],[34,23,24],[24,25,4],[9,37,-60],[39,37,62],[18,38,16],[30,38,-14]].map(([x,y,a])=>at(x,y,a,1,fodk)).join('')],
    burkmajs:['Burkmajs',[[24,11,-14],[13,20,22],[35,22,-30],[24,28,8],[11,36,-16],[37,38,24]].map(([x,y,a])=>at(x,y,a,1.1,burk)).join('')],
    not:['Tigernöt',[[25,12,20,.98],[12,25,-35,1.05],[36,26,70,1.05],[24,35,5,1.2]].map(([x,y,a,k])=>at(x,y,a,k,tiger)).join('')],
    paranot:['Paranöt',at(22,14,-18,1.08,para)+at(27,34,164,1.15,para)],
    plast:['Plastimitationer',steel('M35.2 13C34.8 19.5 31.5 25 26 25.6 20.5 26 17.3 22.7 17.8 18.7 18.2 15.8 20 13 22.3 10.6')+fyll('M20.2 11.5L25 7.4 23.2 13zM19 14.2L22.6 17.4 20.8 13z','#a9b7be')+st('M33 2.5C33.3 6 35.6 8 35.1 13','#4f7f6c',4)+st('M32.8 3.5C33 5.5 34.4 7 34.7 9','#8fb8a6',1.2)+`<circle cx="30.6" cy="25.8" r="1.8" fill="none" stroke="#7f8f98" stroke-width="1.5"/>`+st('M30.6 27.6V30','#7f8f98',2)+`<ellipse cx="30.6" cy="41.8" rx="8.6" ry="4.7" fill="#b81f63"/><ellipse cx="30.200000000000003" cy="41.3" rx="7.9" ry="4" fill="#ff4f9c"/><ellipse cx="27.6" cy="39.8" rx="3" ry="1" fill="#ffc4dd"/>`+`<ellipse cx="31.2" cy="33.6" rx="8.6" ry="4.7" fill="#b81f63"/><ellipse cx="30.8" cy="33.1" rx="7.9" ry="4" fill="#ff4f9c"/><ellipse cx="28.2" cy="31.6" rx="3" ry="1" fill="#ffc4dd"/>`+at(11.2,37,-12,1.28,fyll('M-5-6C-2-7.3 2-7.3 5-6 6.6-4.8 6.3-2.5 5.6 0 5 2.5 4.5 4.5 3.6 6 1.5 7-1.5 7-3.6 6-4.5 4.5-5 2.5-5.6 0-6.3-2.5-6.6-4.8-5-6z','#b81f63',' stroke="#b81f63" stroke-width="1" stroke-linejoin="round"')+fyll('M-4.8-5.5C-2-6.7 1.5-6.7 4-5.5 5.5-4.5 5-2.5 4.4 0 3.9 2.3 3.5 4 2.8 5.2 1 6-1.5 6-3.3 5.2-4 4-4.5 2.3-5 0-5.7-2.5-6-4.5-4.8-5.5z','#ff4f9c')+st('M-3.6-4C-1.8-4.8 0-4.9 1.6-4.5','#ffc4dd',1.3))],
    hundfoder:['Hundfoder',[[25,9,14,.9],[11,23,-24,.9],[38,22,28,.9],[24,23,-8,1.06],[9,38,12,.9],[38.4,37,-18,.92],[25,39,9,.98]].map(([x,y,a,k])=>at(x,y,a,k,kula)).join('')],
    pellets:['Pellets',[[8,12,-20],[25,9,25],[15,26,10],[31,25,-30],[21,38,-8]].map(([x,y,a])=>`<g transform="rotate(${a} ${x+6} ${y})"><rect x="${x-1}" y="${y-5}" width="15" height="9" rx="2" fill="#7d6242"/><rect x="${x-1}" y="${y-5}" width="4" height="9" rx="2" fill="#a98a63"/></g>`).join('')],
    mask:['Mask',(K=>fyll(K.ut(),'#c9736b',' stroke="#8f423d" stroke-width="1.1" stroke-linejoin="round"')+fyll(K.ut(.3,.42,1.08),'#e9a79d')+st([.08,.13,.18,.23,.28,.47,.52,.57,.62,.67,.72,.77,.82,.87,.92].map(t=>K.ring(t,.8)).join(''),'#a9544d',.8)+st(K.linje(.1,.88,-.4),'#f0b9b1',1.3))(kropp([4,37,8,22,16,24,20,33,24,43,34,42,32,30,30,18,34,9,45,10],t=>4.2*Math.max(.07,Math.min(t<.3?1-(1-t/.3)**2:1,t>.6?1-(1-(1-t)/.4)**2:1))))],
    maggot:['Maggot',larv([5,14,9,4,20,3,27,9])+larv([42,28,46,20,42,9,32,6])+larv([24,41,31,45,41,42,43,33])+larv([13,42,4,37,2,28,7,20])+larv([14,20,21,17,31,22,33,33])],
    brod:['Deg och bröd',`<path d="M9 22c-4-8 4-13 15-13s19 5 15 13v15a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3z" fill="#b9772f"/><path d="M13 21c-3-5 3-8 11-8s14 3 11 8v14H13z" fill="#f3dfb4"/><circle cx="20" cy="22" r="1.5" fill="#d9bd85"/><circle cx="28" cy="27" r="1.8" fill="#d9bd85"/><circle cx="21" cy="31" r="1.2" fill="#d9bd85"/>`],
    fisk:['Betesfisk',`<path d="M5 24c7-11 21-11 29-2l9-8c-2 7-2 13 0 20l-9-8c-8 9-22 9-29-2z" fill="#8fb0c2"/><path d="M8 27c7 7 18 7 26-1" stroke="#dbe8ee" stroke-width="3" fill="none"/><path d="M17 17c2 4 2 9 0 13" stroke="#5f8296" stroke-width="1.5" fill="none"/>`+eye(12,22)],
    skeddrag:['Skeddrag',at(23.8,23.2,42,.89,`<circle cx="-29" cy="0" r="1.8" fill="none" stroke="#7f8f98" stroke-width="1.5"/>`+st('M-27 0h3.5','#5c6c75',2.6)+`<path d="M-23 0C-22-5.5-12-9.5 0-9.5 9-9.5 14-6 14 0 14 6 9 9.5 0 9.5-12 9.5-22 5.5-23 0z" fill="#26402f"/><path d="M-22 1C-14-4 2-6 13.3-2.5 14.5 5 8 8.6 0 8.6-11 8.6-20 5.5-22 1z" fill="#b99a34"/><path d="M-17 5C-8 4 4 4.5 12 4 9 7.5 5 8.6 0 8.6-7 8.6-13 7.5-17 5z" fill="#ea5a24"/>`+st('M-15.5-5.5C-13.5-2-13.5 1.5-15 4.5M-9.5-7.5C-7.5-3-7.5 2-9 6.5M-3.5-8.3C-1-3.5-1 2-2.5 7.200M2.5-8.3C5-3.5 5 2 3.5 7M8-7C10-3 10 1.5 9 5','#1f3427',1.8)+st('M-18-2.5C-12-6-4-7.3 3-7','#8fb07a',1.2)+at(15,0,0,.95,tre)+`<path d="M14-.5l7.5 5-1 4-3.200.6 1.200 3.400-3 2.5-5-4z" fill="#ff5a2a"/>`)],
    genomlopare:['Genomlöpare',st('M8.4 9.9C5.8 7.4 4.6 4.6 4.8 1.4','#8fa0a9',1.3)+at(23.5,25,45,.88,st('M3 0H13.8','#8fa0a9',1.3)+at(15.5,0,0,.85,tre)+`<path d="M-24-1.6C-17-4.8-9-6-2-5.2 1-4.7 3.5-3.5 5-2V2C3.5 3.5 1 4.7-2 5.2-9 6-17 4.8-24 1.6z" fill="#8a7a2c"/><path d="M-24 .2C-14-2.6-4-3 5-1V2C3.5 3.5 1 4.7-2 5.2-9 6-17 4.8-24 1.6z" fill="#dbe3e5"/><path d="M-22 2.2C-14 3.6-4 3.8 4.3 2.7 3 3.9 1 4.7-2 5.2-9 6-16 4.8-22 2.2z" fill="#a9b8bf"/><path d="M-24-1.6C-20.5-3.2-17-4.3-13.5-5-11.8-2-11.8 2-13.5 5-17 4.3-20.5 3.2-24 1.6z" fill="#45412f"/>`+st('M-12-3.5C-11-1.2-11 1.2-12 3.7','#a5482a',1.6)+st('M-24-.9V.9','#d9b84a',1.8)+st('M-8 .5l2.5 1.8M-4 0l2.5 1.8M0 .3l2 1.6','#fff',1.2)+`<circle cx="-17.5" cy="0" r="2.3" fill="#eef3f4"/><circle cx="-17.5" cy="0" r="1.3" fill="#10181c"/><circle cx="8.3" cy="0" r="1.9" fill="#f0452f"/><ellipse cx="12.2" cy="0" rx="2" ry="1.6" fill="#a6e22e"/>`)],
    spinnare:['Spinnare',at(24,27,36,.92,`<circle cx="-28" cy="0" r="1.9" fill="none" stroke="#7f8f98" stroke-width="1.5"/>`+st('M-26 0H10','#8796a0',1.6)+[[-9,20],[-7.5,15],[-5,23],[-2,26],[1.5,27],[5,23],[7.5,15],[9,20]].map(([y,x],i)=>st(`M10 0Q14 ${y*.3} ${x} ${y}`,i%2?'#ff9a3c':'#f2641c',2.4)).join('')+at(10,0,0,1,tre)+`<path d="M-19 0C-15-3-10-4.5-4-4.5 2-4.5 6-3 9.5-1.5V1.5C6 3 2 4.5-4 4.5-10 4.5-15 3-19 0z" fill="#d8392b"/><path d="M-15 1.5C-9 3.5 1 3.5 8 1.200 5 3 2 4.5-4 4.5-9 4.5-12 3-15 1.5z" fill="#a32418"/>`+[[-10,-1.5],[-4,-2.3],[2,-1.8],[-7,1.3],[-1,1.3],[5,.4]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".95" fill="#fff"/>`).join('')+at(-23,-.5,-52,1,`<path d="M0 0C3-7 12-8.5 20-6.5 26-5 28-1.5 27 1.5 22 6.5 6 8 0 0z" fill="#2c5a2e"/><path d="M1 .2C6-5 16-6.5 26.8-.5 27 .5 27 1 26.7 1.5 21 6.3 6.5 7 1 .2z" fill="#5fc13c"/><path d="M2 1C9-1.5 18-2.5 26.9 1 21 6.3 7 7 2 1z" fill="#f5e02e"/><path d="M4 2.8C11 2 19 1.5 26 2.3 20 6.5 9 6.5 4 2.8z" fill="#ff7a2a"/>`+st('M8-5l1.5 4.5M13.5-6l1.5 4.8M19-5.5l1 4','#23402a',1.5)))],
    spinnerbait:['Spinnerbait',steel('M24 29H32C39.5 29 40 19 33.5 19 31.5 19 30 19.4 28 20.2',2.2)+fyll('M30 18.5L25.5 20.9 30 20.7zM29.5 20L31.6 22.6 32.4 20z','#a9b7be')+[['Q34 24 45 24.5',1],['Q34 25 45.3 27.5',0],['Q35 27 45.3 30.5',1],['Q34 28.5 45.3 33',0],['Q33 30 45.5 36',2],['Q33 32 45.5 39',3],['Q31 33 43 41.5',2],['Q29 34 40.5 44',3],['Q26 34 36.5 44.5',2]].map(([q,c])=>st('M23.5 29.5'+q,['#2f9a3a','#4cc552','#b5dc22','#d8f03c'][c],2.5)).join('')+st('M31 26.4l.8 1.6M36 26.2l.6 1.6M41 27l.4 1.6M34 28.5l.6 1.4M39.5 29.8l.4 1.4','#1d3a24',1.3)+st('M5.9 19.3L14 28','#8796a0',1.8)+st('M6 15.8L18 4.5C20 2.8 22 3.5 21.5 5L25.5 6.5','#8796a0',1.8)+`<circle cx="4" cy="17.3" r="2.3" fill="none" stroke="#a9b7be" stroke-width="1.6"/><path d="M15 8C19.5 5.5 25 7.5 28.5 12.8 22.5 14.8 17 13 15 8z" fill="#a9d420"/><path d="M15 8C17 6.9 19 6.7 21 7.2 21 9.5 20 11.5 18.3 12 16.8 11.1 15.7 9.8 15 8z" fill="#3fae3f"/><path d="M25 6C32 2.3 42 6.5 45.5 15.5 37 18.8 27.5 15.5 25 6z" fill="#c3ea2c"/><path d="M25 6C28 4.4 31 4.1 33.5 4.6 34 8.5 32.5 12 29.8 13.7 27.5 11.9 25.8 9.3 25 6z" fill="#3fae3f"/>`+st('M35 7C38.5 8 41 10 42.5 12.5','#f1ffb0',1.2)+orb(17.3,5.2,2.3,'#e23a26','#97200f','#ffb3a0')+`<path d="M13 28C16 24.5 20.5 25 24.3 26.3V32.8C19.5 35.5 15 33 13 28z" fill="#c3ea2c"/><path d="M13 28C16 24.5 20.5 25 24.3 26.3V28.6C20.5 27.6 16.5 27.5 13 28z" fill="#2f9a3a"/>`+eye(17.3,28.7,1.9)],
    wobbler:['Wobbler',at(1.2,1.6,0,.96,at(13,9.8,225,.62,tre)+at(24.4,29.8,203,.68,tre)+`<path d="M34.5 33.5L38 32.5C41.5 36.5 44.5 41.5 44.8 45.8 43.8 47.6 42.2 47 41 45.5L35.5 38z" fill="#c9d9df" stroke="#8fa3ad" stroke-width=".9" stroke-linejoin="round"/>`+st('M38 36.5L42.5 43.5','#f3f8fa',1.2)+fyll('M14 9.5C22 10.5 32 14.5 36.3 22.5 38.5 27 39 31 37.8 33.6 33.5 35.8 29 34.2 25.5 30.2 19.8 24 18 17 13 12z','#dfe8ec')+fyll('M14 9.5C22 13 32 20 37 31 37.2 32 37.6 33 37.8 33.6 36.5 34.2 35 34.6 33.5 34.6 31 26 22 17 13.6 11z','#a9b8bf')+fyll('M14 9.5C22 10.5 32 14.5 36.3 22.5 38.5 27 39 31 37.8 33.6 35.5 25 26 15.5 14 9.5z','#2f6ea8')+fyll('M14 9.5C22 10.5 32 14.5 36.3 22.5 38.5 27 39 31 37.8 33.6 37.2 25 30 15 14 9.5z','#1f3f5f')+fyll('M28.6 33C31 33.5 34 33.6 37.8 33.6 34.5 35.4 31.5 35 28.6 33z','#f26a1f')+st('M29.5 24.5C27.5 27 27.8 30 29.8 32.5','#8797a0',1.2)+`<circle cx="33.8" cy="29.3" r="2.7" fill="#dfe8ec"/><circle cx="33.8" cy="29.3" r="2.2" fill="#8fa0a9"/><circle cx="33.8" cy="29.3" r="1.4" fill="#10181c"/>`)],
    jerk:['Jerkbait',`<circle cx="2.2" cy="20.6" r="1.4" fill="none" stroke="#7f8f98" stroke-width="1.2"/>`+at(17,28.6,36,.68,tre)+at(36.6,22.6,20,.62,tre)+`<path d="M3 20.6C7 15.5 12 13 17.5 13.3 25 13.8 32 17 36.5 20.8 37.6 22 37 23.6 35.5 23.6 29 23 26 26.5 21 28 13 30 6 26.5 3 20.6z" fill="#e8792b"/><path d="M3 20.6C7 15.5 12 13 17.5 13.3 25 13.8 32 17 36.5 20.8 34 22 29 21.6 25 24.2 19 28 10 27.5 3 20.6z" fill="#c3b32c"/><path d="M27.5 22.800C30 21.3 33 21.6 36.5 20.8 34.5 19.2 32 17.7 29.5 16.600z" fill="#ee6a26"/><path d="M3 20.6C7 15.5 12 13 17.5 13.3 25 13.8 32 17 36.5 20.8 30 18.2 22 16 12 16.8 13 20.5 13 24 11.5 26.6 8 25.5 5 23.5 3 20.6z" fill="#33444d"/>`+fyll('M14.6 16h2.600L16.9 20l.5 2-1.4 3.600L15 21.500zM20 16.200h2.600L22.2 20l.4 1.800L21.3 25 20.3 21zM25.2 17l2.5.7L27.3 20l-1.3 3L25.3 20zM30.3 18.500l1.7.6-1.1 3z','#33444d')+st('M7 17.500C10 15.2 13.5 14.5 18 14.7','#7d8f98',.9)+`<circle cx="8.5" cy="20.3" r="2.3" fill="#ff5a3c"/><circle cx="8.5" cy="20.3" r="1.2" fill="#10181c"/><circle cx="7.9" cy="19.5" r=".5" fill="#fff"/>`],
    jigg:['Jigg',at(0,4,0,1,steel('M20.5 19V13.5C20.5 9.3 17.5 8.3 13.5 8.7',2.3)+fyll('M14.5 7.5L9.5 9.3 14.5 9.9zM14 9L16.3 11.8 16.8 9.2z','#a9b7be')+`<circle cx="5.6" cy="15.6" r="1.7" fill="none" stroke="#8796a0" stroke-width="1.4"/>`+fyll('M8.5 21.5C12 17 17 15.8 23 16.5 30 17.3 36 18.8 41 18.6 43 16.8 45.5 16.4 46.8 17.8 45.6 21.5 46.4 25.5 47.2 29.5 46 31.5 43.5 31 42.8 29 42 25.5 41.5 22.5 40.5 21.6 36 22 32 24 28 27.5 23 32 14 30 8.5 21.5z','#d99a2b')+fyll('M8.5 21.5C14 27 22 29 28 24.5 32 21.8 37 20.8 40.8 20.8L40.5 21.6C36 22 32 24 28 27.5 23 32 14 30 8.5 21.5z','#f07a22')+fyll('M8.5 21.5C12 17 17 15.8 23 16.5 30 17.3 36 18.8 41 18.6L40.8 19.8C34 20.8 28 19.6 22 19.3 17 19 12.5 19.5 8.5 21.5z','#6b4423')+fyll('M43.3 18.8C44.5 17.5 46 17.3 46.8 17.8 45.6 21.5 46.4 25.5 47.2 29.5 46.3 31 45 31 44 30.2 44.6 26 43 22 43.3 18.8z','#f2c766')+fyll('M17.5 23.5C20.5 21.8 24 22.3 26.5 24 24.5 26.3 20.5 26.5 17.5 23.5z','#7a3b1c')+st('M15.5 19.8C17.3 22 17 24.5 15.3 26.5','#f2d27a',1.5)+orb(5.6,21.5,4.5,'#93a1a9','#5f6f78','#dfe7ea')+`<circle cx="12.3" cy="21.6" r="1.7" fill="#d8392b"/><circle cx="12.3" cy="21.6" r=".9" fill="#10181c"/>`)],
    ytbete:['Ytbete',at(17.6,26.5,180,.72,tre)+fyll('M16 26.500C11 21.5 8 19.5 5.5 18.500L7.5 21.5 3.5 21 7 24z','#d5e0e4')+fyll('M16 26C11 24.5 5 25.5 1 28.500L5 28.3 2.5 31 7 29.5 6.5 31.500C10 30 13 28.5 16 27.300z','#e2394a')+st('M14.2 26.600h2.2','#27343b',2.4)+at(34,30.6,152,.72,tre)+`<path d="M18.5 26.300C24 19 32 14.5 40 15.500L45 17 44.3 26.500C40 31 28 31 18.5 26.300z" fill="#dfe8ea"/><path d="M18.5 26.300C28 31 40 31 44.3 26.500L44.4 25C38 28.5 28 28.6 18.5 26.300z" fill="#eda640"/><path d="M18.5 26.300C24 19 32 14.5 40 15.500L45 17 44.9 18.500C36 17.5 27 21 18.5 26.300z" fill="#2a86c0"/><path d="M20.5 24C26 18.8 33 15.7 40 16.3 33 16.6 26.5 19.5 20.5 24z" fill="#8fd0ee"/>`+st('M27 23.500l1.3 1.3 1.3-1.300M30.5 22l1.3 1.3 1.3-1.300M30.5 25.200l1.3 1.3 1.3-1.300M34 23.700l1.3 1.3 1.3-1.3','#93a6ae',.9)+`<path d="M40 23.500C42 22.8 44 23.3 44.6 24.500L44.3 26.500C42 27.5 40 26 40 23.500z" fill="#f08aa0"/><path d="M44.3 15.500C47 15.5 47.3 17 45.9 19.5 45 21.3 45.2 22.5 46 24.5 47 27 46 28.3 43.3 28 44.3 24 44.3 19.5 44.3 15.500z" fill="#c98f86"/><circle cx="40.3" cy="20" r="2.3" fill="#f4e27a"/><circle cx="40.3" cy="20" r="1.2" fill="#10181c"/>`],
    fluga:['Fluga',`<ellipse cx="5.3" cy="25.6" rx="2.8" ry="1.9" transform="rotate(-38 5.3 25.6)" fill="none" stroke="#8796a0" stroke-width="1.6"/>`+steel('M7.6 23.8L10.5 22.5H33C44.5 22.5 45 37 35.5 37H29')+fyll('M30 35.5L23.5 37.2 30 38.5zM29 36L27.2 33.6 31.5 35.7z','#a9b7be')+`<path d="M14 19h17v7H14z" fill="#6b4a2b"/><path d="M18 19v7M22 19v7M26 19v7" stroke="#d9a63a" stroke-width="1.5"/><path d="M13 20C15 10 25 5 39 7c-4 7-12 12-24 13z" fill="#d98f3a"/><path d="M13 20c8-3 16-6 24-12" stroke="#f6d7a6" stroke-width="1.4" fill="none"/>`+st('M13 20.5l-5-7M14 25.5l-3 7.5M16.5 26l-.5 8','#a8622c',1.8)],
    pirk:['Pirk',at(4.6,.5,0,.81,`<circle cx="24" cy="5" r="2.5" fill="none" stroke="${M}" stroke-width="2"/><path d="M21 8h6l4 24-7 6-7-6z" fill="#c3ced3"/><path d="M24 8h3l4 24-7 6z" fill="#7d929c"/><path d="M19.5 17h9l1 6h-11z" fill="#e8442e"/>`)+treb(24,32.5)],
    lada:['Annat',`<path d="M17 14v-3a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3" fill="none" stroke="${M}" stroke-width="3"/><rect x="5" y="14" width="38" height="25" rx="4" fill="#2f7da6"/><path d="M5 25h38" stroke="#1d5676" stroke-width="2.4"/><rect x="20" y="22" width="8" height="7" rx="1.5" fill="#f2c230"/>`]
  }})();
const TB_RIGIC=['krok','harrigg','popuprigg','zig','flote','sanke','trekrok','jigg','fluga','lada'];
const TB_BAITIC=Object.keys(TB_ICONS).filter(k=>!['krok','harrigg','popuprigg','zig','flote','sanke','trekrok'].includes(k));
const tbSvg=k=>`<svg viewBox="0 0 48 48" aria-hidden="true">${(TB_ICONS[k]||TB_ICONS.lada)[1]}</svg>`;
/* Bilden eller ikonen i en ruta. En bild går att trycka på (data-tbph) och öppnas då stor. */
const tbPic=(photo,icon,cls='',name='')=>photo?`<button type="button" class="tbpic ${cls}" data-tbph="${esc(photo)}" data-tbn="${esc(name)}" aria-label="Visa bilden på ${esc(name)}"><img data-photo="${esc(photo)}" alt=""></button>`:`<span class="tbpic ${cls}">${tbSvg(icon)}</span>`;

/* ---------- färdiga kategorier ----------
   Fasta id, så att samma kategori som läggs till på två enheter blir en efter synken. */
const BCAT_READY=[
  ['boilies','Boilies','boilie',[['bottenboilies','Boilies','boilie'],['popups','Popups','popup'],['wafters','Wafters','wafter']]],
  ['partiklar','Partiklar','partikel'],['plastimitationer','Plastimitationer','plast'],['pellets','Pellets','pellets',[['hundfoder','Hundfoder','hundfoder']]],['naturliga','Mask och maggots','mask'],['deg','Deg och bröd','brod'],['betesfisk','Betesfisk','fisk'],
  ['skeddrag','Skeddrag','skeddrag'],['genomlopare','Genomlöpare','genomlopare'],['spinnare','Spinnare','spinnare'],['spinnerbaits','Spinnerbaits','spinnerbait'],['wobbler','Wobbler','wobbler'],['jerkbaits','Jerkbaits','jerk'],['jiggar','Jiggar','jigg'],['ytbeten','Ytbeten','ytbete'],
  ['flugor','Flugor','fluga',[['torrflugor','Torrflugor','fluga'],['nymfer','Nymfer','fluga'],['streamers','Streamers','fluga']]],
  ['pirkar','Pirkar','pirk']];

/* Huvudmenyerna. Kategorin har fältet menu; saknas det gäller den färdiga kategorins meny, annars ikonens.
   Undergrupper följer alltid sin huvudkategori. */
const TB_MENUS=[['mete','Mete'],['spinn','Spinn'],['ovrigt','Övrigt']];
const BCAT_SPINN=['skeddrag','genomlopare','spinnare','spinnerbaits','wobbler','jerkbaits','jiggar','ytbeten'],BCAT_OVR=['flugor','pirkar'];
const readyMenu=k=>BCAT_SPINN.includes(k)?'spinn':BCAT_OVR.includes(k)?'ovrigt':'mete';
function bcatMenu(T,c){c=T.parentOf(c)||c;if(TB_MENUS.some(m=>m[0]===c.menu))return c.menu;
  const by=f=>(BCAT_READY.find(f)||[])[0],k=by(r=>c.id==='bcat-'+r[0])||by(r=>normB(r[1])===normB(c.name))||by(r=>r[2]===c.icon);
  return k?readyMenu(k):c.icon&&c.icon!=='lada'?'mete':'ovrigt'}

/* ---------- riggar ---------- */
const RIGBOX_ID='settings-rigs';
const getRigs=()=>(all.find(x=>x.id===RIGBOX_ID&&!x.deleted)||{rigs:[]}).rigs||[];
const saveRigs=rigs=>saveRec({id:RIGBOX_ID,kind:'settings',rigs,photos:rigs.map(r=>r.photo).filter(Boolean)});
const rigByName=n=>n?getRigs().find(r=>normS(r.name)===normS(n)):null;
const rigRecipe=r=>r?[r.hook&&'Krok: '+r.hook,r.hooklink&&'Tafs: '+r.hooklink,r.lead&&'Sänke: '+r.lead,r.notes].filter(Boolean).map(esc).join(' · '):'';
function rigOptions(){return [...new Set([...getRigs().map(r=>r.name),...passes.flatMap(x=>(x.rods||[]).flatMap(r=>r.sets.map(s=>s.rig)))].filter(Boolean))].map(x=>`<option value="${esc(x)}">`).join('')}
function rigStats(name){const seg=passes.flatMap(rodSegments).filter(g=>normS(g.s.rig)===normS(name));
  const h=seg.reduce((t,g)=>t+(g.h||0),0),runs=seg.reduce((t,g)=>t+g.runs,0),fish=seg.reduce((t,g)=>t+g.fish.reduce((n,c)=>n+cnt(c),0),0);return {n:new Set(seg.map(g=>g.p.id)).size,h,runs,fish}}

/* ---------- beten och kategorier ---------- */
const tbSort=(a,b)=>a.name.localeCompare(b.name,'sv',{numeric:true});
/* Samma bete kan ha skapats på två enheter: den senast ändrade posten gäller */
function baitRecs(){const m=new Map();for(const x of all)if(x.kind==='bait'&&!x.deleted&&x.name){const k=normB(x.name),o=m.get(k);if(!o||(x.updatedAt||'')>(o.updatedAt||''))m.set(k,x)}return [...m.values()].sort(tbSort)}
/* Namnen som föreslås i betesfälten: använda beten, tackleboxens beten och de vanligaste */
function baitNames(){const s=new Set();return [...baitUsage().map(b=>b.name),...baitRecs().map(b=>b.name),...BAITS].filter(n=>{const k=normB(n);return !s.has(k)&&s.add(k)})}
/* top: huvudkategorierna, subs(id): undergrupperna. En undergrupp vars huvudkategori saknas eller själv är en undergrupp visas som huvudkategori. */
/* Undergruppen hette Bottenboilies till 2026-12-29b. Redan sparade visas med det nya namnet utan att posten skrivs om. */
const bcatName=c=>c.id==='bcat-boilies-bottenboilies'&&c.name==='Bottenboilies'?{...c,name:'Boilies'}:c;
function bcats(){const L=all.filter(x=>x.kind==='bcat'&&!x.deleted&&x.name).map(bcatName).sort(tbSort),by=new Map(L.map(c=>[c.id,c]));
  const isSub=c=>!!(c.parent&&by.has(c.parent)&&!by.get(c.parent).parent);
  return {by,top:L.filter(c=>!isSub(c)),subs:id=>L.filter(c=>c.parent===id&&isSub(c)),parentOf:c=>isSub(c)?by.get(c.parent):null}}
/* Listan att välja kategori ur: dina kategorier och de färdiga som inte är tillagda än, med menyn man står i först.
   Värdet är alltid kategorins id. En färdig kategori skapas av bcatEnsure() först när den används. */
const readyRows=r=>[{id:'bcat-'+r[0],name:r[1],icon:r[2]},...(r[3]||[]).map(s=>({id:`bcat-${r[0]}-${s[0]}`,name:s[1],icon:s[2]}))];
/* Färdiga undergrupper som tillkommit efter att du lade till kategorin. En som du tagit bort själv kommer inte tillbaka. */
const subsLeft=(T,c)=>{const r=BCAT_READY.find(r=>c.id==='bcat-'+r[0]);return r?readyRows(r).slice(1).filter(x=>!all.some(y=>y.id===x.id)&&!T.subs(c.id).some(y=>normB(y.name)===normB(x.name))).map(x=>({...x,parent:c.id})):[]};
const readyRow=(T,id)=>[...T.top.flatMap(c=>subsLeft(T,c)),...tbReadyLeft().flatMap(readyRows)].find(x=>x.id===id);
/* own = kategorin som ändras i rutan Ny/Ändra kategori: då visas bara huvudkategorierna, utan den själv */
const bcatOptions=(T,sel,first,own)=>[...TB_MENUS].sort((a,b)=>(b[0]===first)-(a[0]===first)).map(([m,l])=>{
  const L=[...T.top.filter(c=>bcatMenu(T,c)===m).map(c=>[c,...[...T.subs(c.id),...subsLeft(T,c)].sort(tbSort)]),...tbReadyLeft().filter(r=>readyMenu(r[0])===m).map(readyRows)].filter(g=>own==null||g[0].id!==own).map(g=>own==null?g:g.slice(0,1)).sort((a,b)=>tbSort(a[0],b[0]));
  return L.length?`<optgroup label="${l}">${L.flat().map(x=>`<option value="${esc(x.id)}"${x.id===sel?' selected':''}>${L.some(g=>g[0]===x)?'':'– '}${esc(x.name)}</option>`).join('')}</optgroup>`:''}).join('');
const readyOf=id=>tbReadyLeft().find(r=>readyRows(r).some(x=>x.id===id));
async function bcatEnsure(id){const T=bcats();if(!id||T.by.has(id))return;const r=readyOf(id),s=!r&&readyRow(T,id);if(r)await tbAddReady(r[0]);else if(s)await saveRec({...s,kind:'bcat'})}
const bcatIcon=(T,c)=>c?c.icon||(T.parentOf(c)||{}).icon||'lada':'lada';
/* Egna fiskar per bete (andras räknas inte, som i resten av statistiken) */
function baitFish(){const m=new Map();for(const p of passes)for(const c of p.catches||[]){if(c.angler||!c.species)continue;const k=normB(c.bait||p.bait);if(!k)continue;
  const o=m.get(k)||{n:0,big:0};o.n+=cnt(c);if(!(c.count>1)&&c.weight>o.big)o.big=c.weight;m.set(k,o)}return m}
const fishN=n=>`${n} fisk${n===1?'':'ar'}`;
/* Byter namn på beten i alla pass, fångster och mäskningar. keys = Set med normB-namn. */
async function renameBaits(keys,name){const now=new Date().toISOString();let changed=0;
  for(const x of [...passes,...masks]){let ch=false;
    if(x.bait!=null&&keys.has(normB(x.bait))&&x.bait!==name){x.bait=name;ch=true}
    for(const c of x.catches||[])if(keys.has(normB(c.bait))&&c.bait!==name){c.bait=name;ch=true}
    for(const it of x.items||[])if(keys.has(normB(it.bait))&&it.bait!==name){it.bait=name;ch=true}
    if(ch){x.updatedAt=now;await put('passes',x);changed++}}
  return changed}
async function tbKill(ids){const now=new Date().toISOString();for(const id of ids){const t={id,deleted:true,updatedAt:now};await put('passes',t);all=all.filter(x=>x.id!==id).concat(t)}refresh()}
async function tbDropPhotos(ids){for(const id of ids){await del('photos',id);urlCache.delete(id)}}
/* Städa beten slog ihop eller bytte namn: beten i tackleboxen följer med och blir ett */
async function mergeBaitRecs(keys,name){const nk=normB(name),L=all.filter(x=>x.kind==='bait'&&!x.deleted&&(keys.has(normB(x.name))||normB(x.name)===nk));if(!L.some(x=>x.name!==name)&&L.length<2)return;
  L.sort((a,b)=>(normB(b.name)===nk)-(normB(a.name)===nk)||(b.updatedAt||'').localeCompare(a.updatedAt||''));
  const T=bcats(),r={...L[0],name,updatedAt:new Date().toISOString()},first=f=>(L.find(f)||{});
  if(!T.by.has(r.cat))r.cat=first(x=>T.by.has(x.cat)).cat||'';if(!r.icon)r.icon=first(x=>x.icon).icon||'';
  if(!(r.photos||[]).length)r.photos=first(x=>(x.photos||[]).length).photos||[];
  r.notes=[...new Set(L.map(x=>(x.notes||'').trim()).filter(Boolean))].join(' · ');
  await put('passes',r);all=all.filter(x=>x.id!==r.id).concat(r);await tbKill(L.slice(1).map(x=>x.id));
  await tbDropPhotos(L.slice(1).flatMap(x=>x.photos||[]).filter(id=>!r.photos.includes(id)))}

/* ---------- fliken ---------- */
const tbPick=new Set();   // ikryssade beten under Inte sorterade
/* ui.tack: mete, spinn, ovrigt eller rigg. ui.tackCat: den öppna kategorin ('' = rutorna, 'osorterat' = Inte sorterade).
   ui.tackSub: vald undergrupp. En öppen kategori är ett eget steg i historiken, så att bakåtknappen går till rutorna. */
const tbNav=()=>ui.tab==='tackle'&&ui.tackCat?{t:'tab',tab:'tackle',m:ui.tack,c:ui.tackCat}:{t:'tab',tab:'tackle'};
function tbOpen(cat,sub){ui.tackCat=cat;ui.tackSub=sub||'';ui.tackQ='';navPush(tbNav());renderTackle();tbTop()}
function tbUp(){const own=NI>0&&NAV[NI]&&NAV[NI].c;ui.tackCat='';renderTackle();tbTop();if(own)history.back()}
const tbTop=()=>{const y=$('#tab-tackle').getBoundingClientRect().top;if(y<0)scrollTo(0,0)};
function renderTackle(){
  const el=$('#tackle');if(!el)return;const tab=ui.tack==='rigg'||TB_MENUS.some(m=>m[0]===ui.tack)?ui.tack:(ui.tack='mete'),focus=document.activeElement&&document.activeElement.id==='tbQ';
  el.innerHTML=`<div class="seg tbseg" role="group" aria-label="Tacklebox">${[...TB_MENUS,['rigg','Riggar']].map(([k,l])=>`<button type="button" aria-pressed="${tab===k}" data-tack="${k}">${l}</button>`).join('')}</div><div id="tbBody"></div>`;
  el.querySelectorAll('[data-tack]').forEach(b=>b.onclick=()=>{ui.tack=b.dataset.tack;ui.tackQ='';if(ui.tackCat)tbUp();else renderTackle()});
  (tab==='rigg'?renderRigBox:renderBaitBox)($('#tbBody'));
  if(focus&&$('#tbQ')){const q=$('#tbQ');q.focus();q.setSelectionRange(q.value.length,q.value.length)}
}
function tbBindPics(el){hydrateImgs(el);el.querySelectorAll('[data-tbph]').forEach(b=>b.onclick=()=>openPhotoBox([b.dataset.tbph],0,{noRot:true,noCover:true,cap:()=>b.dataset.tbn}))}
function renderRigBox(el){
  const rigs=getRigs().slice().sort(tbSort);
  el.innerHTML=`<div class="row tbhead">${rigs.length?`<span class="sub">${rigs.length} rigg${rigs.length===1?'':'ar'}</span>`:'<p class="sub">Spara dina riggar med krok, tafs och sänke. De går sedan att välja när du lägger ut ett spö, och du ser hur varje rigg fiskar.</p>'}<button type="button" class="btn primary" id="rigNew">+ Ny rigg</button></div>
    ${rigs.length?`<div class="riglist">${rigs.map(r=>{const st=rigStats(r.name);return `<div class="rigcard tbrig">${tbPic(r.photo,r.icon||'krok','big',r.name)}<div><div class="rigtop"><b>${esc(r.name)}</b><span class="row"><button type="button" class="btn small" data-rigedit="${esc(r.id)}">Ändra</button><button type="button" class="btn small ghost" data-rigdel="${esc(r.id)}" aria-label="Ta bort ${esc(r.name)}">✕</button></span></div>
      ${rigRecipe(r)?`<p class="rigrec">${rigRecipe(r)}</p>`:''}<p class="sub" style="margin:4px 0 0">${st.n?`${st.n} pass · ${st.runs} runs · ${st.fish} fisk${st.h?` · ${fmt(st.runs/st.h*10,1)} runs per 10 h`:''}`:'Inte använd på något spö än.'}</p></div></div>`}).join('')}</div>`:'<div class="empty">Tackleboxen är tom. Lägg till din första rigg.</div>'}`;
  tbBindPics(el);
  $('#rigNew').onclick=()=>openRigDlg(null);
  el.querySelectorAll('[data-rigedit]').forEach(b=>b.onclick=()=>openRigDlg(getRigs().find(x=>x.id===b.dataset.rigedit)));
  el.querySelectorAll('[data-rigdel]').forEach(b=>b.onclick=async()=>{const r=getRigs().find(x=>x.id===b.dataset.rigdel);if(!r||!confirm(`Ta bort ${r.name} ur tackleboxen? Spön där den använts behåller namnet.`))return;await saveRigs(getRigs().filter(x=>x.id!==r.id));if(r.photo)await tbDropPhotos([r.photo]);renderTackle()});
}
const tbReadyLeft=()=>{const have=new Set(all.filter(x=>x.kind==='bcat'&&!x.deleted).flatMap(x=>[x.id,normB(x.name)]));return BCAT_READY.filter(r=>!have.has('bcat-'+r[0])&&!have.has(normB(r[1])))};
const tbReadyHtml=m=>`<div class="tbready">${tbReadyLeft().filter(r=>readyMenu(r[0])===m).map(r=>`<button type="button" class="tbchip" data-ready="${r[0]}">${tbSvg(r[2])}<span>${esc(r[1])}</span></button>`).join('')}<button type="button" class="tbchip" id="bcNew"><span class="tbplus" aria-hidden="true">+</span><span>Egen kategori</span></button></div>`;
async function tbAddReady(key){const r=BCAT_READY.find(x=>x[0]===key);if(!r)return;const now=new Date().toISOString(),L=[{id:'bcat-'+r[0],kind:'bcat',name:r[1],icon:r[2],updatedAt:now},...(r[3]||[]).map(s=>({id:`bcat-${r[0]}-${s[0]}`,kind:'bcat',name:s[1],icon:s[2],parent:'bcat-'+r[0],updatedAt:now}))];
  for(const x of L)await put('passes',x);all=all.filter(x=>!L.some(y=>y.id===x.id)).concat(L);refresh();autoSync()}
function renderBaitBox(el){
  const T=bcats(),recs=baitRecs(),F=baitFish(),q=normB(ui.tackQ),menu=ui.tack,known=new Set(recs.map(r=>normB(r.name)));
  const loose=[...recs.filter(r=>!T.by.has(r.cat)).map(r=>({key:normB(r.name),name:r.name,rec:r})),...baitUsage().filter(u=>!known.has(u.key)).map(u=>({key:u.key,name:u.name}))].sort(tbSort);
  for(const k of [...tbPick])if(!loose.some(x=>x.key===k))tbPick.delete(k);
  const of=c=>recs.filter(r=>r.cat===c.id),allOf=c=>[c,...T.subs(c.id)].flatMap(of),nB=n=>`${n} bete${n===1?'':'n'}`;
  const count=L=>{const n=L.reduce((t,r)=>t+(F.get(normB(r.name))||{n:0}).n,0);return (L.length?nB(L.length):'Inga beten än')+(n?' · '+fishN(n):'')};
  const meta=(name,r,where)=>{const f=F.get(normB(name));return [where?esc(where):'',f?fishN(f.n)+(f.big?`, störst ${fmt(f.big,3)} kg`:''):'',r&&r.notes?esc(r.notes):''].filter(Boolean).join(' · ')};
  const row=(name,r,c,o={})=>{const m=meta(name,r,o.where),ph=r&&(r.photos||[])[0],ic=r&&r.icon||(c?bcatIcon(T,c):'');return `<div class="tbbait">${o.pick?`<input type="checkbox" data-pick="${esc(normB(name))}" aria-label="Välj ${esc(name)}"${tbPick.has(normB(name))?' checked':''}>`:''}${ph||ic?tbPic(ph,ic,'',name):''}<button type="button" class="tbname" data-bname="${esc(name)}"><b>${esc(name)}</b>${m?`<span class="sub">${m}</span>`:''}</button></div>`};
  const grid=(L,c)=>L.length?`<div class="tbgrid">${L.map(r=>row(r.name,r,c)).join('')}</div>`:'';
  const tiles=L=>`<div class="tbtiles">${L.map(c=>`<button type="button" class="tbtile" data-cat="${esc(c.id)}">${tbPicIn(c,T)}<b>${esc(c.name)}</b><span class="sub">${count(allOf(c))}</span></button>`).join('')}</div>`;
  const back=()=>`<button type="button" class="tbback" id="tbBack">‹ ${esc(TB_MENUS.find(m=>m[0]===menu)[1])}</button>`;
  const cat=T.top.find(c=>c.id===ui.tackCat);
  if(ui.tackCat==='osorterat'&&loose.length)el.innerHTML=tbLooseHtml();
  else if(cat)el.innerHTML=tbCatHtml(cat);
  else{if(ui.tackCat){const own=NI>0&&NAV[NI]&&NAV[NI].c===ui.tackCat;ui.tackCat='';if(own)history.back()}   // kategorin är borttagen, eller allt är sorterat
    el.innerHTML=tbMenuHtml()}

  /* Rutorna i en huvudmeny, eller sökträffar från alla menyer */
  function tbMenuHtml(){
    const mine=T.top.filter(c=>bcatMenu(T,c)===menu),search=recs.length+loose.length>8||q;
    const head=`<div class="row tbhead">${search?`<input id="tbQ" type="search" placeholder="Sök bland alla beten" aria-label="Sök bete eller kategori" value="${esc(ui.tackQ||'')}">`:'<span></span>'}<button type="button" class="btn primary" id="btNew">+ Nytt bete</button></div>`;
    if(q){const cs=T.top.filter(c=>[c,...T.subs(c.id)].some(x=>normB(x.name).includes(q))),bs=recs.filter(r=>T.by.has(r.cat)&&normB(r.name).includes(q)),ls=loose.filter(x=>x.key.includes(q));
      const path=r=>{const c=T.by.get(r.cat),p=T.parentOf(c);return (p?p.name+' › ':'')+c.name};
      return head+(cs.length?tiles(cs):'')+(bs.length||ls.length?`<div class="tbgrid">${bs.map(r=>row(r.name,r,T.by.get(r.cat),{where:path(r)})).join('')}${ls.map(x=>row(x.name,x.rec,null,{where:'Inte sorterad'})).join('')}</div>`:'')+(cs.length||bs.length||ls.length?'':'<div class="empty">Inga beten hittades.</div>')}
    return head+(loose.length?`<button type="button" class="tbnote" id="tbLoose"><span><b>${nB(loose.length)} är inte sortera${loose.length===1?'t':'de'}</b><span class="sub">Finns i dagboken men ligger inte i någon kategori.</span></span><span class="tbgo">Sortera ›</span></button>`:'')
      +(mine.length?tiles(mine):'')
      +`<details class="tbmore"${mine.length?'':' open'}><summary>Lägg till kategori</summary>${mine.length?'':'<p class="sub">Tryck på dem du använder. Namn, ikon och undergrupper går att ändra.</p>'}${tbReadyHtml(menu)}</details>`}
  /* En kategori: undergrupperna som val överst, betena under. Knapparna gäller det som är valt. */
  function tbCatHtml(c){
    const subs=T.subs(c.id),sub=subs.find(x=>x.id===ui.tackSub),cur=sub||c,own=of(c);if(!sub)ui.tackSub='';
    const list=sub?grid(of(sub),sub):grid(own,c)+subs.filter(x=>of(x).length).map(x=>`<div class="tbsub" data-sub="${esc(x.id)}"><h4>${esc(x.name)}</h4>${grid(of(x),x)}</div>`).join('');
    return `${back()}<div class="tbcath" data-cat="${esc(c.id)}">${tbPicIn(c,T)}<div class="tbct"><h3>${esc(c.name)}</h3><span class="sub">${count(allOf(c))}</span></div><button type="button" class="btn primary" data-badd="${esc(cur.id)}">+ Bete</button></div>
      ${subs.length?`<div class="tbsubs" role="group" aria-label="Undergrupp">${[['','Alla',allOf(c).length],...subs.map(x=>[x.id,x.name,of(x).length])].map(([id,l,n])=>`<button type="button" data-subsel="${esc(id)}" aria-pressed="${ui.tackSub===id}">${esc(l)} <span>${n}</span></button>`).join('')}</div>`:''}
      <div class="tblist">${list||'<div class="empty">Inga beten än. Tryck + Bete för att lägga till.</div>'}</div>
      <div class="row tbacts">${allOf(c).some(r=>F.has(normB(r.name)))?`<button type="button" class="btn small" id="tbAll">Alla fångster i ${esc(c.name)}</button>`:''}${sub?'':`<button type="button" class="btn small" data-csub="${esc(c.id)}">+ Undergrupp</button>${subsLeft(T,c).map(x=>`<button type="button" class="btn small" data-rsub="${esc(x.id)}">+ ${esc(x.name)}</button>`).join('')}`}<button type="button" class="btn small" data-cedit="${esc(cur.id)}">${sub?`Ändra ${esc(sub.name)}`:'Ändra kategorin'}</button></div>`}
  function tbLooseHtml(){
    return `${back()}<section class="tbloose"><h3>Inte sorterade</h3><p class="sub">Kryssa i beten och välj vart de ska. Tryck på namnet för att se fångsterna eller ändra betet.</p>
      <div class="tbgrid">${loose.map(x=>row(x.name,x.rec,null,{pick:true})).join('')}</div>
      <div class="tbmove" id="tbMove"${tbPick.size?'':' hidden'}><span id="tbMoveN"></span><select id="tbMoveTo" aria-label="Kategori"><option value="">Välj kategori</option>${bcatOptions(T,ui.tackTo,menu)}</select><button type="button" class="btn small primary" id="tbMoveGo">Flytta</button></div></section>`}

  tbBindPics(el);
  const on=(s,f)=>el.querySelectorAll(s).forEach(b=>b.onclick=()=>f(b.dataset,b));
  on('#btNew',()=>openBaitDlg(null,{}));on('#bcNew',()=>openBcatDlg(null,''));on('#tbBack',tbUp);on('#tbLoose',()=>tbOpen('osorterat'));
  const Q=$('#tbQ');if(Q)Q.oninput=()=>{ui.tackQ=Q.value;renderTackle()};
  on('.tbtile',d=>{ui.tack=bcatMenu(T,T.by.get(d.cat));tbOpen(d.cat)});on('[data-subsel]',d=>{ui.tackSub=d.subsel;renderTackle()});
  on('[data-badd]',d=>openBaitDlg(null,{cat:d.badd}));on('[data-csub]',d=>openBcatDlg(null,d.csub));on('[data-cedit]',d=>openBcatDlg(d.cedit,''));
  on('[data-rsub]',async(d,b)=>{b.disabled=true;await bcatEnsure(d.rsub);renderTackle()});
  on('.tbname',d=>openBaitView({k:normB(d.bname)}));on('#tbAll',()=>openBaitView({c:cat.id}));
  on('[data-ready]',async(d,b)=>{b.disabled=true;await tbAddReady(d.ready);renderTackle()});
  const upd=()=>{const m=$('#tbMove');if(!m)return;m.hidden=!tbPick.size;$('#tbMoveN').textContent=`${tbPick.size} valda till`};upd();
  el.querySelectorAll('[data-pick]').forEach(i=>i.onchange=()=>{if(i.checked)tbPick.add(i.dataset.pick);else tbPick.delete(i.dataset.pick);upd()});
  if($('#tbMoveGo'))$('#tbMoveGo').onclick=async()=>{const cat=$('#tbMoveTo').value;if(!cat){toast('Välj en kategori');return}ui.tackTo=cat;await bcatEnsure(cat);const now=new Date().toISOString(),L=loose.filter(x=>tbPick.has(x.key)).map(x=>({...(x.rec||{id:uid(),kind:'bait',name:x.name}),cat,updatedAt:now}));if(!L.length)return;
    for(const r of L)await put('passes',r);all=all.filter(x=>!L.some(r=>r.id===x.id)).concat(L);tbPick.clear();refresh();autoSync();toast(`${L.length} bete${L.length===1?'':'n'} flyttade till ${(bcats().by.get(cat)||{}).name||''}`);renderTackle()};
}
/* Sidan för ett bete (d.k = normB-namnet) eller en hel kategori (d.c = id): fångsterna, passen utan fisk på betet och
   mäskningarna. Allt går att trycka på. Antalen räknar bara egna fiskar, andras visas med fångstmannens namn. */
let bvAt=null;   // [sida, rullning] när ett pass öppnas därifrån, så att man kommer tillbaka till samma ställe
function openBaitView(d){
  const T=bcats(),cat=d.c?T.by.get(d.c):null,recs=baitRecs(),rec=d.k?recs.find(r=>normB(r.name)===d.k):null,use=d.k?baitUsage().find(u=>u.key===d.k):null;
  if(!cat&&!rec&&!use)return false;
  const sort=d.sort||'w';navPush({t:'bait',...(cat?{c:d.c}:{k:d.k}),sort});
  const ids=cat?new Set([cat.id,...T.subs(cat.id).map(x=>x.id)]):null,keys=cat?new Set(recs.filter(r=>ids.has(r.cat)).map(r=>normB(r.name))):new Set([d.k]),has=b=>keys.has(normB(b));
  const rows=passes.flatMap(p=>(p.catches||[]).filter(c=>c.species&&has(c.bait||p.bait)).map(c=>({c,p}))),when=r=>catchDate(r.c,r.p)+(r.c.time||'');
  rows.sort(sort==='w'?(a,b)=>(b.c.weight??-1)-(a.c.weight??-1)||(b.c.length??-1)-(a.c.length??-1)||when(b).localeCompare(when(a)):(a,b)=>when(b).localeCompare(when(a)));
  const withFish=new Set(rows.map(r=>r.p.id)),blank=passes.filter(p=>!withFish.has(p.id)&&(has(p.bait)||(p.rods||[]).some(r=>r.sets.some(s=>has(s.bait))))).sort((a,b)=>b.date.localeCompare(a.date));
  const mk=masks.filter(m=>(m.items||[]).some(i=>has(i.bait))).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  const n=rows.reduce((t,r)=>t+(r.c.angler?0:cnt(r.c)),0),name=cat?cat.name:rec?rec.name:use.name,own=rec&&T.by.get(rec.cat),par=own&&T.parentOf(own),ph=((rec||cat||{}).photos||[])[0];
  const day=x=>`${esc(dayLbl(x))} ${x.slice(0,4)}`,spot=p=>`${esc(p.water||'Okänt vatten')}${p.spot?' · '+esc(p.spot):''}`;
  const sh=$('#viewSheet');sh.dataset.pv='';if(viewMap){rmMap(viewMap);viewMap=null}
  sh.innerHTML=`<div class="sheethead"><div class="wrap"><button class="btn ghost" data-close>← Tillbaka</button>${cat?'':'<button class="btn" id="bvEdit">Ändra betet</button>'}</div></div>
  <div class="wrap" id="baitView"><div class="tbcath" style="margin-top:18px">${tbPic(ph,rec&&rec.icon||bcatIcon(T,cat||own),'big',name)}<div class="tbct"><h2>${esc(name)}</h2><span class="sub">${[own?(par?esc(par.name)+' › ':'')+esc(own.name):cat?'Alla beten i kategorin':'Inte sorterad',n?fishN(n):''].filter(Boolean).join(' · ')}</span></div></div>
    ${rec&&rec.notes?`<p style="margin:12px 0 0">${esc(rec.notes)}</p>`:''}
    ${rows.length?`<div class="row bvh"><h3>Fångster</h3>${rows.length>1?`<div class="seg" style="margin:0"><button type="button" data-bs="w" aria-pressed="${sort==='w'}">Tyngst</button><button type="button" data-bs="d" aria-pressed="${sort==='d'}">Nyast</button></div>`:''}</div>
      <div class="flist">${rows.map(({c,p})=>{const im=cPhotos(c)[0];return `<button type="button" class="frow2" data-p="${esc(p.id)}" data-c="${esc(c.id)}">${im?`<img data-photo="${esc(im)}" alt="">`:'<span class="fnoimg"></span>'}<span class="ftxt"><span class="ftitle"><b>${catchTxt(c)}</b>${pbTags(c)}</span><span class="sub">${spot(p)}</span><span class="sub">${day(catchDate(c,p))}${c.time?' kl '+esc(c.time):''}${cat?' · '+esc(c.bait||p.bait):''}${c.angler?' · fångad av '+esc(c.angler):''}</span></span></button>`}).join('')}</div>`:`<div class="empty" style="margin-top:18px">Inga fångster på ${cat?'betena i kategorin':'betet'} än.</div>`}
    ${blank.length?`<div class="row bvh"><h3>Pass utan fisk på ${cat?'betena':'betet'}</h3></div><div class="flist">${blank.map(p=>`<button type="button" class="frow2 bvp" data-p="${esc(p.id)}"><span class="ftxt"><b>${spot(p)}</b><span class="sub">${day(p.date)}${(p.catches||[]).length?' · fisk på annat bete':''}</span></span></button>`).join('')}</div>`:''}
    ${mk.length?`<div class="row bvh"><h3>Mäskningar</h3></div><div class="flist">${mk.map(m=>`<button type="button" class="frow2 bvp" data-m="${esc(m.id)}"><span class="ftxt"><b>${spot(m)}</b><span class="sub">${m.date?day(m.date):''}</span></span></button>`).join('')}</div>`:''}
    <p style="height:30px"></p></div>`;
  sh.hidden=false;document.body.style.overflow='hidden';sh.scrollTop=bvAt&&bvAt[0]===(d.c||d.k)?bvAt[1]:0;bvAt=null;
  const mark=()=>{bvAt=[d.c||d.k,sh.scrollTop]},again=()=>openBaitView({...d,sort});
  sh.querySelector('[data-close]').onclick=()=>navBack();
  sh.querySelectorAll('[data-bs]').forEach(b=>b.onclick=()=>openBaitView({...d,sort:b.dataset.bs}));
  sh.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{mark();openView(b.dataset.p,again,b.dataset.c)});
  sh.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{mark();openMaskView(b.dataset.m)});
  if($('#bvEdit'))$('#bvEdit').onclick=()=>openBaitDlg(rec?rec.id:null,{name,done:k=>{   // namnet kan ha ändrats, eller betet tagits bort
    if(NAV[NI]&&NAV[NI].t==='bait')NAV[NI]={t:'bait',k,sort};if(!openBaitView({k,sort})&&NI>0)history.back()}});
  tbBindPics(sh);return true}
/* Kategorins bild i rutan. Inte en knapp: hela rutan är en. */
function tbPicIn(c,T){const ph=(c.photos||[])[0];return `<span class="tbpic">${ph?`<img data-photo="${esc(ph)}" alt="">`:tbSvg(bcatIcon(T,c))}</span>`}

/* ---------- rutorna för att lägga till och ändra ---------- */
/* Bild- och ikonvalet. st={photo,icon}. inherit = ikonen som visas när ingen är vald. Bilden sparas i lagret först i commit. */
function tbPicker(d,st,icons,inherit){
  let blob=null;const old=st.photo||'';st={photo:old,icon:st.icon||''};const el=d.querySelector('.tbpick');
  const draw=()=>{const src=blob?`src="${urlCache.get(st.photo)}"`:`data-photo="${esc(st.photo)}"`;
    el.innerHTML=`<div class="tbnow"><span class="tbpic big">${st.photo?`<img ${src} alt="Vald bild">`:tbSvg(st.icon||inherit())}</span><div class="row"><label class="btn small">📷 Ta bild<input type="file" accept="image/*" capture="environment" id="tbCam" hidden></label><label class="btn small">Välj bild<input type="file" accept="image/*" data-nocam id="tbFile" hidden></label>${st.photo?'<button type="button" class="btn small ghost" id="tbNoPh">Ta bort bilden</button>':''}</div></div>
      ${st.photo?'':`<span class="tblab">Eller en ikon</span><div class="tbicons" role="group" aria-label="Ikon">${icons.map(k=>`<button type="button" data-ic="${k}" aria-pressed="${st.icon===k}" title="${esc(TB_ICONS[k][0])}" aria-label="${esc(TB_ICONS[k][0])}">${tbSvg(k)}</button>`).join('')}</div>`}`;
    hydrateImgs(el);
    const pick=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const b=await shrink(f,1200);if(!d.open)return;blob=b;st.photo=uid();urlCache.set(st.photo,URL.createObjectURL(b));draw()};
    $('#tbCam').onchange=pick;$('#tbFile').onchange=pick;
    if($('#tbNoPh'))$('#tbNoPh').onclick=()=>{blob=null;st.photo='';draw()};
    el.querySelectorAll('[data-ic]').forEach(b=>b.onclick=()=>{st.icon=st.icon===b.dataset.ic?'':b.dataset.ic;draw()})};
  draw();
  return {st,draw,
    /* Bilden först, sedan posten (save). extBlobs skyddar den från synkens städning däremellan. */
    async commit(save){if(blob){extBlobs.add(st.photo);await put('photos',{id:st.photo,blob})}
      try{await save(st)}finally{extBlobs.delete(st.photo)}
      if(old&&old!==st.photo)await tbDropPhotos([old])}}}
function tbDlg(title,body,save,del){
  const d=$('#tbDlg');if(d.open)d.close();
  $('#tbDlgBody').innerHTML=`<h2 id="tbTitle" tabindex="-1" autofocus>${esc(title)}</h2><form class="cform tbform" autocomplete="off">${body}<div class="w2 tbpick"></div></form>
    <div class="row wbtns">${del?`<button type="button" class="btn" id="tbDel">${esc(del.label)}</button>`:''}<button type="button" class="btn" id="rgCancel">Avbryt</button><button type="button" class="btn primary" id="rgSave">Spara</button></div>`;
  const go=async()=>{const b=$('#rgSave');if(b.disabled)return;b.disabled=true;try{if(await save()){d.close();renderTackle()}}finally{b.disabled=false}};
  $('#rgCancel').onclick=()=>d.close();$('#rgSave').onclick=go;d.querySelector('form').onsubmit=e=>{e.preventDefault();go()};
  if(del)$('#tbDel').onclick=async()=>{if(await del.run()){d.close();renderTackle()}};
  if(d.showModal)d.showModal();else d.setAttribute('open','');return d}
function openRigDlg(r){
  const isNew=!r;r=r||{id:uid(),name:''};const f=(id,l,k,ph,w)=>`<label${w?' class="w2"':''}>${l}<input id="${id}" value="${esc(r[k]||'')}" placeholder="${ph}"></label>`;let pk;
  const d=tbDlg(isNew?'Ny rigg':'Ändra rigg',f('rgName','Namn','name','t.ex. Ronnie rig',1)+f('rgHook','Krok','hook','t.ex. Curve Shank 6')+f('rgLink','Tafs','hooklink','t.ex. 20 cm stiff, 25 lb')+f('rgLead','Sänke','lead','t.ex. 3 oz inline')+f('rgNotes','Övrigt','notes','t.ex. kicker, rig ring'),async()=>{
    const v=id=>$('#'+id).value.trim(),name=v('rgName');if(!name){toast('Ge riggen ett namn');return}
    if(getRigs().some(x=>x.id!==r.id&&normS(x.name)===normS(name))){toast('Det finns redan en rigg med det namnet');return}
    await pk.commit(st=>saveRigs([...getRigs().filter(x=>x.id!==r.id),{id:r.id,name,hook:v('rgHook'),hooklink:v('rgLink'),lead:v('rgLead'),notes:v('rgNotes'),...(st.photo?{photo:st.photo}:{}),...(st.icon?{icon:st.icon}:{})}]));toast('Riggen sparades');return true});
  pk=tbPicker(d,r,TB_RIGIC,()=>'krok')}
/* id = betets post, annars name (ett bete ur dagboken) eller cat (nytt bete i en kategori) */
function openBaitDlg(id,o){
  const T=bcats(),rec=id&&all.find(x=>x.id===id&&!x.deleted),b=rec||{name:o.name||'',cat:o.cat||''},key=normB(b.name),used=key?baitUsage().find(u=>u.key===key):null;let pk;
  const same=()=>all.filter(x=>x.kind==='bait'&&!x.deleted&&key&&normB(x.name)===key).map(x=>x.id);
  const d=tbDlg(key?'Ändra bete':'Nytt bete',`<label class="w2">Namn<input id="btName"${key?"":' list="baitAll"'} value="${esc(b.name)}" placeholder="t.ex. Tigernöt"></label>
    <label class="w2">Kategori<select id="btCat"><option value="">Inte sorterad</option>${bcatOptions(T,b.cat,T.by.has(b.cat)?bcatMenu(T,T.by.get(b.cat)):ui.tack)}</select></label>
    <label class="w2">Anteckning<input id="btNotes" value="${esc(b.notes||'')}" placeholder="t.ex. 15 mm, smak, färg, märke"></label>`,async()=>{
      const name=$('#btName').value.trim().replace(/\s+/g,' '),nk=normB(name);if(!name){toast('Ge betet ett namn');return}
      if(nk!==key&&baitRecs().some(x=>normB(x.name)===nk)){toast('Det finns redan ett bete med det namnet');return}
      let n=0;if(used&&name!==b.name&&confirm(`Byta namn från ${b.name} till ${name} även i dagboken? Det ändras i alla pass, fångster och mäskningar.`))n=await renameBaits(new Set([key]),name);
      const rid=rec?rec.id:uid();await tbKill(same().filter(x=>x!==rid));
      await bcatEnsure($('#btCat').value);
      await pk.commit(st=>saveRec({...(rec||{}),id:rid,kind:'bait',name,cat:$('#btCat').value,notes:$('#btNotes').value.trim(),icon:st.icon,photos:st.photo?[st.photo]:[]}));
      if(o.done)setTimeout(()=>o.done(nk));else ui.tackQ='';fillBaitAll();toast(n?`Betet sparades, ${n} poster i dagboken ändrade`:'Betet sparades');return true},
    rec?{label:'Ta bort',run:async()=>{if(!confirm(used?`Ta bort ${rec.name} ur tackleboxen? Dagboken ändras inte, så betet visas under Inte sorterade.`:`Ta bort ${rec.name}?`))return;
      await tbKill(same());await tbDropPhotos(rec.photos||[]);autoSync();toast('Betet togs bort');if(o.done)setTimeout(()=>o.done(key));return true}}:null);
  fillBaitAll();
  pk=tbPicker(d,{photo:(b.photos||[])[0],icon:b.icon},TB_BAITIC,()=>{const v=$('#btCat').value,r=!T.by.has(v)&&readyRow(T,v);return r?r.icon:bcatIcon(T,T.by.get(v))});
  $('#btCat').onchange=()=>{if(!pk.st.photo&&!pk.st.icon)pk.draw()}}
function openBcatDlg(id,parent){
  const T=bcats(),rec=id&&T.by.get(id),c=rec||{name:'',parent},subs=rec?T.subs(rec.id):[],par=T.parentOf(c),menu=rec?bcatMenu(T,rec):TB_MENUS.some(m=>m[0]===ui.tack)?ui.tack:'mete';let pk;
  const d=tbDlg(rec?'Ändra kategori':parent?'Ny undergrupp':'Ny kategori',`<label class="w2">Namn<input id="bcatName" value="${esc(c.name)}" placeholder="${parent?'t.ex. Popups':'t.ex. Partiklar'}"></label>
    <label class="w2">Ligger under<select id="bcatPar"${subs.length?' disabled':''}><option value="">Ingen, den är en egen kategori</option>${bcatOptions(T,par?par.id:parent,par?bcatMenu(T,par):menu,c.id||'')}</select>${subs.length?'<span class="sub">Kategorin har undergrupper och kan därför inte själv ligga under en annan.</span>':''}</label>
    <label class="w2" id="bcatMenuL">Huvudmeny<select id="bcatMenu">${TB_MENUS.map(([k,l])=>`<option value="${k}"${k===menu?' selected':''}>${l}</option>`).join('')}</select></label>`,async()=>{
      const name=$('#bcatName').value.trim().replace(/\s+/g,' '),p=subs.length?'':$('#bcatPar').value;if(!name){toast('Ge kategorin ett namn');return}
      const rp=p&&!T.by.has(p)&&readyOf(p);
      if((rp?readyRows(rp).slice(1):p?T.subs(p):T.top).some(x=>x.id!==c.id&&normB(x.name)===normB(name))){toast('Det finns redan en kategori med det namnet');return}
      await bcatEnsure(p);
      await pk.commit(st=>saveRec({...(rec||{}),id:rec?rec.id:uid(),kind:'bcat',name,parent:p,menu:p?'':$('#bcatMenu').value,icon:st.icon,photos:st.photo?[st.photo]:[]}));if(!p)ui.tack=$('#bcatMenu').value;toast('Kategorin sparades');return true},
    rec?{label:'Ta bort',run:async()=>{const ids=new Set([rec.id,...subs.map(x=>x.id)]),to=par?par.id:'',L=all.filter(x=>x.kind==='bait'&&!x.deleted&&ids.has(x.cat));
      if(!confirm(`Ta bort ${rec.name}${subs.length?' och dess undergrupper':''}?${L.length?` Betena finns kvar och hamnar ${par?'i '+par.name:'under Inte sorterade'}.`:''}`))return;
      const now=new Date().toISOString();for(const b of L){b.cat=to;b.updatedAt=now;await put('passes',b)}
      const ph=[rec,...subs].flatMap(x=>x.photos||[]);await tbKill([...ids]);await tbDropPhotos(ph);autoSync();toast('Kategorin togs bort');return true}}:null);
  pk=tbPicker(d,{photo:(c.photos||[])[0],icon:c.icon},TB_BAITIC,()=>{const v=$('#bcatPar').value,p=T.by.get(v),r=v&&!p&&readyOf(v);return r?r[2]:p&&p.icon||'lada'});
  const men=()=>{$('#bcatMenuL').hidden=!!$('#bcatPar').value};men();
  $('#bcatPar').onchange=()=>{men();if(!pk.st.photo&&!pk.st.icon)pk.draw()}}
