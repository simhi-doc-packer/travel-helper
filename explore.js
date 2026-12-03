var EX=(function(){
var CATS=[
{id:'attr',i:'🏛️',n:'אטרקציות',q:['["tourism"~"^(attraction|museum|gallery|zoo|theme_park|aquarium)$"]']},
{id:'kids',i:'🧒',n:'ילדים ומשפחות',q:['["leisure"~"^(playground|water_park|miniature_golf|trampoline_park|indoor_play)$"]','["tourism"~"^(zoo|theme_park|aquarium)$"]']},
{id:'night',i:'🔞',n:'חיי לילה (18+)',q:['["amenity"~"^(bar|pub|nightclub|casino)$"]']},
{id:'shop',i:'🛍️',n:'אאוטלטים וקניונים',q:['["shop"~"^(mall|outlet|department_store|shopping_centre)$"]','["shop"]["name"~"outlet|outlets|mall|center|centre|קניון|סנטר|אאוטלט",i]','["landuse"="retail"]["name"]','["building"="retail"]["name"]','["amenity"="marketplace"]["name"]']},
{id:'local',i:'🧺',n:'תוצרת ויצירה מקומית',q:['["shop"~"^(farm|deli|craft|gift|ceramics|cheese|wine|chocolate|pottery)$"]','["amenity"="marketplace"]']},
{id:'nature',i:'🌿',n:'טבע',q:['["leisure"~"^(park|nature_reserve|garden)$"]','["natural"~"^(beach|peak|waterfall)$"]','["tourism"="viewpoint"]']}];
var TL={attraction:'אטרקציה',museum:'מוזיאון',gallery:'גלריה',zoo:'גן חיות',theme_park:'פארק שעשועים',aquarium:'אקווריום',playground:'גן משחקים',water_park:'פארק מים',miniature_golf:'מיני גולף',trampoline_park:'פארק טרמפולינות',indoor_play:'משחקייה',bar:'בר',pub:'פאב',nightclub:'מועדון לילה',casino:'קזינו',mall:'קניון',outlet:'אאוטלט',department_store:'חנות כלבו',farm:'חנות חווה',deli:'מעדניה',craft:'יצירה ומלאכה',gift:'מתנות',ceramics:'קרמיקה',cheese:'גבינות',wine:'יין',chocolate:'שוקולד',pottery:'כלי חרס',marketplace:'שוק',park:'פארק',nature_reserve:'שמורת טבע',garden:'גן',beach:'חוף',peak:'פסגה',waterfall:'מפל',viewpoint:'נקודת תצפית'};
var S={more:{},place:null,off:0,sel:{attr:1},rad:3000,showAll:false,items:[],busy:false,cands:[]};
var D='';function $(i){return document.getElementById(i)}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
var DN={mo:1,tu:2,we:3,th:4,fr:5,sa:6,su:0};
function dayset(s){var r={},ok=true;s.split(',').forEach(function(p){p=p.trim().toLowerCase();var m=p.match(/^(mo|tu|we|th|fr|sa|su)(?:-(mo|tu|we|th|fr|sa|su))?$/);if(!m){ok=false;return}var a=DN[m[1]],b=m[2]?DN[m[2]]:a;for(var d=a;;d=(d+1)%7){r[d]=1;if(d==b)break}});return ok?r:null}
function parseOH(str,now){
 if(!str)return'unknown';var s=str.trim();if(/^24\/7$/i.test(s))return'open';
 var rules=s.split(';').map(function(x){return x.trim()}).filter(Boolean);var wd=now.getUTCDay(),min=now.getUTCHours()*60+now.getUTCMinutes();
 var byDay={};var partial=false;
 for(var k=0;k<rules.length;k++){var r=rules[k];
  if(/sunrise|sunset|dawn|dusk|week|\bjan|\bfeb|\bmar|\bapr|\bmay|\bjun|\bjul|\baug|\bsep|\boct|\bnov|\bdec|\+|"|\d{4}/i.test(r))return'unknown';
  if(/^ph\b/i.test(r)){partial=true;continue}
  var m=r.match(/^((?:(?:mo|tu|we|th|fr|sa|su)(?:-(?:mo|tu|we|th|fr|sa|su))?)(?:\s*,\s*(?:mo|tu|we|th|fr|sa|su)(?:-(?:mo|tu|we|th|fr|sa|su))?)*(?:\s*,\s*ph)?)?\s*(.*)$/i);
  if(!m)return'unknown';var days=m[1]?m[1].replace(/\s*,\s*ph/i,''):'';var rest=m[2].trim();var ds=days?dayset(days):{0:1,1:1,2:1,3:1,4:1,5:1,6:1};if(!ds)return'unknown';
  var ranges=[];
  if(/^(off|closed)$/i.test(rest)){ranges=[]}
  else if(/^24\/7$/i.test(rest)){ranges=[[0,1440]]}
  else{var parts=rest.split(',');for(var q=0;q<parts.length;q++){var t=parts[q].trim().match(/^(\d{1,2}):(\d\d)\s*-\s*(\d{1,2}):(\d\d)$/);if(!t)return'unknown';ranges.push([+t[1]*60+ +t[2],+t[3]*60+ +t[4]])}}
  for(var d in ds)byDay[d]=ranges}
 var today=byDay[wd]||[],prev=byDay[(wd+6)%7]||[];
 for(var i=0;i<today.length;i++){var a=today[i][0],b=today[i][1];if(b>a){if(min>=a&&min<b)return'open'}else if(b<a){if(min>=a)return'open'}}
 for(var j=0;j<prev.length;j++){var a2=prev[j][0],b2=prev[j][1];if(b2<a2&&min<b2)return'open'}
 if(!Object.keys(byDay).length)return'unknown';
 return partial?'closed':'closed'}
function dist(a,b,c,d){var R=6371000,x=(c-a)*Math.PI/180,y=(d-b)*Math.PI/180,l=Math.sin(x/2)*Math.sin(x/2)+Math.cos(a*Math.PI/180)*Math.cos(c*Math.PI/180)*Math.sin(y/2)*Math.sin(y/2);return 2*R*Math.asin(Math.sqrt(l))}
function fmtD(m){return m<1000?Math.round(m/10)*10+' מ\'':(m/1000).toFixed(1)+' ק"מ'}
function build(){
 var c=$('ex');c.innerHTML='<div class="top"><button class="back" id="exx">חזרה</button><h2 style="flex:1">🧭 גילוי באזור שלי</h2></div>'+
 '<div class="exb"><input id="excity" class="s" placeholder="עיר ומדינה, למשל: Paris, France" style="direction:ltr;text-align:left"><div class="exr"><button id="exgo" class="exbtn">חפש</button><button id="exgps" class="exbtn alt">📍 המיקום שלי</button></div><div id="excand"></div><div id="explace" class="exnote"></div>'+
 '<div class="exlab">מה לחפש</div><div id="exchips"></div><div class="exlab">טווח</div><div class="exr" id="exrad"></div><div id="exstat" class="exnote"></div><div id="exres"></div>'+
 '<p class="exnote" style="margin-top:16px">נתונים: OpenStreetMap (רישיון ODbL) ו-Open-Meteo. שעות פתיחה ומחירים מוזנים על ידי מתנדבים, ולכן חלקם חסרים או לא מעודכנים. מחיר מוצג רק אם הוא מופיע במקור, ואחרת כתוב שאין. העיר או המיקום שלך נשלחים לשירותים האלה כדי לקבל תוצאות.</p></div>';
 $('exx').onclick=function(){c.classList.remove('on')};
 $('exgo').onclick=function(){geo($('excity').value)};$('excity').onkeydown=function(e){if(e.key=='Enter')geo(this.value)};
 $('exgps').onclick=gps;chips();rads()}
function chips(){var all=CATS.every(function(c){return S.sel[c.id]});var h='<button class="exchip'+(all?' on':'')+'" data-c="ALL">⭐ הכל</button>';CATS.forEach(function(c){h+='<button class="exchip'+(S.sel[c.id]?' on':'')+'" data-c="'+c.id+'">'+c.i+' '+c.n+'</button>'});$('exchips').innerHTML=h;[].forEach.call($('exchips').children,function(b){b.onclick=function(){if(b.dataset.c=='ALL'){var a=CATS.every(function(c){return S.sel[c.id]});CATS.forEach(function(c){S.sel[c.id]=a?0:1})}else S.sel[b.dataset.c]=S.sel[b.dataset.c]?0:1;chips();if(S.place)search()}})}
function rads(){var h='';[1000,3000,10000].forEach(function(r){h+='<button class="exchip'+(S.rad==r?' on':'')+'" data-r="'+r+'">'+(r/1000)+' ק"מ</button>'});$('exrad').innerHTML=h;[].forEach.call($('exrad').children,function(b){b.onclick=function(){S.rad=+b.dataset.r;rads();if(S.place)search()}})}
function st(t){$('exstat').textContent=t||''}
function geo(q){q=(q||'').trim();if(!q){st('כתוב עיר ומדינה.');return}
 var pr=q.split(',');var city=pr[0].trim(),ctry=(pr.slice(1).join(',')||'').trim().toLowerCase();st('מחפש את העיר...');$('excand').innerHTML='';
 var u=function(l){return fetch('https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent(city)+'&count=10&format=json&language='+l).then(function(r){return r.json()})};
 Promise.all([u('he'),u('en')]).then(function(a){var he=a[0].results||[],en={};(a[1].results||[]).forEach(function(x){en[x.id]=x});
  var l=he.map(function(x){var e=en[x.id]||{};return{id:x.id,lat:x.latitude,lon:x.longitude,name:x.name,en:e.name||'',a1:x.admin1||'',c:x.country||'',cen:(e.country||'').toLowerCase(),cc:(x.country_code||'').toLowerCase(),pop:x.population||0}});
  if(ctry){var f=l.filter(function(x){return x.c.indexOf(ctry)>-1||x.cen.indexOf(ctry)>-1||x.cc==ctry});if(f.length)l=f}
  if(!l.length){st('לא נמצאה עיר בשם הזה. נסה לכתוב באנגלית, עם שם המדינה.');return}
  if(l.length==1){pick(l[0]);return}
  st('נמצאו כמה ערים, בחר:');var h='';l.slice(0,6).forEach(function(x,i){h+='<button class="excand" data-i="'+i+'">'+esc(x.name+(x.en&&x.en!=x.name?' ('+x.en+')':''))+', '+esc((x.a1?x.a1+', ':'')+x.c)+'</button>'});$('excand').innerHTML=h;S.cands=l;[].forEach.call($('excand').children,function(b){b.onclick=function(){$('excand').innerHTML='';pick(S.cands[+b.dataset.i])}})}).catch(function(){st('שירות החיפוש לא זמין כרגע. בדוק חיבור לאינטרנט ונסה שוב.')})}
function gps(){if(!navigator.geolocation){st('המכשיר לא תומך במיקום.');return}st('מבקש מיקום...');navigator.geolocation.getCurrentPosition(function(p){pick({lat:p.coords.latitude,lon:p.coords.longitude,name:'המיקום שלי',c:'',a1:'',en:''})},function(){st('לא התקבל אישור למיקום. אפשר לכתוב עיר ומדינה.')},{timeout:15000,maximumAge:60000})}
function pick(x){S.place=x;$('explace').textContent='📍 '+x.name+(x.c?', '+x.c:'');st('בודק שעה מקומית...');
 fetch('https://api.open-meteo.com/v1/forecast?latitude='+x.lat+'&longitude='+x.lon+'&current=temperature_2m&timezone=auto').then(function(r){return r.json()}).then(function(d){S.off=d.utc_offset_seconds||0;S.tz=d.timezone;search()}).catch(function(){S.off=-new Date().getTimezoneOffset()*60;search()})}
function search(){var p=S.place;if(!p)return;var sel=CATS.filter(function(c){return S.sel[c.id]});if(!sel.length){st('בחר לפחות קטגוריה אחת.');$('exres').innerHTML='';return}
 S.more={};st('מחפש מקומות באזור...');$('exres').innerHTML='';var body='';sel.forEach(function(c){c.q.forEach(function(q){body+='nwr'+q+'(around:'+S.rad+','+p.lat+','+p.lon+');'})});
 var data='[out:json][timeout:60];('+body+');out center tags;';
 var tryU=['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter','https://overpass.kumi.systems/api/interpreter'];
 (function go(i){var ac=new AbortController();var to=setTimeout(function(){ac.abort()},50000);fetch(tryU[i%tryU.length],{signal:ac.signal,method:'POST',body:'data='+encodeURIComponent(data),headers:{'Content-Type':'application/x-www-form-urlencoded'}}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){clearTimeout(to);S.items=j.elements||[];show()}).catch(function(){if(i+1<tryU.length*2)setTimeout(function(){go(i+1)},i>=tryU.length-1?2500:0);else nom(sel)})})(0)}
var NQ={attr:['tourism attraction','museum'],kids:['playground','amusement park'],night:['bar','nightclub'],shop:['retail','shopping mall','outlet','מרכז מסחרי','קניון'],local:['market','farm shop'],nature:['park','nature reserve']};
function nom(sel){var p=S.place,r=Math.max(S.rad,1000),dl=r/111000,dn=r/(111000*Math.cos(p.lat*Math.PI/180));var vb=(p.lon-dn)+','+(p.lat+dl)+','+(p.lon+dn)+','+(p.lat-dl);var qs=[];sel.forEach(function(c){(NQ[c.id]||[]).forEach(function(q){qs.push([c,q])})});qs=qs.slice(0,16);var out=[],seen={};
 st('שירות המקומות הראשי עמוס, מנסה מקור גיבוי...');
 (function nx(i){if(i>=qs.length){S.items=out;S.fb=true;if(!out.length){S.items=[];st('שני שירותי המקומות לא החזירו תוצאות כרגע (ייתכן עומס). נסה שוב בעוד דקה.');return}show();return}
  fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=20&bounded=1&viewbox='+vb+'&q='+encodeURIComponent(qs[i][1])+'&accept-language=he').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(a){a.forEach(function(x){var k=x.osm_type+x.osm_id;if(seen[k])return;seen[k]=1;var t={name:x.name||(x.display_name||'').split(',')[0]};t[x.category]=x.type;out.push({lat:+x.lat,lon:+x.lon,tags:t})});setTimeout(function(){nx(i+1)},1100)}).catch(function(){setTimeout(function(){nx(i+1)},1100)})})(0)}
function typ(t){var k=['tourism','leisure','amenity','shop','natural'];for(var i=0;i<k.length;i++){var v=t[k[i]];if(v&&TL[v])return TL[v]}return t.shop||t.tourism||t.leisure||t.amenity||''}
function show(){var p=S.place,now=new Date(Date.now()+S.off*1000),seen={},L=[];
 S.items.forEach(function(e){var t=e.tags||{};var name=t['name:he']||t.name||t['name:en'];if(!name)return;var la=e.lat||(e.center&&e.center.lat),lo=e.lon||(e.center&&e.center.lon);if(!la)return;var k=name+'|'+Math.round(la*500)+'|'+Math.round(lo*500);if(seen[k])return;seen[k]=1;L.push({n:name,t:t,la:la,lo:lo,d:dist(p.lat,p.lon,la,lo),o:parseOH(t.opening_hours,now)})});
 L.sort(function(a,b){return a.d-b.d});var op=L.filter(function(x){return x.o=='open'}),un=L.filter(function(x){return x.o=='unknown'}),cl=L.filter(function(x){return x.o=='closed'});
 var hh=String(now.getUTCHours()).padStart(2,'0')+':'+String(now.getUTCMinutes()).padStart(2,'0');
 st('שעה מקומית עכשיו: '+hh+'. נמצאו '+L.length+' מקומות: '+op.length+' פתוחים, '+un.length+' בלי שעות במקור, '+cl.length+' סגורים כרגע.');
 var h='';h+=sec('פתוח עכשיו',op,'op');h+=sec('שעות הפתיחה לא מופיעות במקור (אי אפשר לדעת אם פתוח)',un,'un');
 if(cl.length)h+='<button class="exchip" id="excl">'+(S.showAll?'הסתר':'הצג')+' '+cl.length+' סגורים כרגע</button>'+(S.showAll?sec('סגור כרגע',cl,'cl'):'');
 if(!L.length)h='<p class="exnote">לא נמצאו מקומות בטווח הזה. נסה טווח גדול יותר או קטגוריה אחרת.</p>';
 if(S.fb){h='<p class="exnote">המקור הראשי היה עמוס, לכן התוצאות ממקור גיבוי (Nominatim, OpenStreetMap): בלי שעות פתיחה ובלי מחירים, ויכולות להיות חלקיות.</p>'+h;S.fb=false}$('exres').innerHTML=h;[].forEach.call(document.querySelectorAll('.exmore'),function(b){b.onclick=function(){S.more[b.dataset.k]=(S.more[b.dataset.k]||40)+60;show()}});if($('excl'))$('excl').onclick=function(){S.showAll=!S.showAll;show()}}
function sec(title,arr,cls){if(!arr.length)return'';var h='<div class="exlab">'+title+'</div>';var n=S.more[cls]||40;arr.slice(0,n).forEach(function(x){h+=card(x,cls)});if(arr.length>n)h+='<button class="exchip exmore" data-k="'+cls+'">הצג עוד (מוצגים '+n+' מתוך '+arr.length+', לפי קרבה)</button>';return h}
function card(x,cls){var t=x.t,a=[];if(t['addr:street'])a.push(t['addr:street']+(t['addr:housenumber']?' '+t['addr:housenumber']:''));if(t['addr:city'])a.push(t['addr:city']);
 var price;if(t.charge)price='מחיר: '+esc(t.charge);else if(t.fee=='no')price='כניסה חינם (לפי המקור)';else if(t.fee=='yes')price='כניסה בתשלום, המחיר לא מופיע במקור';else price='מחיר: לא מופיע במקור';
 var badge=cls=='op'?'<span class="exb1 g">פתוח עכשיו</span>':cls=='cl'?'<span class="exb1 r">סגור</span>':'<span class="exb1">שעות לא ידועות</span>';
 var web=t.website||t['contact:website'],ph=t.phone||t['contact:phone'];var maps='https://www.google.com/maps/search/?api=1&query='+x.la+','+x.lo;
 var ageNote=t.min_age?' · מגיל '+esc(t.min_age):'';
 return '<div class="excard"><div class="exh"><b>'+esc(x.n)+'</b>'+badge+'</div><div class="exs">'+esc(typ(t))+' · '+fmtD(x.d)+ageNote+'</div>'+(a.length?'<div class="exs">'+esc(a.join(', '))+'</div>':'')+(t.opening_hours?'<div class="exs" style="direction:ltr;text-align:left">'+esc(t.opening_hours)+'</div>':'')+'<div class="exs">'+price+'</div>'+(t.description?'<div class="exs">'+esc(t['description:he']||t.description)+'</div>':'')+'<div class="exl"><a target="_blank" rel="noopener" href="'+maps+'">מפה</a>'+(ph?' <a href="tel:'+esc(ph.replace(/[^+\d]/g,''))+'">חיוג</a>':'')+(web&&/^https?:\/\//.test(web)?' <a target="_blank" rel="noopener" href="'+esc(web)+'">אתר</a>':'')+'</div></div>'}
return{open:function(){if(!$('exb')&&!$('exgo'))build();$('ex').classList.add('on')},parseOH:parseOH}})();
