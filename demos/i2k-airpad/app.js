// Every product fact here comes from i2kairpad.com. Anything unknown is left for the i2k team to confirm.
const P = [
 {id:'parks',name:'Trampoline parks',img:'parks',img2:'foam',h:'Swap the foam pit for clean air',lead:'A landing system for trampoline parks and family entertainment centers, in a standard size or cut to fit your space.',
  facts:[['Easier to clean','Spray, mop or UV treat the top sheet. Foam blocks trap dust and bacteria.'],['Fits small spaces','Impact absorption stays the same whatever the size or height.'],['Your artwork on top','Full digital or dye sublimation printing, neon colors and logos.'],['Usually 2 to 3 weeks','Made in the USA. Delivery, installation and foam removal on request.']],h2:'What a foam pit leaves behind',t2:'Foam pits need block after block replaced. On an AirPad, the top sheet is the part that wears, and it is inexpensive to replace.'},
 {id:'stunts',name:'Stunts and film',img:'stunt',img2:'stunt2',h:'Built around the stunt, not the other way round',lead:'Custom stunt airbags designed and made in one California warehouse.',
  facts:[['Any shape','A 6 ft wide bag that snakes between objects, or one hidden between two buildings.'],['Hidden in the shot','The surface can follow a shape, so it does not have to look like an airbag.'],['Matched colors','Over a dozen standard colors, plus custom PMS colors and printed logos.'],['Help on site','Delivery, installation and training on request.']],h2:'Tell us the scene',t2:'Send the space, the fall and the date. The people who draw the AirPad work in the same building as the people who make it.'},
 {id:'jobsites',name:'Job sites',img:'work',img2:'yard',h:'Fall protection that moves with the job',lead:'Passive fall protection for construction, transport, loading and manufacturing.',
  facts:[['Land anywhere','Workers do not have to land on their backs or in the middle.'],['Made to move','Set up and transfer between several job sites in a day.'],['Outdoor use','Designed for heavy use and extreme outdoor conditions.'],['Power options','110v blower, or gasoline-powered blowers.']],h2:'What it is made from',t2:'Rip-stop PVC coated top sheet, Crumple Tubes, a lower absorption chamber, and anchor straps with 2 inch welded D-rings.'},
 {id:'trucks',name:'Trucks and trailers',img:'truck',img2:'yard',h:'A soft edge for every trailer',lead:'Long, low AirPads that sit beside a truck or trailer while people load it.',
  facts:[['Runs along the trailer','Made to the length you load from.'],['Packs down','Let the air out and store it until the next load.'],['Land anywhere','The whole surface absorbs the fall, up to the edge.'],['Quick recovery','It resets after each impact.']],h2:'Measure once',t2:'Give us the trailer length and deck height. We come back with a size.'},
 {id:'gymnastics',name:'Gymnastics',img:'gym',img2:'foam',h:'Practice the hard one again',lead:'A landing surface for gyms that takes the place of a foam pit.',
  facts:[['Air leaves gently','Crumple Tubes form around the body and let the air out in a controlled way.'],['No crumbling foam','No blocks to break down, collect dust or replace.'],['Low upkeep','The top sheet is easy to clean and inexpensive to replace.'],['Your club on it','Print the club name and colors across the surface.']],h2:'Replacing a pit?',t2:'Measure the pit you have. An AirPad can be made to fill it.'},
 {id:'courts',name:'AirCourts',img:'courts',img2:'court2',h:'One floor. Pick the game.',lead:'Inflatable sport courts for basketball, soccer, volleyball and dodgeball.',
  facts:[['Printed your way','Dye-sublimated cover sheets with your lines, logo or artwork.'],['Swap the look','New top sheets attach with velcro strips.'],['Stays fresh','Antibacterial and antimicrobial polyester.'],['More than ball games','Works for Zorb balls and other attractions too.']],h2:'Bring the artwork',t2:'Send a logo or a rough idea. The sewing, including the velcro, is handled by i2k.'},
 {id:'rescue',name:'Rescue',img:'rescue',img2:'rescue2',h:'Ready when someone has to jump',lead:'Rescue airbags for first responders. The landing area is the whole surface, not just the middle.',
  facts:[['Every spot counts','A person can land anywhere without being bounced off.'],['Runs on what you have','Electric, gas, pneumatic or battery-powered blowers.'],['Packs small','With the air out, it folds to a manageable size for transport.'],['Many falls','It realigns before the person has climbed off.']],h2:'Talk to a person',t2:'Rescue equipment needs a conversation, not a cart. Call, or send the heights you plan for.'},
 {id:'softplay',name:'Soft play',img:'soft',img2:'soft2',h:'A playground for every age group',lead:'Indoor soft play structures and custom attractions for parks and family centers.',
  facts:[['Zones by age','Separate areas for small and bigger kids.'],['Planned to your room','Start from the floor space you have.'],['Works with AirPads','Add landing zones where kids climb and jump.'],['Your theme','Colors and artwork to match the venue.']],h2:'Start with the room',t2:'Send the floor space, the ceiling height and the ages you want to welcome.'}
];
const COL = [['Yellow','#ffc915'],['Red','#d8281e'],['Blue','#1660c4'],['Orange','#f0641e'],['Green','#2f8f3f'],['Black','#2a2827'],['White','#f2f2ef']];
const S = {use:'parks',l:30,w:20,h:6,c:0,logo:'YOUR LOGO',cut:false,built:false};
const $ = (s,r=document)=>r.querySelector(s), app = $('#app');
const esc = s => s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const tiles = list => `<div class="tiles${list.length<4?' t3':''}">${list.map(p=>`<a href="#/p/${p.id}"><img src="img/${p.img}.webp" alt="" loading="lazy"><span>${p.name}</span></a>`).join('')}</div>`;
const dropHtml = `<section class="drop"><div class="top"><h2>Drop someone. Anywhere.</h2><p>Tap a spot. The Crumple Tubes under it fold, let the air out, then stand back up. There is no “right” place to land.</p></div><canvas aria-label="Animation: a person lands on an AirPad and the tubes underneath fold and recover" role="img"></canvas><div class="row"><button class="b" id="dropb">Drop again</button><a href="#/how">How ZeroShock works</a></div></section>`;

const views = {
 home:()=>`<section class="hero"><div><h1>Who needs a soft landing?</h1><p>Standard and custom airbags with patented ZeroShock technology, for parks, gyms, job sites, film sets and rescue crews.</p><div class="row"><a class="b" href="#/build">Build your AirPad</a><a class="b k" href="#/quote">Get a quote</a></div></div><img src="img/jump.webp" alt="Two people jumping onto a blue AirPad"></section>
 <section><h2>Pick your kind of fall</h2>${tiles(P)}</section>${dropHtml}
 <section class="two"><img src="img/defy.webp" alt="Custom printed AirPad for Defy in the workshop"><div><h2>Your size. Your colors. Your logo.</h2><p>Set the length, width and height, choose a color and put your name on top. Then send it to us as a quote request.</p><div class="row"><a class="b" href="#/build">Build your AirPad</a></div></div></section>`,
 products:()=>`<section><h2>Pick your kind of fall</h2>${tiles(P)}</section>`,
 how:()=>dropHtml+`<section><h2>Inside an AirPad</h2><dl>${[['Top sheet','Coated and rip-stop. It takes the wear, wipes clean and can be replaced by itself.'],['Crumple Tubes','Tall air cylinders under the sheet. They fold around the body and push air down.'],['Base chamber','Takes the air the tubes push out, so you sink in and are not thrown back.'],['Blower','Keeps the bag full. Electric, gas, pneumatic or battery, depending on the job.']].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section><section class="two y"><div><h2>Room for more than one</h2><p>Depending on the height of the fall, several people can land at the same time, as close as 24 inches apart, without bouncing each other off.</p><div class="row"><a class="b k" href="#/build">Build your AirPad</a></div></div><img src="img/ninja.webp" alt="Large AirPad under a ninja course"></section>`,
 p:id=>{const p=P.find(x=>x.id===id);if(!p)return views.products();return `<section class="hero pg"><div><h1>${p.h}</h1><p>${p.lead}</p><div class="row"><a class="b" href="#/build" data-use="${p.id}">Build this one</a><a class="b k" href="#/quote" data-use="${p.id}">Get a quote</a></div></div><img src="img/${p.img}.webp" alt="${p.name}"></section><section><h2>${p.name}: the short version</h2><dl>${p.facts.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section><section class="two g"><img src="img/${p.img2}.webp" alt=""><div><h2>${p.h2}</h2><p>${p.t2}</p><div class="row"><a class="b" href="#/quote" data-use="${p.id}">Get a quote</a><a href="tel:+18887337780">(888) 733-7780</a></div></div></section><section><h2>Other falls we catch</h2>${tiles(P.filter(x=>x!==p).slice(0,3))}</section>`},
 build:()=>`<section class="bld"><div class="stage"><svg viewBox="0 0 760 560" role="img" aria-label="Drawing of your AirPad"></svg><p>The figure is 6 ft tall. The i2k team confirms the final size and height for your fall.</p></div><div class="ctl"><h1>Build your AirPad</h1>
 <fieldset><legend>Where will it be used?</legend><div class="opts" id="use">${P.map(p=>`<button type="button" data-v="${p.id}">${p.name}</button>`).join('')}</div></fieldset>
 <fieldset><legend>Size in feet</legend>${[['l','Length',8,80],['w','Width',6,50],['h','Height',2,12]].map(([k,n,a,b])=>`<div class="sl"><label for="s${k}">${n}</label><input type="range" id="s${k}" min="${a}" max="${b}" value="${S[k]}"><output></output></div>`).join('')}</fieldset>
 <fieldset><legend>Color</legend><div class="opts sw" id="col">${COL.map(([n,c],i)=>`<button type="button" data-v="${i}" aria-label="${n}" title="${n}" style="background:${c}"></button>`).join('')}</div></fieldset>
 <fieldset><label>Name on the top sheet<input type="text" id="logo" maxlength="16" value="${esc(S.logo)}"></label></fieldset>
 <div class="row"><button class="b k" type="button" id="cut" aria-pressed="false">See inside</button><a class="b" href="#/quote" id="toq">Quote this one</a></div></div></section>`,
 quote:()=>`<section class="q"><div><h1>Tell us the space. We price the AirPad.</h1><p>Prefer to talk? <a href="tel:+18887337780">(888) 733-7780</a></p>${S.built?`<div class="sum"><h3>Your AirPad</h3><ul><li>${P.find(p=>p.id===S.use).name}</li><li>${S.l} x ${S.w} ft, ${S.h} ft high</li><li>${COL[S.c][0]}${S.logo?`, printed “${esc(S.logo)}”`:''}</li></ul><p style="margin-top:12px"><a href="#/build">Change it</a></p></div>`:`<p style="margin-top:20px"><a href="#/build">Not sure about size? Build it first.</a></p>`}</div>
 <form novalidate><label>Where will it be used?<select name="use">${P.map(p=>`<option${p.id===S.use?' selected':''}>${p.name}</option>`).join('')}</select></label><label>Space available<input type="text" name="space" placeholder="Length x width" value="${S.built?`${S.l} x ${S.w} ft`:''}"></label><label>Highest fall, in feet<input type="text" name="fall" inputmode="numeric"></label><label>When do you need it?<input type="text" name="when" placeholder="Month or date"></label><label>Your name<input type="text" name="name" autocomplete="off" required></label><label>Work email<input type="email" name="email" autocomplete="off" required></label><label class="w">Anything else?<textarea name="more"></textarea></label><button class="b w">Send my details</button></form></section>`
};

function route(){
 const [,a,b] = (location.hash||'#/').split('/'), v = views[a] ? a : 'home';
 stopDrop(); app.innerHTML = views[v](b); scrollTo(0,0); $('nav').classList.remove('on'); $('.menu').setAttribute('aria-expanded','false');
 document.querySelectorAll('nav a').forEach(n=>n.getAttribute('href')==='#/'+(v==='p'?'products':v)?n.setAttribute('aria-current','page'):n.removeAttribute('aria-current'));
 app.querySelectorAll('[data-use]').forEach(e=>e.onclick=()=>{S.use=e.dataset.use});
 if($('.drop')) startDrop(); if(v==='build') build(); if(v==='quote') quote();
 if(route.n) app.focus({preventScroll:true}); route.n=1;
}
$('.menu').onclick=e=>{const o=$('nav').classList.toggle('on');e.target.setAttribute('aria-expanded',o)};

const shade=(h,k)=>'rgb('+[1,3,5].map(i=>Math.round(parseInt(h.substr(i,2),16)*k)).join()+')';
function draw(){
 const {l,w,h}=S, C=.866, sc=Math.min(620/((l+w)*C+5),430/((l+w)/2+h+3)), ox=380-(l-w)*C*sc/2, oy=290-((l+w)/2-h)*sc/2+8;
 const p=(x,y,z)=>[ox+(x-y)*C*sc,oy+((x+y)/2-z)*sc], pt=a=>a.map(q=>q.map(n=>n.toFixed(1)).join()).join(' ');
 const c=COL[S.c][1], top=[p(0,0,h),p(l,0,h),p(l,w,h),p(0,w,h)], L=[p(0,w,h),p(l,w,h),p(l,w,0),p(0,w,0)], R=[p(l,0,h),p(l,w,h),p(l,w,0),p(l,0,0)];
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
 if(S.logo){const n=S.logo.length, fs=Math.min(w*.5,l*.82/(n*.47)), dark=[2,3,4,5,1].includes(S.c); const o=p(l/2,w/2,h);
  s+=`<text transform="matrix(${C*sc},${sc/2},${-C*sc},${sc/2},${o[0]},${o[1]})" font-size="${fs}" y="${fs*.35}" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" fill="${dark?'#fff':'#1f1d1c'}">${esc(S.logo)}</text>`}
 const f=p(l+1.2,w+1.2,0), u=sc; // 6 ft figure
 s+=`<g fill="#1f1d1c" stroke="#e4e4e0" stroke-width="${u*.18}" paint-order="stroke"><circle cx="${f[0]}" cy="${f[1]-u*5.4}" r="${u*.55}"/><path d="M${f[0]-u*.8} ${f[1]-u*4.6}h${u*1.6}v${u*2.2}h${-u*.3}V${f[1]}h${-u*.45}v${-u*2}h${-u*.1}v${u*2}h${-u*.45}v${-u*2.4}h${-u*.3}z"/></g>`;
 $('.stage svg').innerHTML=s;
}
function build(){
 S.built=true;
 const sync=()=>{app.querySelectorAll('#use button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S.use));app.querySelectorAll('#col button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===S.c));for(const k of 'lwh')$('#s'+k).nextElementSibling.value=S[k]+' ft';$('#cut').textContent=S.cut?'Close it up':'See inside';$('#cut').setAttribute('aria-pressed',S.cut);draw()};
 app.querySelectorAll('#use button').forEach(b=>b.onclick=()=>{S.use=b.dataset.v;sync()});
 app.querySelectorAll('#col button').forEach(b=>b.onclick=()=>{S.c=+b.dataset.v;sync()});
 for(const k of 'lwh') $('#s'+k).oninput=e=>{S[k]=+e.target.value;sync()};
 $('#logo').oninput=e=>{S.logo=e.target.value.trim();draw()}; $('#cut').onclick=()=>{S.cut=!S.cut;sync()}; sync();
}
function quote(){
 $('form').onsubmit=e=>{e.preventDefault();const f=e.target;f.querySelectorAll('.err').forEach(x=>x.remove());let first;
  for(const [n,t] of [['name','Please add your name.'],['email','Please add an email like name@company.com.']]){const i=f[n];if(!i.value.trim()||!i.checkValidity()){i.insertAdjacentHTML('afterend',`<span class="err">${t}</span>`);i.setAttribute('aria-invalid',true);first=first||i}else i.removeAttribute('aria-invalid')}
  if(first)return first.focus();
  f.outerHTML=`<div role="status"><h2>That is how a quote request would feel.</h2><p>This is a demo, so nothing was sent or saved. On the real site, this would reach the i2k team with the size, color and use already filled in.</p><p style="margin-top:20px"><a href="#/">Back to the start</a></p></div>`};
}

let raf=0; const stopDrop=()=>{cancelAnimationFrame(raf);raf=0;removeEventListener('resize',startDrop.r)};
function startDrop(){
 const cv=$('.drop canvas'),x=cv.getContext('2d');let W,H,px=.62,y,v=0,st='idle',dent=0,dv=0,rot=0,last=0;
 const size=()=>{const d=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;x.setTransform(d,0,0,d,0,0)};
 const topY=()=>H*.5, max=()=>H*.24;
 const man=(cx,cy,r,k)=>{x.save();x.translate(cx,cy);x.rotate(r);x.strokeStyle=x.fillStyle='#ffd21f';x.lineWidth=k*.34;x.lineCap=x.lineJoin='round';x.beginPath();x.arc(-k*1.25,-k*.1,k*.36,0,7);x.fill();x.beginPath();x.moveTo(-k*.7,0);x.lineTo(k*.5,k*.05);x.lineTo(k*1.15,-k*.55);x.lineTo(k*1.75,-k*.35);x.moveTo(k*.5,k*.05);x.lineTo(k*1.35,-k*.1);x.lineTo(k*1.85,-k*.75);x.moveTo(-k*.6,0);x.lineTo(-k*.3,-k*.75);x.lineTo(-k*.75,-k*1.15);x.moveTo(-k*.6,0);x.lineTo(k*.05,-k*.7);x.lineTo(k*.3,-k*1.2);x.stroke();x.restore()};
 const surf=X=>topY()+dent*Math.exp(-Math.pow((X-px*W)/(H*.27),2));
 const paint=()=>{x.clearRect(0,0,W,H);const m=W*.05,n=Math.round((W-2*m)/(H*.075)),g=(W-2*m)/n,by=H*.84;
  for(let i=0;i<n;i++){const X=m+g*(i+.5),t=surf(X)+g*.4,sq=(t-topY())/max();x.strokeStyle=sq>.25?'#8d8782':'#6d6864';x.lineWidth=g*.74;x.lineCap='round';x.beginPath();x.moveTo(X,by);const bend=Math.max(0,sq)*g*.35*(i%2?1:-1);x.quadraticCurveTo(X+bend,(t+by)/2,X,t);x.stroke()}
  x.strokeStyle='#cf2a20';x.lineWidth=9;x.lineJoin='round';x.beginPath();x.moveTo(m-4,by);x.lineTo(m-4,surf(m));for(let X=m;X<=W-m;X+=5)x.lineTo(X,surf(X)-g*.08);x.lineTo(W-m+4,surf(W-m)-g*.08);x.lineTo(W-m+4,by);x.stroke();
  x.fillStyle='#cf2a20';x.fillRect(m-8,by-4,W-2*m+16,H*.09);
  man(px*W,y,rot,H*.062)};
 const rest=()=>{y=H*.17;v=0;dent=0;dv=0;rot=-.12;st='idle'};
 const tick=t=>{const d=Math.min(.03,(t-last)/1000||.016);last=t;const k=H*.075;
  if(st==='fall'){v+=H*4.6*d;y+=v*d;rot-=d*.25;if(y+k>=topY()){st='land';dv=v*.62}}
  else if(st==='land'){dv+=(-34*(dent-max()*.62)-9*dv)*d*1.6;dent+=dv*d;dent=Math.min(dent,max());y=topY()+dent-k;if(Math.abs(dv)<3&&Math.abs(dent-max()*.62)<2){st='hold';v=0}}
  else if(st==='hold'){v+=d;if(v>.7)st='up'}
  else if(st==='up'){dent+=(0-dent)*d*4;y=topY()+dent-k;if(dent<.6){dent=0;st='done'}}
  paint();raf=(st==='idle'||st==='done')?0:requestAnimationFrame(tick)};
 const go=()=>{cancelAnimationFrame(raf);rest();if(still){dent=max()*.62;y=topY()+dent-H*.075;paint();return}st='fall';last=performance.now();raf=requestAnimationFrame(tick)};
 cv.onclick=e=>{const r=cv.getBoundingClientRect();px=Math.min(.9,Math.max(.1,(e.clientX-r.left)/r.width));go()};
 $('#dropb').onclick=()=>{px=.12+Math.random()*.76;go()};
 startDrop.r=()=>{cancelAnimationFrame(raf);size();rest();paint()};addEventListener('resize',startDrop.r);size();rest();paint();
}
addEventListener('hashchange',route); route();
