// CampusFlow design prototype. Every trip, time and seat count is illustrative.
const $ = selector => document.querySelector(selector);
const app = $('#app'), dialog = $('#dialog');
let ar = navigator.language.toLowerCase().startsWith('ar');
let page = 'map', route = 0, origin = 0, zoom = 1, search = '';
let bookings = [], noticeTimer;
const t = (en, arabic) => ar ? arabic : en;
const stations = [
  ['Main Gate','البوابة الرئيسية'],['Library','المكتبة'],['Engineering','الهندسة'],['North Gate','البوابة الشمالية'],
  ['Science','العلوم'],['Medicine','الطب'],['South Gate','البوابة الجنوبية'],['Arts','الآداب'],
  ['Stadium','الملعب'],['Sports Complex','المجمع الرياضي']
];
const routes = [
  { stops:[0,1,2,3], times:[4,7,10,13], bus:'07', seats:8, color:'#00634b' },
  { stops:[0,4,5,6], times:[9,12,15,18], bus:'12', seats:2, color:'#315e91' },
  { stops:[0,7,8,9], times:[12,15,17,20], bus:'15', seats:0, color:'#774f80' }
];
const station = id => t(...stations[id]);
const dest = i => station(routes[i].stops.at(-1));
const bus = i => t('Bus ','الحافلة ') + '<bdi>'+routes[i].bus+'</bdi>';
const at = m => '<bdi class="time">10:'+ String(m).padStart(2,'0')+'</bdi>';
const minutes = m => t(m+' min',m+(m<=10?' دقائق':' دقيقة'));
const eta = (i,stop) => routes[i].times[routes[i].stops.indexOf(stop)];
const count = i => routes[i].seats - bookings.filter(b=>b.route===i).length;
const seats = i => {
  const n=count(i);
  return n===0?t('Full','مكتملة') : n===2?t('2 seats left','مقعدان متاحان') :
    n===1?t('1 seat left','مقعد واحد متاح') : t(n+' seats left',n+' مقاعد متاحة');
};
const icons = {
 bus:'<rect x="4" y="3" width="16" height="16" rx="4"/><path d="M4 12h16M5 7h14M7 19v2m10-2v2M8 15.5h.1m7.9 0h.1"/>',
 globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
 map:'<path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zm6-2v15m6-12v15"/>',
 routes:'<path d="M7 18V8Q7 5 10 5h6M7 15l6-5 4 4 4-4"/><circle cx="7" cy="19" r="2"/><circle cx="18" cy="5" r="2"/>',
 reservations:'<path d="M4 5h16q1 0 1 1v4a2 2 0 0 0 0 4v4q0 1-1 1H4q-1 0-1-1v-4a2 2 0 0 0 0-4V6q0-1 1-1zm11 0v3m0 3v2m0 3v3"/>',
 pin:'<path d="M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.6"/>',
 down:'<path d="m6 9 6 6 6-6"/>',next:'<path d="m9 5 7 7-7 7"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',
 seat:'<path d="M5 15h13q2 0 2 2v1H7q-3 0-3-3L3 6q0-2 2-2h1l2 9m0 5-1 3m10-3 1 3"/>',
 check:'<path d="m4 13 5 5L20 6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
 search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
 focus:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
 eye:'<path d="M2 12q10-15 20 0-10 15-20 0z"/><circle cx="12" cy="12" r="3"/>'
};
const icon = (name,size=20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="i-${name}">${icons[name]}</svg>`;
const button = (action,label,cls='',extra='') => `<button type="button" class="${cls}" data-action="${action}" ${extra}>${label}</button>`;
const iconBtn = (act,name,label) => button(act,icon(name),'square',`aria-label="${label}" title="${label}"`);
const badge = i => `<span class="badge" style="background:${routes[i].color}">0${i+1}</span>`;
const brand = () => `<div class="brand"><span>${icon('bus',23)}</span>${t('Intel Transport','إنتل ترانسبورت')}</div>`;
const uni = () => `<div class="kicker">${t('University of Jordan','الجامعة الأردنية')}</div>`;
const demo = () => `<span class="demo">${t('Demo data','بيانات تجريبية')}</span>`;
function header(signedIn=true) {
  const nav = [['map',t('Live map','الخريطة')],['routes',t('Routes','المسارات')],['reservations',t('Reservations','حجوزاتي')]];
  return `<header>${brand()}${signedIn?`<nav aria-label="${t('Main','الرئيسية')}">${nav.map(([key,title])=>button(key,icon(key)+title,'tab',page===key?'aria-current="page"':'')).join('')}</nav>`:''}
    <div class="tools">${button('language',icon('globe',18)+'<span lang="'+t('ar','en')+'">'+t('العربية','English')+'</span>','lang')}
    ${signedIn?button('account','YA','avatar','aria-label="'+t('Account','حسابي')+'"'):''}</div></header>`;
}
function picker() {
  return button('stops',icon('pin')+`<span>${station(origin)}</span>`+icon('down'),'picker','aria-label="'+t('Boarding stop','محطة الصعود')+' '+station(origin)+'"');
}
const availability = i => `<span class="status ${count(i)===0?'full':count(i)<=2?'few':''}">${icon('seat',18)} ${seats(i)}</span>`;
function timeline(i,stop) {
  const r=routes[i];
  return `<ol class="timeline" style="--line:${r.color}">${r.stops.map((id,j)=>`
    <li class="${stop===id?'current':j<r.stops.indexOf(stop)?'before':''}"><span>${station(id)} ${id===stop?`<small>${t('Board here','محطة الصعود')}</small>`:''}</span>${at(r.times[j])}</li>`).join('')}</ol>`;
}
function action(i) {
  const reserved=bookings.some(b=>b.route===i);
  if(reserved) return button('reservations',icon('check')+t('View reservation','عرض الحجز'),'primary');
  if(!count(i)) return button('routes',t('Bus full · See other routes','الحافلة مكتملة · عرض المسارات الأخرى'),'primary');
  return button('confirm',icon('reservations')+t('Reserve a seat','احجز مقعدًا'),'primary');
}
function journey() {
  return `<section class="journey">
    <div class="wide">${uni()}<h1>${t('Next bus','الحافلة القادمة')}</h1></div>
    <div class="lineTitle">${badge(route)}<div><h2>${dest(route)}</h2><div class="sub">${bus(route)} · ${t('via ','عبر ')}${station(routes[route].stops[1])}</div></div>
    ${button('routes',t('Change','تغيير'),'link')}</div>
    <div class="origin">${picker()}</div>
    <div class="metrics"><div><strong>${minutes(eta(route,origin))}</strong><div class="sub">${t('until arrival','للوصول')}</div></div><div>${availability(route)}<div class="sub">${t('Board at ','الصعود ')}${at(eta(route,origin))}</div></div></div>
    <div class="wide"><h3>${t('Route stops','محطات المسار')}</h3>${timeline(route,origin)}</div>
    <div class="journeyActions">${button('details',t('View route stops','عرض المحطات')+icon('next',15),'link compact')}${action(route)}</div>
  </section>`;
}


// Geometry stays fixed when the surrounding layout switches to Arabic.
const coords = [[23,72],[42,54],[61,37],[76,20],[44,65],[60,68],[79,80],[36,41],[52,24],[71,32]];
const lines = [
  'M65 808 L230 720 L321 672 Q340 661 340 637 L340 580 Q340 540 380 540 H520 Q554 540 554 508 V405 Q554 370 588 370 H690 Q716 370 716 345 V255 Q716 235 740 216 L760 200',
  'M65 808 L230 720 L340 662 L370 650 H503 Q532 650 548 660 L600 680 L730 730 Q754 740 770 766 L790 800',
  'M65 808 L230 720 L321 672 Q340 661 340 637 V472 Q340 450 360 410 L418 293 Q438 252 520 240 H604 Q635 240 655 268 L710 320'
];
const blocks = [[-12,12,128,61],[153,20,60,157],[301,62,184,58],[321,125,53,55],[582,-33,70,166],[793,42,122,68],[930,5,48,110],
 [97,282,90,74],[105,358,64,36],[237,281,112,58],[248,341,40,72],[462,351,52,100],[398,421,64,30],[601,280,55,43],
 [805,263,64,120],[869,263,71,36],[797,428,150,59],[611,456,70,62],[630,516,105,49],[815,535,63,104],[877,591,73,48],
 [-14,498,137,78],[132,511,67,102],[226,465,54,100],[225,575,72,38],[392,580,84,33],[433,768,140,72],[617,799,65,57],
 [856,733,116,92],[52,890,123,60],[262,843,58,97],[265,902,99,37],[730,920,140,110],[967,894,60,130]];
function campus() {
  const groves=[[63,188],[264,144],[559,166],[877,168],[342,366],[60,435],[741,430],[506,476],[585,602],[73,669],[303,784],[678,899],[938,560],[475,936],[182,845]];
  const trees=groves.map(([x,y],k)=>Array.from({length:10},(_,i)=>{
    const dx=Math.sin(k*8+i*7)*((i+1)*6),dy=Math.cos(k*4+i*7)*((i+1)*5);
    return `<circle cx="${x+dx}" cy="${y+dy}" r="${8+i%4*2}" fill="${['#BFD7B9','#BCD0AF','#A9CBB0'][i%3]}" opacity=".85"/>`;
  }).join('')).join('');
  const smallRoads='M-20 235 H177 Q212 235 267 215 L475 153 M163 -20 L143 218 M-20 446 H329 M70 237 V442 M206 230 V430 M20 687 L232 631 M213 615 V998 M388 255 V480 M614 0 V185 M551 82 H1000 M761 0 L790 224 L1000 195 M761 346 H1000 M773 500 L1000 552 M449 510 V700 M380 700 V1010 M408 885 H885 M604 733 V1010 M741 721 L893 1010 M976 144 V750';
  return `<svg class="plan" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
    <rect width="1000" height="1000" fill="#f2f1e8"/>
    <path fill="#dcead7" d="M0 40Q180 180 230 100T570 90L545 227 36 248 0 350ZM0 594L224 659 0 830ZM392 276H691V506H337ZM213 772L334 702 401 1000H218ZM585 390H790V647H585ZM737 0L980 134 894 202 737 178ZM581 804L987 875 1000 1000H559Z"/>
    <g transform="translate(815 176) rotate(-8)"><rect width="134" height="70" rx="33" fill="#e6ceb9"/><rect x="12" y="11" width="110" height="48" rx="23" fill="#bfdaba"/><path d="M67 12v45" stroke="white"/><circle cx="67" cy="35" r="12" stroke="white" fill="none"/></g>
    <path d="${smallRoads}" fill="none" stroke="#fff" stroke-width="9"/>
    <path d="M-34 975Q113 810 258 813T477 1014M191 0Q215 122 264 190T438 244M540 -30L533 196 780 240 758 625 1040 660M0 365H210L256 716M682 0L720 179 889 2M500 1012L880 664 1042 452" fill="none" stroke="#fff" stroke-width="19"/>
    <g fill="#e5dece" stroke="#d9d0c1" stroke-width="1.6">${blocks.map(([x,y,w,h])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/>`).join('')}</g>
    ${trees}
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      ${lines.map(d=>`<path d="${d}" stroke="#fff" stroke-width="24"/>`).join('')}
      <path d="${lines[route]}" stroke="white" stroke-width="12" vector-effect="non-scaling-stroke"/>
      <path d="${lines[route]}" stroke="${routes[route].color}" stroke-width="6" vector-effect="non-scaling-stroke"/>
    </g></svg>`;
}
function mapPanel(){
  const r=routes[route];
  const markers=r.stops.map(id=>{
    const [x,y]=coords[id];
    const cls='pin stop-'+id+' '+(id===origin?'boarding ':'')+([2,5,7,9].includes(id)?'below':'above');
    return button('marker:'+id,`<span>${station(id)}</span>`,cls,`style="left:${x}%;top:${y}%"`);
  }).join('');
  return `<section class="map line-${route}" aria-label="${t('Campus map','خريطة الحرم الجامعي')}" style="--line:${r.color}">
    <div class="viewport"><div class="canvas">${campus()}${markers}<span class="bus" title="${bus(route).replace(/<[^>]+>/g,'')}">${icon('bus',23)}</span></div></div>
    ${demo()}<div class="zoom">${iconBtn('plus','plus',t('Zoom in','تكبير'))}${iconBtn('minus','minus',t('Zoom out','تصغير'))}${iconBtn('focus','focus',t('Fit route','عرض المسار بالكامل'))}</div>
    <div class="fresh"><i></i>${t('Updated 6 s ago','آخر تحديث قبل 6 ثوانٍ')}</div>
  </section>`;
}
function board() {
  return `<section class="board">${uni()}<h1>${t('Routes','المسارات')}</h1>
    <label class="search">${icon('search')}<input type="search" id="query" aria-label="${t('Search routes or stops','البحث عن مسار أو محطة')}" placeholder="${t('Search routes or stops','ابحث عن مسار أو محطة')}"></label>
    ${picker()}<div class="list" id="results">${rows()}</div>${demo()}</section>`;
}
function rows() {
  const q=search.trim().toLowerCase();
  return routes.map((r,i)=>{
    if(!r.stops.slice(0,-1).includes(origin) || !('0'+(i+1)+' '+r.stops.map(n=>stations[n].join(' ')).join(' ')).toLowerCase().includes(q))return '';
    const preview=r.stops.map((id,n)=>`<i class="${id===origin?'here':''}" style="left:${100*n/3}%"></i>`).join('');
    return button('select:'+i,`<span class="row">${badge(i)}<span class="name"><b>${dest(i)}</b><small>${bus(i)}</small></span>
      <span class="arrival"><b>${minutes(eta(i,origin))}</b>${availability(i)}</span>${icon('next',17)}</span>
      <span class="track" style="--line:${r.color}">${preview}</span><span class="ends"><small>${station(r.stops[0])}</small><small>${dest(i)}</small></span>`,'departure',i===route?'aria-pressed="true"':'');
  }).join('')||`<div class="empty"><h3>${t('No matching routes','لا توجد مسارات مطابقة')}</h3>${button('clear',t('Show all routes','عرض كل المسارات'),'link')}</div>`;
}
function trip(i,stop) {
  const r=routes[i];
  return `<div class="lineTitle">${badge(i)}<div><h2>${dest(i)}</h2><div class="sub">${bus(i)} · ${t('Today','اليوم')}</div></div></div>
    <ol class="timeline" style="--line:${r.color}"><li>${station(stop)}${at(eta(i,stop))}</li><li>${dest(i)}${at(r.times.at(-1))}</li></ol>
    <div class="oneSeat">${icon('seat')} ${t('One seat','مقعد واحد')} · ${t('Boarding in ','الصعود بعد ')}${minutes(eta(i,stop))}</div>`;
}
function tickets(){
  return `<section class="tickets">${uni()}<h1>${t('Reservations','حجوزاتي')}</h1>
    ${bookings.length?bookings.map(({route:i,stop})=>`<article class="pass">
      <div class="confirmed">${icon('check',17)}${t('Confirmed','مؤكد')}</div>
      ${trip(i,stop)}<img src="art/ticket.svg" alt="">
      ${button('track:'+i,icon('map')+t('Track bus','تتبع الحافلة'),'primary')}
      ${button('cancel:'+i,t('Cancel reservation','إلغاء الحجز'),'link danger')}</article>`).join(''):
    `<div class="empty"><img src="art/ticket.svg" alt=""><h2>${t('No upcoming trips','لا توجد رحلات قادمة')}</h2>
      <p>${t('Choose a route to reserve a seat.','اختر مسارًا لحجز مقعد.')}</p>${button('routes',t('Browse routes','تصفّح المسارات')+icon('arrow'),'primary')}</div>`}
    ${demo()}</section>`;
}
function auth(){
  const join=page==='register';
  const field=(id,label,kind,val)=>`<label class="field" for="${id}">${label}</label><div class="input">
    <input id="${id}" type="${kind}" autocomplete="off" required value="${val}" ${id==='email'?'dir="ltr"':''}>
    ${kind==='password'?iconBtn('eye:'+id,'eye',t('Show password','إظهار كلمة المرور')):''}</div>`;
  const title=join?t('Create account','إنشاء حساب'):t('Sign in','تسجيل الدخول');
  return `${header(false)}<main class="auth">
    <form id="auth" autocomplete="off"><img class="compact" src="art/campus-small.svg" alt="">
      ${uni()}<h1>${title}</h1>
      <p class="hint">${t('Use the sample details below. No account will be created.','استخدم البيانات التجريبية أدناه. لن يتم إنشاء حساب فعلي.')}</p>
      ${join?field('name',t('Full name','الاسم الكامل'),'text',t('Demo Student','طالب تجريبي')):''}
      ${field('email',t('University email','البريد الجامعي'),'email','student@example.com')}
      ${field('password',t('Password','كلمة المرور'),'password','example')}
      ${join?field('repeat',t('Confirm password','تأكيد كلمة المرور'),'password','example'):''}
      <div id="error" role="alert"></div>
      <button class="primary" type="submit">${title} ${icon('arrow')}</button>
      ${join?button('login',t('Already have an account? Sign in','لديك حساب؟ سجل الدخول'),'link'):button('register',t('Create an account','إنشاء حساب جديد'),'link')}
    </form><div class="scene"></div></main>`;
}
function openSheet(type,n) {
  let title,body;
  if(type==='stops') {
    title=t('Boarding stop','محطة الصعود');
    const ids=page==='routes'?[...new Set(routes.flatMap(r=>r.stops.slice(0,-1)))]:routes[route].stops.slice(0,-1);
    body=ids.map(id=>button('stop:'+id,icon('pin')+station(id)+(id===origin?icon('check'):''),'option')).join('');
  } else if(type==='details'){
    title=t('Route stops','محطات المسار');
    body=`<div class="lineTitle">${badge(route)}<h2>${dest(route)}</h2></div>${timeline(route,origin)}${action(route)}`;
  } else if(type==='confirm'){
    title=t('Confirm reservation','تأكيد الحجز');
    body=trip(route,origin)+button('reserve',title,'primary')+button('close',t('Back','رجوع'),'link');
  } else if(type==='cancel'){
    title=t('Cancel this reservation?','هل تريد إلغاء الحجز؟');
    body=trip(n,bookings.find(b=>b.route===n).stop)+button('remove:'+n,t('Cancel reservation','إلغاء الحجز'),'primary destructive')+button('close',t('Keep reservation','الاحتفاظ بالحجز'),'link');
  } else if(type==='account') {
    title=t('Demo account','حساب تجريبي');
    body=`<p>${t('This preview uses sample routes and reservations. Sign out to review sign-in and registration.','يستخدم هذا العرض مسارات وحجوزات تجريبية. سجّل الخروج لتجربة تسجيل الدخول وإنشاء حساب.')}</p>`+
      button('login',t('Sign out','تسجيل الخروج'),'primary');
  } else if(type==='marker'){
    title=station(n);
    body=`<p>${bus(route)} · ${t('Estimated arrival','الوصول المتوقع')} ${at(eta(route,n))}</p>`+
      (n===routes[route].stops.at(-1)?button('close',t('Final stop · Back to map','المحطة الأخيرة · العودة للخريطة'),'primary'):
      button('stop:'+n,t('Board here','الصعود من هنا'),'primary'));
  }
  dialog.innerHTML=`<div class="dialogHead"><h2 id="dialogTitle">${title}</h2>${iconBtn('close','close',t('Close','إغلاق'))}</div>${body}`;
  if(!dialog.open)dialog.showModal();
  dialog.querySelector('button').focus();
}
function notice(message){
  clearTimeout(noticeTimer);
  $('#notice').textContent=message;
  noticeTimer=setTimeout(()=>$('#notice').textContent='',2600);
}
function render(){
  document.documentElement.dir=ar?'rtl':'ltr';
  document.documentElement.lang=ar?'ar':'en';
  if(dialog.open)dialog.close();
  if(page==='login'||page==='register') app.innerHTML=auth();
  else app.innerHTML=header()+`<main class="${page}Page">${page==='map'?journey()+mapPanel():page==='routes'?board()+mapPanel():tickets()}</main>`;
  if($('#query'))$('#query').value=search;
  zoom=1;
  window.scrollTo(0,0);

}
function scaleMap(scale) {
  zoom=Math.max(1,Math.min(2,scale));
  const map=$('.canvas');
  if(!map)return;
  map.style.width=map.style.height=(zoom*100)+'%';
  const view=map.parentElement;
  view.scrollTo({left:(view.scrollWidth-view.clientWidth)/2,top:(view.scrollHeight-view.clientHeight)/2});
}
function go(next){
  page=next;
  search='';
  render();
}
document.addEventListener('input',e=>{
  if(e.target.id==='query'){
    search=e.target.value;
    $('#results').innerHTML=rows();
  }
});
document.addEventListener('submit',e=>{
  e.preventDefault();
  if($('#repeat') && $('#repeat').value!==$('#password').value){
    $('#error').textContent=t('The passwords do not match.','كلمتا المرور غير متطابقتين.');
    return;
  }
  go('map');
});
dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
});
document.addEventListener('click',e=>{
  const target=e.target.closest('[data-action]');
  if(!target)return;
  const [key,param]=target.dataset.action.split(':');
  const n=Number(param);
  switch(key){
    case 'language':{
      const oldFields=Array.from(document.querySelectorAll('form input')).map(el=>[el.id,el.value]);
      ar=!ar;
      render();
      oldFields.forEach(([id,value])=>{if(id!=='name'||!['Demo Student','طالب تجريبي'].includes(value))$('#'+id).value=value});
      $('[data-action="language"]').focus();
      break;
    }
    case 'map': case 'reservations': case 'login': case 'register': go(key);break;
    case 'routes': if(count(route)===0)origin=0;go('routes');break;
    case 'select': route=n;go('map');break;
    case 'stops': case 'marker': case 'details': case 'account': case 'cancel': case 'confirm': openSheet(key,n);break;
    case 'stop':
      origin=n;
      if(!routes[route].stops.includes(origin))route=routes.findIndex(r=>r.stops.includes(origin));
      render();break;
    case 'close':dialog.close();break;
    case 'clear':search='';origin=0;render();$('#query').focus();break;
    case 'reserve':
      if(count(route)>0 && !bookings.some(b=>b.route===route)){
        bookings.push({route,stop:origin});
        go('reservations');
        notice(t('Seat reserved · Demo only','تم حجز مقعد تجريبي'));
      }
      break;
    case 'remove':
      bookings=bookings.filter(b=>b.route!==n);
      go('reservations');
      notice(t('Reservation cancelled','تم إلغاء الحجز'));break;
    case 'track':
      route=n;origin=bookings.find(b=>b.route===n).stop;go('map');break;
    case 'eye':{
      const field=$('#'+param);
      field.type=field.type==='text'?'password':'text';
      target.setAttribute('aria-pressed',String(field.type==='text'));
      target.title=field.type==='text'?t('Hide password','إخفاء كلمة المرور'):t('Show password','إظهار كلمة المرور');
      target.setAttribute('aria-label',target.title);break;
    }
    case 'plus': scaleMap(zoom+.25);break;
    case 'minus': scaleMap(zoom-.25);break;
    case 'focus': scaleMap(1);break;
  }
});
render();
