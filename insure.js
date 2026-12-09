/* השוואת ביטוחי נסיעות - נתונים ממחירונים רשמיים שפורסמו (נבדק 9.12.2026) */
var INS=(function(){
function $(i){return document.getElementById(i)}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
var ILS=3.27,ILSD='9.12.2026'; /* שער דולר-שקל 3.27, נכון ל-9.12.2026 */
/* תעריף יומי בדולר לאירופה, לפי קבוצת גיל: ילד(0-18), 19-40, 41-60, 61-70, 71-75, 76+
   us=מכפיל ארה"ב/קנדה, world=מכפיל שאר העולם, sr=תוספת איתור וחילוץ ליום
   e=הרחבות ליום למבוטח: pre מצב רפואי קודם, sport ספורט אתגרי, ski סקי, cancel ביטול נסיעה, bag כבודה, phone טלפון, laptop מחשב, car רכב שכור
   מספרים מסומנים בקוד כהערכה (est) כשלא פורסם תעריף מלא
   חברה בלי מחירון פומבי מלא (AIG) מוצגת בלי מחיר מחושב, עם קישור לקבלת הצעה */
var CO=[
{id:'pcard',n:'פספורטכארד',i:'💳',rt:95,buy:'https://buy.pcard.co.il/',site:'https://www.passportcard.co.il/travel-insurance/',
 hesder:'card',bur:5,med:'עד $5,000,000',
 rates:[3.00,3.00,3.00,4.90,17.00,26.75],us:1.42,world:1.15,sr:0.20,
 e:{pre:3.50,sport:0.50,ski:10.00,cancel:0.80,bag:0.50,phone:1.60,laptop:0.50,car:7.00},
 pay:'הכרטיס הנטען משלם לרופא ולבית החולים במקום — רק באישור מראש של פספורטכארד ובכפוף לתנאי הפוליסה, בלי השתתפות עצמית. בלי אישור מראש משלמים מהכיס ומבקשים החזר.',
 note:'היקרה יותר, במיוחד מעל גיל 70, אבל אפס בירוקרטיה כשיש אישור: אין קבלות ואין המתנה להחזר.'},
{id:'yashir',n:'ביטוח ישיר',i:'🟦',rt:93,buy:'https://www.555.co.il/travel/',site:'https://www.555.co.il/travel/',
 hesder:'airdoctor',bur:4.5,med:'עד $5,000,000',
 rates:[2.00,2.00,3.00,4.80,6.60,9.50],us:1.55,world:1.15,sr:0.50,
 e:{pre:2.64,sport:0.50,ski:8.00,cancel:0.50,bag:0.40,phone:1.60,laptop:1.60,car:7.00},
 pay:'רופא של Air Doctor בלי תשלום במקום. לשאר ההוצאות: משלמים קודם ומקבלים החזר מיידי בביט עד $555.',
 note:'הזולה בהרחבה למצב רפואי קודם ($2.64 ליום). איתור וחילוץ בתוספת $0.50 ליום.'},
{id:'phoenix',n:'הפניקס',i:'🔥',rt:92,buy:'https://smart.fnx.co.il/travel/',site:'https://www.fnx.co.il/travel-insurance/',
 hesder:'airdoctor',bur:4.5,med:'ללא תקרת סכום',
 rates:[2.00,2.20,3.10,5.00,6.55,9.00],us:1.50,world:1.15,sr:0.20,
 e:{pre:4.00,sport:0.50,ski:10.00,cancel:0.70,bag:0.50,phone:1.00,laptop:0.80,car:7.00},
 pay:'רופא של Air Doctor דרך האפליקציה והפניקס משלמת לו ישירות.',
 bagd:'איחור מזוודה: $200 בביט.',
 note:'הכיסוי הרפואי בלי תקרת סכום ובלי השתתפות עצמית. ההרחבה למצב רפואי קודם מכסה עד $500,000, הגבוה בהשוואה.'},
{id:'aig',n:'AIG',i:'🏆',rt:90,buy:'https://www.aig.co.il/travel-insurance/',site:'https://www.aig.co.il/travel-insurance/',
 hesder:'quickpay',bur:4.5,med:'לפי תנאי הפוליסה',
 pay:'משלמים לרופא מהכיס. באפליקציית Safe Travel מעלים חשבונית וסיכום רפואי, ואחרי אישור התביעה מקבלים החזר מיידי עד $500 לכרטיסי ויזה/ישראכרט בלבד. זהו החזר, לא תשלום ישיר לרופא.',
 bagd:'איחור כבודה מעל 12 שעות: $150 בלי צורך בקבלות.',
 note:'מקום 1 בישראל בתשלום תביעות נסיעות (ציון 100 במדד רשות שוק ההון); ציון השירות הכולל 90. אין מחירון פומבי מלא — לכן אין מחיר מחושב כאן.'},
{id:'harel',n:'הראל',i:'🛡️',rt:89,buy:'https://www.harel-group.co.il/insurance/travel',site:'https://www.harel-group.co.il/insurance/travel',
 hesder:'airdoctor',bur:4.5,med:'עד $5,000,000',
 rates:[1.95,2.30,3.20,4.80,6.55,9.00],us:1.52,world:1.15,sr:0.20,
 e:{pre:4.05,sport:0.50,ski:9.50,cancel:0.70,bag:0.39,phone:1.60,laptop:2.00,car:7.00},
 pay:'הראל משלמת ישירות לרופא של Air Doctor.',
 bagd:'איחור מזוודה: עד $155 לביט או לכרטיס.',
 note:'הרשת הגדולה בישראל. ההרחבה למצב רפואי קודם מהיקרות ($4.05 ליום).'},
{id:'clal',n:'כלל',i:'🟢',rt:87,buy:'https://clal.travel/',site:'https://www.clalbit.co.il/travelingisurance/claltravel/',
 hesder:'quickpay',bur:3.5,med:'שיפוי מלא, בלי סכום מרבי',
 rates:[1.90,2.30,3.10,4.55,6.35,9.00],us:1.50,world:1.15,sr:0.20,
 e:{pre:3.50,sport:0.46,ski:6.40,cancel:0.29,bag:0.36,phone:1.32,laptop:0,car:7.00},
 pay:'משלמים לרופא קודם ומקבלים החזר מיידי לכרטיס באפליקציה (Quick Pay) עד $500.',
 note:'שיפוי מלא בלי סכום מרבי. הרחבה אחת מכסה טלפון, מחשב או מצלמה ($1.32 ליום, עד $2,000).'},
{id:'menora',n:'מנורה מבטחים',i:'🟠',rt:84,buy:'https://www.menoramivt.co.il/travel-insurance/top-travel',site:'https://www.menoramivt.co.il/travel-insurance/top-travel',
 hesder:'airdoctor',bur:4,med:'עד $5,000,000',
 rates:[1.80,1.75,2.90,4.50,6.55,9.50],us:1.70,world:1.15,sr:0.20,
 e:{pre:3.80,sport:0.50,ski:8.50,cancel:0.30,bag:0.36,phone:1.60,laptop:1.00,car:7.00},
 pay:'רופא של Air Doctor בלי עלות. לשאר ההוצאות: משלמים קודם ומקבלים החזר מיידי באפליקציה עד $150.',
 note:'לרוב הזולה בהשוואה. גניבת טלפון מכוסה רק עד $800.'},
{id:'migdal',n:'מגדל',i:'🔷',rt:79,buy:'https://www.migdal.co.il/product/travel-insurance',site:'https://www.migdal.co.il/product/travel-insurance',
 hesder:'fastref',bur:2.5,med:'עד $5,000,000',
 rates:[1.85,2.09,3.00,5.90,7.65,10.00],us:1.35,world:1.15,sr:0.33,
 e:{pre:4.00,sport:0.60,ski:6.75,cancel:1.50,bag:0.40,phone:1.90,laptop:0.80,car:7.00},
 pay:'אין הסדר תשלום ישיר לרופא: משלמים קודם. באפליקציית מגדל מגישים תביעה להוצאות רפואיות ומקבלים החזר מהיר.',
 bagd:'תשלום מיידי באפליקציה בגין איחור כבודה.',
 note:'ציון השירות הנמוך בהשוואה (79). חזקה בכיסוי טלפון: השתתפות עצמית $30 בלבד.'}];
var EXT=[
{id:'sr',n:'איתור, חילוץ וצד שלישי',d:'חיפוש והצלה אם נעלמתם, ונזק שגרמתם לאחר. מומלץ לכולם.'},
{id:'pre',n:'מצב רפואי קודם',d:'מחלה יציבה שהייתה בטיפול בחצי שנה לפני הנסיעה. חובה להצהיר, אחרת התביעה תידחה.'},
{id:'sport',n:'ספורט אתגרי',d:'רפטינג, טיפוס, אומגות, צלילה ועוד. בלי הרחבה פציעה מפעילות כזו לא מכוסה.'},
{id:'ski',n:'סקי וספורט חורף',d:'ההרחבה היקרה ביותר. בחלק מהחברות אפשר לשלם רק על ימי הסקי.'},
{id:'cancel',n:'ביטול וקיצור נסיעה',d:'החזר על טיסות ומלונות אם מבטלים מסיבה רפואית. תקף מרגע הרכישה.'},
{id:'bag',n:'כבודה ומזוודות',d:'פיצוי על גניבה, אובדן או איחור של מזוודה.'},
{id:'phone',n:'טלפון נייד',d:'גניבה או שוד של הסמארטפון (לא אובדן). נדרש דו״ח משטרה.'},
{id:'laptop',n:'מחשב נייד ומצלמה',d:'גניבה של מחשב נייד, טאבלט או מצלמה.'},
{id:'car',n:'רכב שכור: ביטול השתתפות עצמית',d:'חוסך 25-40 יורו ליום בדלפק ההשכרה. מחיר משוער 6-8$ ליום בכל החברות.'}];
var DST=[{id:'eu',n:'אירופה'},{id:'us',n:'ארה״ב וקנדה'},{id:'world',n:'שאר העולם'}];
var AGE=[{id:1,n:'19-40'},{id:2,n:'41-60'},{id:3,n:'61-70'},{id:4,n:'71-75'},{id:5,n:'76+'}];
var S={dst:'eu',days:7,adults:2,kids:0,ages:[1,1],ext:{sr:1},res:null};
function rate(c,who){ /* who: 0=ילד, 1..5=קבוצת גיל מבוגר */
 var b=c.rates[who],m=S.dst=='us'?c.us:(S.dst=='world'?c.world:1);
 /* מכפילי יעד מדויקים פורסמו רק לגיל 19-40; לשאר הגילאים זו הערכה */
 return b*m}
function price(c){
 if(!c.rates)return null; /* אין מחירון פומבי מלא - לא ממציאים מחיר */
 var p=0,i;
 for(i=0;i<S.adults;i++)p+=rate(c,S.ages[i]||1); /* כל מבוגר לפי קבוצת הגיל שלו */
 for(i=0;i<S.kids;i++)p+=rate(c,0);
 var travelers=S.adults+S.kids,ext=0,k;
 for(k in S.ext){if(!S.ext[k]||k=='car')continue;
  if(k=='sr'){if(c.sr)ext+=c.sr;continue}
  if(c.id=='clal'&&(k=='phone'||k=='laptop'))continue; /* בכלל הרחבת מכשירים מאוחדת, מחושבת למטה */
  if(c.e[k])ext+=c.e[k]}
 if(c.id=='clal'&&(S.ext.phone||S.ext.laptop))ext+=c.e.phone;
 var total=(p+ext*travelers)*S.days;
 if(S.ext.car)total+=c.e.car*S.days; /* הרחבת רכב היא לרכב, לא למבוטח */
 return total}
function hesderB(c){
 if(c.hesder=='card')return '<span class="exb1 g">💳 תשלום ישיר לרופא — באישור מראש</span>';
 if(c.hesder=='airdoctor')return '<span class="exb1 g">💚 רופא ברשת בלי תשלום מראש</span>';
 if(c.hesder=='quickpay')return '<span class="exb1" style="background:#fff0dc;color:#8a5a1b">⚡ משלמים קודם, החזר מיידי לאשראי</span>';
 if(c.hesder=='fastref')return '<span class="exb1" style="background:#fff0dc;color:#8a5a1b">⚡ משלמים קודם, החזר מהיר באפליקציה</span>';
 return '<span class="exb1 r">🧾 החזר אחרי הגשת קבלות</span>'}
function burT(b){return b>=4.5?'מעט מאוד בירוקרטיה':(b>=4?'בירוקרטיה נמוכה':(b>=3?'בירוקרטיה בינונית':'יותר בירוקרטיה מהאחרות'))}
function chips(list,cur,fn,idx){var h='';list.forEach(function(x){h+='<button class="exchip'+(cur==x.id?' on':'')+'" data-k="'+fn+'" data-v="'+x.id+'"'+(idx!==undefined?' data-i="'+idx+'"':'')+'>'+x.n+'</button>'});return h}
function step(lbl,key){return '<div style="display:flex;align-items:center;gap:10px;margin:8px 0"><span style="flex:1;font-size:16px;font-weight:600">'+lbl+'</span><button class="exchip" data-st="'+key+'" data-d="-1" style="margin:0">−</button><b style="min-width:28px;text-align:center;font-size:18px" id="ins-n-'+key+'">'+S[key]+'</b><button class="exchip" data-st="'+key+'" data-d="1" style="margin:0">+</button></div>'}
function form(){
 var h='<div class="top"><button class="back" id="insx">חזרה</button><h2 style="flex:1">🛡️ השוואת ביטוחי נסיעות</h2></div>';
 h+='<div class="exlab">לאן נוסעים?</div>'+chips(DST,S.dst,'dst');
 h+='<div class="exlab">כמה ימים?</div><div style="display:flex;align-items:center;gap:10px;margin:8px 0"><button class="exchip" data-st="days" data-d="-1" style="margin:0">−</button><b style="min-width:34px;text-align:center;font-size:18px" id="ins-n-days">'+S.days+'</b><button class="exchip" data-st="days" data-d="1" style="margin:0">+</button></div>';
 h+='<div class="exlab">מי נוסע?</div>'+step('מבוגרים','adults')+step('ילדים עד 18','kids');
 h+='<div style="margin:10px 0 4px;font-size:15px;font-weight:600">גיל כל מבוגר (כל מבוגר משפיע על המחיר בנפרד)</div>';
 for(var i=0;i<S.adults;i++){h+='<div class="exlab" style="margin:6px 0 2px">מבוגר '+(i+1)+'</div>'+chips(AGE,S.ages[i]||1,'age',i)}
 h+='<div class="exlab">אילו כיסויים לכלול?</div>';
 EXT.forEach(function(x){h+='<button class="exchip'+(S.ext[x.id]?' on':'')+'" data-ex="'+x.id+'">'+x.n+'</button>'});
 h+='<p class="exnote">ℹ️ כל כיסוי משנה את המחיר בכל החברות. המחירים מחושבים מהמחירונים הרשמיים שהחברות פרסמו (נבדק 9.12.2026); כשלא פורסם תעריף מלא לגיל או יעד מסוים זה מסומן כהערכה. חברה בלי מחירון פומבי מלא מוצגת בלי מחיר, עם קישור לקבלת הצעה.</p>';
 h+='<button class="fav" id="insgo" style="margin-top:6px">🔍 השוואה</button>';
 h+='<p class="exnote">המידע להמחשה בלבד ואינו ייעוץ ביטוחי. המחיר המחייב הוא מה שמוצג בעמוד הרכישה של חברת הביטוח.</p>';
 return h}
function bind(){
 $('insx').onclick=function(){$('ins').classList.remove('on')};
 [].forEach.call($('ins').querySelectorAll('[data-k]'),function(b){b.onclick=function(){var v=isNaN(+b.dataset.v)?b.dataset.v:+b.dataset.v;
  if(b.dataset.k=='age'){S.ages[+b.dataset.i]=v}else{S[b.dataset.k]=v}render()}});
 [].forEach.call($('ins').querySelectorAll('[data-st]'),function(b){b.onclick=function(){var k=b.dataset.st;S[k]=Math.max(k=='days'?1:(k=='adults'?1:0),Math.min(k=='days'?90:9,S[k]+ +b.dataset.d));
  if(k=='adults'){while(S.ages.length<S.adults)S.ages.push(1);S.ages.length=S.adults}render()}});
 [].forEach.call($('ins').querySelectorAll('[data-ex]'),function(b){b.onclick=function(){var k=b.dataset.ex;S.ext[k]=!S.ext[k];render()}});
 $('insgo').onclick=results}
function summary(c){
 var t='סיכום מהשוואת עוזר טיולים:\n';
 t+='יעד: '+DST.filter(function(x){return x.id==S.dst})[0].n+', '+S.days+' ימים\n';
 var ag=S.ages.slice(0,S.adults).map(function(a,j){return 'מבוגר '+(j+1)+': גיל '+AGE.filter(function(x){return x.id==a})[0].n});
 t+='נוסעים: '+S.adults+' מבוגרים ('+ag.join(', ')+')'+(S.kids?' + '+S.kids+' ילדים':'')+'\n';
 var xs=EXT.filter(function(x){return S.ext[x.id]}).map(function(x){return x.n});
 t+='כיסויים: '+(xs.length?xs.join(', '):'בסיס בלבד');
 return t}
function results(){
 S.res=CO.map(function(c){return {c:c,p:price(c)}});
 S.res.sort(function(a,b){return b.c.rt-a.c.rt});
 var priced=S.res.filter(function(r){return r.p!=null});
 var min=priced.length?Math.min.apply(null,priced.map(function(r){return r.p})):null;
 var h='<div class="top"><button class="back" id="insb2">חזרה לשאלון</button><h2 style="flex:1">תוצאות ההשוואה</h2></div>';
 h+='<p class="exnote">ממוין לפי דירוג השירות הרשמי של רשות שוק ההון 2025 (הגבוה ראשון). המחיר לכל הנוסעים ולכל הנסיעה, ≈ מסמן הערכה. ההמרה לשקלים לפי שער '+ILS+' ₪ לדולר ('+ILSD+') והסכום בשקלים הוא הערכה בלבד. תיאור רמת הבירוקרטיה הוא הערכה עריכתית שלנו, לא נתון רשמי.</p>';
 S.res.forEach(function(r){
  var c=r.c;
  h+='<div class="excard"><div class="exh"><span><b style="font-size:17px">'+c.i+' '+c.n+'</b></span><span class="exb1 g">⭐ '+c.rt+'</span></div>';
  if(r.p!=null){
   var ils=Math.round(r.p*ILS);
   h+='<div style="margin:6px 0 2px"><b style="font-size:24px">≈ '+ils+' ₪</b> <span style="color:var(--ink2);font-size:13px">הערכה (~$'+r.p.toFixed(0)+') לכל הנוסעים</span></div>';
   if(r.p==min)h+='<span class="exb1" style="background:#dff2dd;color:#1f5d44">🏷️ הזול בהשוואה</span> ';
  }else{
   h+='<div style="margin:6px 0 2px"><b style="font-size:17px">אין מחירון פומבי מלא</b><br><span style="color:var(--ink2);font-size:13px">לא מחשבים מחיר שלא ניתן לאמת. קבלו הצעה מחייבת ישירות מהחברה:</span></div>';
   h+='<a href="'+c.buy+'" target="_blank" rel="noopener" style="display:inline-block;margin:2px 0 6px;font-weight:700">💬 לקבלת הצעת מחיר באתר '+c.n+' ←</a> ';
  }
  h+=hesderB(c);
  h+='<div class="exs" style="margin-top:6px">'+burT(c.bur)+' (הערכה עריכתית) · כיסוי רפואי: '+c.med+'</div>';
  h+='<div class="exs">'+c.pay+'</div>';
  if(c.bagd)h+='<div class="exs">🧳 '+c.bagd+'</div>';
  h+='<div class="exs" style="color:#8a6d1b">📌 '+c.note+'</div>';
  h+='<div class="exl"><a href="'+c.buy+'" target="_blank" rel="noopener">לרכישה באתר '+c.n+' ←</a><a href="#" data-cp="'+c.id+'">📋 העתקת הפרטים</a></div>';
  h+='</div>'});
 h+='<p class="exnote">החברות לא מאפשרות להעביר את הפרטים אוטומטית מההשוואה לטופס הרכישה. לחצו על ״העתקת הפרטים״ והדביקו בטופס של החברה במקום למלא מחדש. המחירים מבוססים על מחירונים רשמיים שפורסמו (נבדק 9.12.2026) ומומרים לשקלים בשער '+ILS+' ₪ לדולר ('+ILSD+'); הסכום בשקלים הוא הערכה בלבד והמחיר המחייב נקבע בעמוד הרכישה.</p>';
 $('ins').innerHTML=h;
 $('insb2').onclick=function(){render()};
 [].forEach.call($('ins').querySelectorAll('[data-cp]'),function(a){a.onclick=function(e){e.preventDefault();var c=CO.filter(function(x){return x.id==a.dataset.cp})[0];var t=summary(c);if(navigator.clipboard)navigator.clipboard.writeText(t);a.textContent='✓ הועתק'}})}
function render(){$('ins').innerHTML=form();bind()}
return {open:function(){render();$('ins').classList.add('on')}};
})();
