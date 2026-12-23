// Every product fact here comes from i2kairpad.com. Anything unknown is left for the i2k team to confirm.
const P = [
 {id:'parks',one:'Replace the foam pit',name:'Trampoline parks',img:'parks',img2:'foam',h:'Airbags for trampoline parks',lead:'A landing system for trampoline parks and family entertainment centers, in a standard size or cut to fit your space.',
  facts:[['Easier to clean','Spray, mop or UV treat the top sheet. Foam blocks trap dust and bacteria.'],['Fits small spaces','Impact absorption stays the same whatever the size or height.'],['Your artwork on top','Full digital or dye sublimation printing, neon colors and logos.'],['Usually 2 to 3 weeks','Made in the USA. Delivery, installation and foam removal on request.']],h2:'Compared with a foam pit',t2:'Foam pits need block after block replaced. On an AirPad, the top sheet is the part that wears, and it is inexpensive to replace.'},
 {id:'stunts',one:'Any shape, any scene',name:'Stunts and film',img:'stunt',img2:'stunt2',h:'Stunt airbags for film and extreme sports',lead:'Custom stunt airbags designed and made in one California warehouse.',
  facts:[['Any shape','A 6 ft wide bag that snakes between objects, or one hidden between two buildings.'],['Hidden in the shot','The surface can follow a shape, so it does not have to look like an airbag.'],['Matched colors','Over a dozen standard colors, plus custom PMS colors and printed logos.'],['Help on site','Delivery, installation and training on request.']],h2:'Planning a stunt',t2:'Send the space, the fall and the date. The people who draw the AirPad work in the same building as the people who make it.'},
 {id:'jobsites',one:'Catch falls from height',name:'Job sites',img:'work',img2:'yard',h:'Fall protection for job sites',lead:'Passive fall protection for construction, transport, loading and manufacturing.',
  facts:[['Land anywhere','Workers do not have to land on their backs or in the middle.'],['Made to move','Set up and transfer between several job sites in a day.'],['Outdoor use','Designed for heavy use and extreme outdoor conditions.'],['Power options','110v blower, or gasoline-powered blowers.']],h2:'What it is made from',t2:'Rip-stop PVC coated top sheet, Crumple Tubes, a lower absorption chamber, and anchor straps with 2 inch welded D-rings.'},
 {id:'trucks',one:'Safer loading and tarping',name:'Trucks and trailers',img:'truck',img2:'yard',h:'Fall protection for trucks and trailers',lead:'Long, low AirPads that sit beside a truck or trailer while people load it.',
  facts:[['Runs along the trailer','Made to the length you load from.'],['Packs down','Let the air out and store it until the next load.'],['Land anywhere','The whole surface absorbs the fall, up to the edge.'],['Quick recovery','It resets after each impact.']],h2:'What we need to quote',t2:'Give us the trailer length and deck height. We come back with a size.'},
 {id:'gymnastics',one:'Landing pits for clubs',name:'Gymnastics',img:'gym',img2:'foam',h:'Landing airbags for gymnastics',lead:'A landing surface for gyms that takes the place of a foam pit.',
  facts:[['Air leaves gently','Crumple Tubes form around the body and let the air out in a controlled way.'],['No crumbling foam','No blocks to break down, collect dust or replace.'],['Low upkeep','The top sheet is easy to clean and inexpensive to replace.'],['Your club on it','Print the club name and colors across the surface.']],h2:'Replacing a pit?',t2:'Measure the pit you have. An AirPad can be made to fill it.'},
 {id:'courts',one:'Inflatable sport floors',name:'AirCourts',img:'courts',img2:'court2',h:'AirCourts: inflatable sport courts',lead:'Inflatable sport courts for basketball, soccer, volleyball and dodgeball.',
  facts:[['Printed your way','Dye-sublimated cover sheets with your lines, logo or artwork.'],['Swap the look','New top sheets attach with velcro strips.'],['Stays fresh','Antibacterial and antimicrobial polyester.'],['More than ball games','Works for Zorb balls and other attractions too.']],h2:'Artwork and printing',t2:'Send a logo or a rough idea. The sewing, including the velcro, is handled by i2k.'},
 {id:'rescue',one:'For first responders',name:'Rescue',img:'rescue',img2:'rescue2',h:'Rescue airbags for first responders',lead:'Rescue airbags for first responders. The landing area is the whole surface, not just the middle.',
  facts:[['Every spot counts','A person can land anywhere without being bounced off.'],['Runs on what you have','Electric, gas, pneumatic or battery-powered blowers.'],['Packs small','With the air out, it folds to a manageable size for transport.'],['Many falls','It realigns before the person has climbed off.']],h2:'Buying for a department',t2:'Rescue equipment needs a conversation, not a cart. Call, or send the heights you plan for.'},
 {id:'softplay',one:'Playgrounds and slides',name:'Soft play',img:'soft',img2:'soft2',h:'Indoor soft play',lead:'Indoor soft play structures and custom attractions for parks and family centers.',
  facts:[['Zones by age','Separate areas for small and bigger kids.'],['Planned to your room','Start from the floor space you have.'],['Works with AirPads','Add landing zones where kids climb and jump.'],['Your theme','Colors and artwork to match the venue.']],h2:'Planning the room',t2:'Send the floor space, the ceiling height and the ages you want to welcome.'}
];
const COL = [['Yellow','#ffc915'],['Red','#d8281e'],['Blue','#1660c4'],['Orange','#f0641e'],['Green','#2f8f3f'],['Black','#2a2827'],['White','#f2f2ef']];
const S = {use:'parks',l:30,w:20,h:6,c:0,logo:'YOUR LOGO',cut:false,built:false};
// Starting point for each use: length, width, height, color, and what is drawn on top. Example sizes only.
const PRE = {parks:[30,20,6,0],stunts:[44,30,10,3],jobsites:[40,10,5,0],trucks:[53,8,4,0],gymnastics:[24,12,4,1],courts:[60,34,2,3,'court'],rescue:[26,20,11,6,'target'],softplay:[26,26,3,2]};
const V = {}; let tw = 0; // V = what is on screen right now, glides to S
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,'0')).join('');
function glide(ms=420){cancelAnimationFrame(tw);const a={...V},b={l:S.l,w:S.w,h:S.h,col:COL[S.c][1]},t0=performance.now();if(!a.l||still||!ms){Object.assign(V,b);return draw()}
 const f=t=>{const k=Math.min(1,(t-t0)/ms),e=1-(1-k)**3;for(const n of ['l','w','h'])V[n]=a[n]+(b[n]-a[n])*e;V.col=mix(a.col,b.col,e);if(!$('.stage svg'))return;draw();if(k<1)tw=requestAnimationFrame(f)};tw=requestAnimationFrame(f)}
const $ = (s,r=document)=>r.querySelector(s), app = $('#app');
const esc = s => s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const BG = {"jump":"#484950","launch":"#50344b","parks":"#2b334e","defy":"#757368","foam":"#8a8175","work":"#b26340","yard":"#958b73","truck":"#6b5e44","courts":"#6a6156","court2":"#846b58","gym":"#7f685f","soft":"#4c4f5e","soft2":"#969394","stunt":"#9f8273","stunt2":"#717063","rescue":"#a0947f","rescue2":"#917657"}; // average color shown until the photo arrives
const pic = (n,a='') => `<img src="img/${n}.webp" alt="${a}" loading="lazy" decoding="async" width="800" height="600" style="background:${BG[n]||'#ddd'}">`;
const tiles = list => `<div class="grid${list.length<4?' t3':''}">${list.map(p=>`<a href="#/p/${p.id}">${pic(p.img)}<h3>${p.name}</h3><p>${p.one}</p></a>`).join('')}</div>`;
const dropHtml = `<section class="drop"><h2>Tap anywhere to drop someone</h2><p class="sub">The tubes under them fold, push the air out and stand back up. It works the same in the middle and at the edge. Go on, drop a few.</p><canvas aria-label="Animation: people land on an AirPad and the tubes underneath fold and recover" role="img"></canvas></section>`;
const HERO = [['parks','Adventure parks','A person swinging above a large printed AirPad'],['jobs','Job sites','A worker falling onto yellow i2k AirPads'],['stunt','Stunts','A skater in the air above an orange AirPad'],['truck','Trucks','A long yellow AirPad beside a flatbed trailer']];
const heroPic = (i,on) => `<picture class="${on?'on':''}"><source media="(max-width:700px)" srcset="img/h-${HERO[i][0]}-s.webp"><img src="img/h-${HERO[i][0]}.webp" alt="${HERO[i][2]}"${on?' fetchpriority="high"':''}></picture>`;
const contact = big => `<section class="ct"><div><${big?'h1':'h2'}>Get a quote</${big?'h1':'h2'}><p class="sub">Tell us where it goes and how high the fall is. We will come back with a size and a price.</p><a class="tel" href="tel:+18887337780">(888) 733-7780</a>${S.built?`<div class="sum"><h3>Your design</h3><ul><li class="su">${P.find(p=>p.id===S.use).name}</li><li>${S.l} x ${S.w} ft, ${S.h} ft high</li><li>${COL[S.c][0]}${S.logo?`, printed “${esc(S.logo)}”`:''}</li></ul><a href="#/build">Change it</a></div>`:''}</div>
 <form novalidate><label>Where will it be used?<select name="use">${P.map(p=>`<option${p.id===S.use?' selected':''}>${p.name}</option>`).join('')}</select></label><label>Space available<input type="text" name="space" placeholder="Length x width" value="${S.built?`${S.l} x ${S.w} ft`:''}"></label><label>Your name<input type="text" name="name" autocomplete="off" required></label><label>Work email<input type="email" name="email" autocomplete="off" required></label><label class="w">What are you planning?<textarea name="more" placeholder="Height of the fall, date, anything we should know"></textarea></label><button class="b w">Send</button></form></section>`;

const views = {
 home:()=>`<section class="hero">${heroPic(0,true)}<div class="t"><h1>Landing airbags for parks, job sites and stunts</h1><p>Made in California in standard and custom sizes, with patented ZeroShock tubes inside.</p><div class="row"><a class="b" href="#/quote">Get a quote</a><a class="b o" href="#/build">Design yours</a></div><div class="pick" aria-label="Change the photo">${HERO.map((h,i)=>`<button data-i="${i}" aria-pressed="${!i}">${h[1]}</button>`).join('')}</div></div></section>
 ${dropHtml}
 <section><h2>What do you need to catch?</h2>${tiles(P)}</section>
 <section class="two g">${pic('defy','AirPad printed for Defy, in the i2k workshop')}<div><h2>Design yours, then get it priced</h2><p>Set the size, choose a color and put your name on top. Your design goes straight into the quote form.</p><div class="row"><a class="b" href="#/build">Open the designer</a></div></div></section>
 <section><h2>AirPads at work</h2><div class="jobs"><figure>${pic('launch','Zip line landing at Launch')}<figcaption>Launch, zip line and adventure course</figcaption></figure><figure>${pic('gym','Printed AirPad in a gymnastics hall')}<figcaption>Gymnastics club, foam pit replaced</figcaption></figure><figure>${pic('truck','Long yellow AirPad beside a trailer')}<figcaption>Flatbed loading, trailer length</figcaption></figure></div></section>
 <section class="g"><h2>What customers say</h2><p class="sub">These boxes are waiting for real reviews from i2k customers.</p><div class="rev">${['A park owner on replacing the foam pit','A safety manager on setup time','A stunt coordinator on a custom shape'].map(t=>`<div><p>Your customer’s review goes here</p><span><b>Name, company</b>Suggested: ${t[0].toLowerCase()+t.slice(1)}</span></div>`).join('')}</div></section><section class="faq"><h2>Before you ask</h2>${[['How long does it take to make one?','Typically 2 to 3 weeks or less for trampoline park AirPads. Bigger custom jobs are confirmed with your quote.'],['Do you install it?','Delivery, installation, foam removal and training are available on request.'],['Can it have our logo?','Yes. Over a dozen colors, custom PMS colors, printed logos and full digital printing.'],['How do we keep it clean?','Spray it, mop it or use UV treatment. The top sheet can be replaced by itself.']].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>${contact()}`,
 products:()=>`<section><h2>What do you need to catch?</h2>${tiles(P)}</section>${contact()}`,
 how:()=>dropHtml+`<section><h2>Inside an AirPad</h2><dl>${[['Top sheet','Coated, rip-stop and wipeable. It takes the wear and can be replaced by itself.'],['Crumple Tubes','Air cylinders under the sheet. They fold around the body and push air down.'],['Base chamber','Takes the air that the tubes push out.'],['Blower','Keeps the bag full. Electric, gas, pneumatic or battery, depending on the job.']].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section><section class="two g"><div><h2>More than one at a time</h2><p>Depending on the height of the fall, several people can land at once, as close as 24 inches apart, without bouncing each other off.</p><div class="row"><a class="b" href="#/build">Design yours</a></div></div>${pic('jump','Two people jumping onto a blue AirPad')}</section>`,
 p:id=>{const p=P.find(x=>x.id===id);if(!p)return views.products();return `<section class="two">${''}<div><h1 style="font-size:46px;margin-bottom:14px">${p.h}</h1><p>${p.lead}</p><div class="row"><a class="b" href="#/quote" data-use="${p.id}">Get a quote</a><a class="b k" href="#/build" data-use="${p.id}" data-pre>Design yours</a></div></div>${pic(p.img,p.name).replace('loading="lazy"','fetchpriority="high"')}</section><section class="g"><h2>Good to know</h2><dl>${p.facts.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section><section class="two">${pic(p.img2)}<div><h2>${p.h2}</h2><p>${p.t2}</p></div></section>${contact()}<section><h2>Other AirPads</h2>${tiles(P.filter(x=>x!==p).slice(0,4))}</section>`},
 build:()=>`<section class="bld"><div class="stage"><svg viewBox="0 0 760 560" role="img" aria-label="Drawing of your AirPad"></svg><p>The figure is 6 ft tall. Sizes are examples. The i2k team confirms the final size for your fall.</p><div class="use"><img alt="" width="800" height="600"><div><b></b><span></span></div></div></div><div class="ctl"><h1>Design your AirPad</h1>
 <fieldset><legend>Where will it be used?</legend><div class="opts" id="use">${P.map(p=>`<button type="button" data-v="${p.id}">${p.name}</button>`).join('')}</div></fieldset>
 <fieldset><legend>Size</legend>${[['l','Length',8,80],['w','Width',6,50],['h','Height',2,12]].map(([k,n,a,b])=>`<div class="sl"><label for="s${k}">${n}</label><input type="range" id="s${k}" min="${a}" max="${b}" value="${S[k]}"><output></output></div>`).join('')}</fieldset>
 <fieldset><legend>Color</legend><div class="opts sw" id="col">${COL.map(([n,c],i)=>`<button type="button" data-v="${i}" aria-label="${n}" title="${n}" style="background:${c}"></button>`).join('')}</div></fieldset>
 <fieldset><label>Name on top<input type="text" id="logo" maxlength="16" value="${esc(S.logo)}"></label></fieldset>
 <div class="row"><button class="b k" type="button" id="cut" aria-pressed="false">See inside</button><a class="b" href="#/quote" id="toq">Get it priced</a></div></div></section>`,
 quote:()=>contact(true)
};

function route(){
 const [,a,b] = (location.hash||'#/').split('/'), v = views[a] ? a : 'home';
 stopDrop(); document.body.className=v; app.innerHTML = views[v](b); scrollTo(0,0); if(route.n&&!still&&app.animate)app.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'}); $('nav').classList.remove('on'); $('.menu').setAttribute('aria-expanded','false');
 document.querySelectorAll('nav a').forEach(n=>n.getAttribute('href')==='#/'+(v==='p'?'products':v)?n.setAttribute('aria-current','page'):n.removeAttribute('aria-current'));
 app.querySelectorAll('[data-use]').forEach(e=>e.onclick=()=>{S.use=e.dataset.use;if('pre' in e.dataset)[S.l,S.w,S.h,S.c]=PRE[S.use]});
 if($('.drop')) startDrop(); if(v==='build') build(); if($('form')) quote(); if(v==='home') hero();
 if(route.n) app.focus({preventScroll:true}); route.n=1;
}
$('.menu').onclick=e=>{const o=$('nav').classList.toggle('on');e.target.setAttribute('aria-expanded',o)};

const shade=(h,k)=>'rgb('+[1,3,5].map(i=>Math.round(parseInt(h.substr(i,2),16)*k)).join()+')';
function draw(){
 const {l,w,h}=V, C=.866, sc=Math.min(620/((l+w)*C+5),430/((l+w)/2+h+3)), ox=380-(l-w)*C*sc/2, oy=290-((l+w)/2-h)*sc/2+8;
 const p=(x,y,z)=>[ox+(x-y)*C*sc,oy+((x+y)/2-z)*sc], pt=a=>a.map(q=>q.map(n=>n.toFixed(1)).join()).join(' ');
 const c=V.col, top=[p(0,0,h),p(l,0,h),p(l,w,h),p(0,w,h)], L=[p(0,w,h),p(l,w,h),p(l,w,0),p(0,w,0)], R=[p(l,0,h),p(l,w,h),p(l,w,0),p(l,0,0)];
 let s=`<polygon points="${pt([p(-1,-1,0),p(l+1.5,-1,0),p(l+1.5,w+1.5,0),p(-1,w+1.5,0)])}" fill="#cfcfca"/>`;
 if(S.cut){
  s+=`<polygon points="${pt(L)}" fill="#1b1a19"/><polygon points="${pt(R)}" fill="#121110"/>`;
  const tube=(a,b,k)=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${k}" stroke-width="${(sc*1.25).toFixed(1)}" stroke-linecap="round"/><line x1="${a[0]-sc*.3}" y1="${a[1]}" x2="${b[0]-sc*.3}" y2="${b[1]}" stroke="#fff" stroke-opacity=".22" stroke-width="${(sc*.18).toFixed(1)}"/>`;
  for(let x=1;x<l;x+=1.75) s+=tube(p(x,w,h-.9),p(x,w,h*.28),'#5a5653');
  for(let y=w-1;y>0;y-=1.75) s+=tube(p(l,y,h-.9),p(l,y,h*.28),'#45413f');
  const b=h*.22; s+=`<polygon points="${pt([p(0,w,b),p(l,w,b),p(l,w,0),p(0,w,0)])}" fill="${shade(c,.8)}"/><polygon points="${pt([p(l,0,b),p(l,w,b),p(l,w,0),p(l,0,0)])}" fill="${shade(c,.62)}"/>`;
 } else {
  s+=`<polygon points="${pt(L)}" fill="${shade(c,.8)}"/><polygon points="${pt(R)}" fill="${shade(c,.62)}"/>`;
  for(let x=5;x<l;x+=5){const a=p(x,w,h),b=p(x,w,0);s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#000" stroke-opacity=".16" stroke-width="1.5"/>`}
  for(let y=5;y<w;y+=5){const a=p(l,y,h),b=p(l,y,0);s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#000" stroke-opacity=".16" stroke-width="1.5"/>`}
 }
 s+=`<polygon points="${pt(top)}" fill="${c}" stroke="${shade(c,.7)}" stroke-width="2" stroke-linejoin="round"/>`;
 const mk=(PRE[S.use]||[])[4], ln=(S.c===0||S.c===6)?'#1f1d1c':'#fff', A=(cx,cy,q,a0=0,a1=6.284)=>{const o=[];for(let i=0;i<=36;i++){const a=a0+(a1-a0)*i/36;o.push(p(cx+Math.cos(a)*q,cy+Math.sin(a)*q,h))}return pt(o)}, pl=a=>`<polyline points="${a}" fill="none" stroke="${ln}" stroke-opacity=".75" stroke-width="2.5"/>`;
 if(mk==='court') s+=pl(pt([p(2,2,h),p(l-2,2,h),p(l-2,w-2,h),p(2,w-2,h),p(2,2,h)]))+pl(pt([p(l/2,2,h),p(l/2,w-2,h)]))+pl(A(2,w/2,w*.36,-1.57,1.57))+pl(A(l-2,w/2,w*.36,1.57,4.71))+pl(A(l/2,w/2,w*.16));
 const tg=mk==='target'&&(!S.logo||S.logo==='YOUR LOGO');if(tg) s+=`<polygon points="${A(l/2,w/2,w*.4)}" fill="#d8281e"/><polygon points="${A(l/2,w/2,w*.27)}" fill="${c}"/><polygon points="${A(l/2,w/2,w*.13)}" fill="#d8281e"/>`;
 if(S.logo&&!tg){const n=S.logo.length, fs=Math.min(w*.5,l*.82/(n*.58)), dark=[1,2,3,4,5].includes(S.c); const o=p(l/2,w/2,h);
  s+=`<text transform="matrix(${C*sc},${sc/2},${-C*sc},${sc/2},${o[0]},${o[1]})" font-size="${fs}" y="${fs*.35}" text-anchor="middle" font-family="Archivo" style="font-stretch:88%" font-weight="700" fill="${dark?'#fff':'#1f1d1c'}">${esc(S.logo)}</text>`}
 const f=p(l+1.2,w+1.2,0), u=sc; // 6 ft figure
 s+=`<g fill="#1f1d1c" stroke="#e4e4e0" stroke-width="${u*.18}" paint-order="stroke"><circle cx="${f[0]}" cy="${f[1]-u*5.4}" r="${u*.55}"/><path d="M${f[0]-u*.8} ${f[1]-u*4.6}h${u*1.6}v${u*2.2}h${-u*.3}V${f[1]}h${-u*.45}v${-u*2}h${-u*.1}v${u*2}h${-u*.45}v${-u*2.4}h${-u*.3}z"/></g>`;
 $('.stage svg').innerHTML=s;
}
function build(){
 S.built=true;
 const sync=()=>{app.querySelectorAll('#use button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S.use));app.querySelectorAll('#col button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===S.c));for(const k of 'lwh')$('#s'+k).nextElementSibling.value=S[k]+' ft';$('#cut').textContent=S.cut?'Close it up':'See inside';$('#cut').setAttribute('aria-pressed',S.cut);const u=P.find(p=>p.id===S.use),im=$('.use img');if(im.dataset.u!==u.id){im.dataset.u=u.id;im.src=`img/${u.img}.webp`;im.alt=u.name;im.animate&&!still&&im.animate([{opacity:0},{opacity:1}],350)}$('.use b').textContent=u.name;$('.use span').textContent=u.one};
 app.querySelectorAll('#use button').forEach(b=>b.onclick=()=>{S.use=b.dataset.v;[S.l,S.w,S.h,S.c]=PRE[S.use];for(const k of 'lwh')$('#s'+k).value=S[k];sync();glide()});
 app.querySelectorAll('#col button').forEach(b=>b.onclick=()=>{S.c=+b.dataset.v;sync();glide(260)});
 for(const k of 'lwh') $('#s'+k).oninput=e=>{S[k]=+e.target.value;sync();glide(140)};
 $('#logo').oninput=e=>{S.logo=e.target.value.trim();draw()}; $('#cut').onclick=()=>{S.cut=!S.cut;sync();draw()}; sync(); glide(0);
}
function quote(){
 $('[name=use]').onchange=e=>{S.use=P[e.target.selectedIndex].id;const u=$('.su');if(u)u.textContent=e.target.value};
 $('form').onsubmit=e=>{e.preventDefault();const f=e.target;f.querySelectorAll('.err').forEach(x=>x.remove());let first;
  for(const [n,t] of [['name','Please add your name.'],['email','Please add an email like name@company.com.']]){const i=f[n];if(!i.value.trim()||!i.checkValidity()){i.insertAdjacentHTML('afterend',`<span class="err">${t}</span>`);i.setAttribute('aria-invalid',true);first=first||i}else i.removeAttribute('aria-invalid')}
  if(first)return first.focus();
  f.outerHTML=`<div role="status"><h2>Request ready</h2><p>This is a demo, so nothing was sent or saved. On the real site, this would reach the i2k team with the size, color and use already filled in.</p><p style="margin-top:20px"><a href="#/">Back to the start</a></p></div>`};
}

function hero(){
 const h=$('.hero'), t=$('.t',h), warm=()=>{if(h.isConnected&&h.querySelectorAll('picture').length===1)HERO.forEach((_,i)=>i&&t.insertAdjacentHTML('beforebegin',heroPic(i,false)))};
 (document.readyState==='complete'?setTimeout(warm,300):addEventListener('load',()=>setTimeout(warm,300),{once:true})); // other hero photos load only after the page is up
 h.querySelectorAll('.pick button').forEach(b=>b.onclick=()=>{warm();h.querySelectorAll('picture').forEach((p,i)=>p.classList.toggle('on',i===+b.dataset.i));h.querySelectorAll('.pick button').forEach(x=>x.setAttribute('aria-pressed',x===b))});
}

let raf=0, io=null; const stopDrop=()=>{cancelAnimationFrame(raf);raf=0;io&&io.disconnect();removeEventListener('resize',startDrop.r)};
function startDrop(){
 const cv=$('.drop canvas'),x=cv.getContext('2d');let W,H,B=[],last=0;
 const size=()=>{const d=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0)};
 const top=()=>H*.56, deep=()=>H*.2, K=()=>H*.066;
 const man=(cx,cy,r,k,f)=>{x.save();x.translate(cx,cy);x.rotate(r);x.scale(f,1);x.strokeStyle=x.fillStyle='#191a1c';x.lineWidth=k*.36;x.lineCap=x.lineJoin='round';x.beginPath();x.arc(-k*1.25,-k*.1,k*.38,0,7);x.fill();x.beginPath();x.moveTo(-k*.7,0);x.lineTo(k*.5,k*.05);x.lineTo(k*1.15,-k*.55);x.lineTo(k*1.75,-k*.35);x.moveTo(k*.5,k*.05);x.lineTo(k*1.35,-k*.1);x.lineTo(k*1.85,-k*.75);x.moveTo(-k*.6,0);x.lineTo(-k*.3,-k*.75);x.lineTo(-k*.75,-k*1.15);x.moveTo(-k*.6,0);x.lineTo(k*.05,-k*.7);x.lineTo(k*.3,-k*1.2);x.stroke();x.restore()};
 const surf=X=>{let d=0;for(const b of B)d=Math.max(d,b.d*Math.exp(-(((X-b.x)/(H*.2))**2)));return top()+d};
 const paint=()=>{x.clearRect(0,0,W,H);const m=Math.max(18,W*.04),n=Math.round((W-2*m)/(H*.07)),g=(W-2*m)/n,by=H*.87;
  x.fillStyle='#8f1a13';x.beginPath();x.moveTo(m,by);for(let X=m;X<=W-m;X+=4)x.lineTo(X,surf(X));x.lineTo(W-m,by);x.fill();
  x.lineCap='round';for(let i=0;i<n;i++){const X=m+g*(i+.5),t=surf(X)+g*.62,q=(t-top()-g*.62)/deep();x.strokeStyle=q>.12?'#ffd9d4':'#f3b1aa';x.lineWidth=g*.72;x.beginPath();x.moveTo(X,by);x.quadraticCurveTo(X+q*g*.5*(i%2?1:-1),(t+by)/2,X,t);x.stroke()}
  x.strokeStyle='#d92a20';x.lineWidth=8;x.lineJoin='round';x.beginPath();x.moveTo(m,by);for(let X=m;X<W-m;X+=4)x.lineTo(X,surf(X));x.lineTo(W-m,surf(W-m));x.lineTo(W-m,by);x.stroke();
  x.fillStyle='#d92a20';x.fillRect(m-4,by-3,W-2*m+8,H*.07);for(const b of B)man(b.x,b.y,b.r,K(),b.f)};
 const step=(b,d)=>{const k=K()*1.0;
  if(b.s===0){b.v+=H*9*d;b.y+=b.v*d;b.r+=b.w*d;if(b.y+k*.4>=top()){b.s=1;b.dv=Math.min(b.v,H*3)}}
  else if(b.s===1){b.dv+=(-420*(b.d-deep()*.45)-26*b.dv)*d;b.d=Math.min(deep(),Math.max(0,b.d+b.dv*d));b.t+=d;b.r*=1-9*d;if(b.t>.42)b.s=2}
  else if(b.s===2){b.d-=b.d*7*d;b.r*=1-9*d;if(b.d<.8){b.d=0;b.s=3}}
  if(b.s)b.y=surf(b.x)-k*.42};
 const tick=t=>{let d=Math.min(.05,(t-last)/1000);last=t;while(d>0){const e=Math.min(d,.008);B.forEach(b=>step(b,e));d-=e}paint();raf=B.some(b=>b.s<3)?requestAnimationFrame(tick):0};
 const add=(X,Y)=>{const m=Math.max(18,W*.04)+K()*1.6,b={x:Math.min(W-m,Math.max(m,X)),y:Math.max(K(),Math.min(Y,top()-H*.14)),v:H*.3,s:0,d:0,dv:0,t:0,r:Math.random()*.9-.45,w:Math.random()*3-1.5,f:Math.random()<.5?1:-1};
  B=B.filter(o=>o.s<3||Math.abs(o.x-b.x)>K()*3.4);if(B.length>9)B.shift();if(still){b.s=3;b.d=deep()*.5;b.r=0;B.push(b);b.y=surf(b.x)-K()*.42;return paint()}
  B.push(b);if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
 cv.onpointerdown=e=>{const r=cv.getBoundingClientRect();add(e.clientX-r.left,e.clientY-r.top)};
 startDrop.r=()=>{cancelAnimationFrame(raf);raf=0;B=[];size();paint()};addEventListener('resize',startDrop.r);size();paint();
 io=new IntersectionObserver(e=>{if(e[0].isIntersecting){io.disconnect();[.28,.55,.8].forEach((p,i)=>setTimeout(()=>cv.isConnected&&add(W*p,H*.1),i*170))}},{threshold:.45});io.observe(cv);
}
addEventListener('hashchange',route); route();
// Fetch a page's main photo as soon as someone points at its link
app.addEventListener('pointerover',e=>{const a=e.target.closest&&e.target.closest('a[href^="#/p/"]');if(a){const p=P.find(x=>x.id===a.getAttribute('href').slice(4));if(p){new Image().src=`img/${p.img}.webp`;new Image().src=`img/${p.img2}.webp`}}});
