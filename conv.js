var CV=(function(){
var L=[['he','עברית','he-IL'],['en','English','en-US'],['ar','العربية','ar-SA'],['ru','Русский','ru-RU'],['es','Español','es-ES'],['fr','Français','fr-FR'],['de','Deutsch','de-DE'],['it','Italiano','it-IT'],['pt','Português','pt-PT'],['pt-BR','Português (Brasil)','pt-BR'],['nl','Nederlands','nl-NL'],['el','Ελληνικά','el-GR'],['tr','Türkçe','tr-TR'],['pl','Polski','pl-PL'],['cs','Čeština','cs-CZ'],['sk','Slovenčina','sk-SK'],['hu','Magyar','hu-HU'],['ro','Română','ro-RO'],['bg','Български','bg-BG'],['sr','Српски','sr-RS'],['hr','Hrvatski','hr-HR'],['uk','Українська','uk-UA'],['sv','Svenska','sv-SE'],['no','Norsk','nb-NO'],['da','Dansk','da-DK'],['fi','Suomi','fi-FI'],['is','Íslenska','is-IS'],['et','Eesti','et-EE'],['lv','Latviešu','lv-LV'],['lt','Lietuvių','lt-LT'],['sl','Slovenščina','sl-SI'],['ka','ქართული','ka-GE'],['hy','Հայերեն','hy-AM'],['fa','فارسی','fa-IR'],['hi','हिन्दी','hi-IN'],['bn','বাংলা','bn-BD'],['ur','اردو','ur-PK'],['ta','தமிழ்','ta-IN'],['te','తెలుగు','te-IN'],['th','ไทย','th-TH'],['vi','Tiếng Việt','vi-VN'],['id','Bahasa Indonesia','id-ID'],['ms','Bahasa Melayu','ms-MY'],['fil','Filipino','fil-PH'],['zh-CN','中文 (简体)','zh-CN'],['zh-TW','中文 (繁體)','zh-TW'],['ja','日本語','ja-JP'],['ko','한국어','ko-KR'],['sw','Kiswahili','sw-KE'],['am','አማርኛ','am-ET'],['af','Afrikaans','af-ZA']];
var S={a:'he',b:'en',log:[],rec:null,busy:0,mode:'cont',active:false};
try{var sv=JSON.parse(localStorage.getItem('tr1conv')||'{}');if(sv.a)S.a=sv.a;if(sv.b)S.b=sv.b;if(sv.m&&sv.m!='auto')S.mode=sv.m}catch(e){}
function $(i){return document.getElementById(i)}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
function nm(c){for(var i=0;i<L.length;i++)if(L[i][0]==c)return L[i][1];return c}
function bcp(c){for(var i=0;i<L.length;i++)if(L[i][0]==c)return L[i][2];return c}
function mmc(c){return c=='fil'?'tl':c=='no'?'nb':c}
function opts(sel){return L.map(function(x){return '<option value="'+x[0]+'"'+(x[0]==sel?' selected':'')+'>'+esc(x[1])+'</option>'}).join('')}
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function build(){var c=$('cv');c.innerHTML='<div class="top"><button class="back" id="cvx">חזרה</button><h2 style="flex:1">🎙️ שיחה ותרגום</h2></div><div class="cvb">'+
'<div class="cvr"><div class="cvc"><div class="exlab" style="margin:0 2px 4px">אני מדבר</div><select id="cva" class="cvs">'+opts(S.a)+'</select></div><button id="cvsw" class="cvsw" aria-label="החלף">⇄</button><div class="cvc"><div class="exlab" style="margin:0 2px 4px">הצד השני מדבר</div><select id="cvb" class="cvs">'+opts(S.b)+'</select></div></div>'+
'<div class="cvr"><button id="cvma" class="cvmic">🎤<span id="cvla"></span></button><button id="cvmauto" class="cvmic" style="flex:1 1 100%;background:#5b6fd6;margin-top:0">🧠 שיחה חכמה: זיהוי שפה אוטומטי</button><button id="cvmb" class="cvmic o">🎤<span id="cvlb"></span></button></div>'+
'<div class="cvr" style="margin:4px 0;align-items:center"><button class="exchip cvmd" data-m="auto" style="display:none">auto</button><button class="exchip cvmd" data-m="manual">לחיצה לכל משפט</button><button class="exchip cvmd" data-m="cont">רציף</button><button class="exchip cvmd" data-m="pp">תור-תור</button><button id="cvstop" class="exchip" style="display:none;margin-right:auto;background:#fbd9d9">⏹ עצור</button></div>'+
'<div id="cvst" class="exnote" style="margin:2px 2px 4px"></div>'+
'<div class="exnote" style="margin:0 2px 4px;font-size:12px">שיחה חכמה: האודיו נשלח לעיבוד בענן (Puter ו-OpenAI). המיקרופון נכבה כשעוזבים את המסך או את האפליקציה.</div>'+
'<div id="cveq" aria-label="מד עוצמת שמע"></div>'+
'<div id="cvlog"></div><button class="exchip" id="cvclr" style="margin-top:8px">נקה שיחה</button>'+
'<p class="exnote" style="margin-top:14px">איך זה עובד: לוחצים על המיקרופון של מי שמדבר. במצב רציף המיקרופון ממשיך להאזין לאותו צד אחרי כל תרגום, ובמצב תור-תור הוא עובר לצד השני אחרי כל תרגום (לחיצה על מיקרופון אחר מחליפה צד מיד, ו-עצור מכבה). כפתור "שיחה חכמה": המיקרופון פתוח ומקשיב לבד. כשמישהו מדבר, האודיו מוקלט, מתומלל ומזוהה השפה (עברית או כל שפה אחרת), מתורגם לצד השני ומושמע בקול טבעי, בלי ללחוץ. זה עובד דרך שירות Puter (הגדרות, חשבון חינמי) ולוקח כמה שניות לכל משפט. אם ההתחברות לא הושלמה, המיקרופונים לכל צד עדיין עובדים. הקלדה מזהה שפה אוטומטית. התרגום והזיהוי עוברים דרך שירותים חינמיים (MyMemory, ועל ידי הדפדפן או Apple/Google לדיבור), והטקסט נשלח אליהם. התרגום מכונה ולא תמיד מדויק.</p></div>';
$('cvx').onclick=function(){stop();c.classList.remove('on')};
$('cva').onchange=function(){S.a=this.value;sv2();lab()};$('cvb').onchange=function(){S.b=this.value;sv2();lab()};
$('cvsw').onclick=function(){var t=S.a;S.a=S.b;S.b=t;$('cva').value=S.a;$('cvb').value=S.b;sv2();lab()};
$('cvmauto').onclick=function(){smartStart()};$('cvma').onclick=function(){if(Date.now()-lpT<700)return;if(S.mode=='auto'){S.mode='cont';sv2();mdraw()}listen('a')};$('cvmb').onclick=function(){if(Date.now()-lpT<700)return;if(S.mode=='auto'){S.mode='cont';sv2();mdraw()}listen('b')};
eqInit();lpInit();[].forEach.call(document.querySelectorAll('.cvmd'),function(b){b.onclick=function(){S.mode=b.dataset.m;sv2();mdraw()}});$('cvstop').onclick=function(){stop();st('')};
$('cvclr').onclick=function(){S.log=[];draw()};
lab();mdraw();draw();
if(!SR)st('הדפדפן הזה לא תומך בזיהוי דיבור. אפשר להקליד, והתרגום יושמע. ב-iPhone נסו Safari רגיל (לא אפליקציה שמורה במסך הבית) ובדקו שהכתבה (Dictation) מופעלת בהגדרות.')}


var lpT=0;
function lpInit(){['a','b'].forEach(function(sd){var b=$(sd=='a'?'cvma':'cvmb'),tm=null,x0=0,y0=0;b.style.webkitTouchCallout='none';b.style.webkitUserSelect='none';b.style.userSelect='none';b.style.touchAction='manipulation';
 function cl(){if(tm){clearTimeout(tm);tm=null}}
 b.addEventListener('pointerdown',function(e){x0=e.clientX;y0=e.clientY;cl();tm=setTimeout(function(){tm=null;lpT=Date.now();if(navigator.vibrate)try{navigator.vibrate(15)}catch(_){}pick(sd)},500)});
 b.addEventListener('pointermove',function(e){if(tm&&(Math.abs(e.clientX-x0)>10||Math.abs(e.clientY-y0)>10))cl()});
 ['pointerup','pointercancel','pointerleave'].forEach(function(n){b.addEventListener(n,cl)});
 b.addEventListener('contextmenu',function(e){e.preventDefault()});b.addEventListener('selectstart',function(e){e.preventDefault()});
 b.addEventListener('touchstart',function(){},{passive:true})})}
function pick(side){var p=$('cvpk');if(!p){p=document.createElement('div');p.className='view';p.id='cvpk';document.body.appendChild(p)}
 p.innerHTML='<div class="top"><button class="back" id="cvpkx">חזרה</button><h2 style="flex:1" id="cvpkt"></h2></div><input class="s" id="cvpkq" placeholder="חיפוש שפה (בעברית או בשפה עצמה)"><div id="cvpkl"></div>';
 $('cvpkt').textContent=side=='a'?'שפת הצד שלי':'שפת הצד השני';
 function fill(q){q=(q||'').trim().toLowerCase();var h='';L.forEach(function(l){var he=(typeof LN!='undefined'&&LN[l[0]])||'';if(q&&(l[1].toLowerCase().indexOf(q)<0&&he.indexOf(q)<0&&l[0].toLowerCase().indexOf(q)<0))return;h+='<button class="excand" data-c="'+l[0]+'"'+(S[side]==l[0]?' style="border-color:var(--teal);background:#eef8f2"':'')+'>'+(he?esc(he)+' <span style="color:var(--ink2);font-size:13px">('+esc(l[1])+')</span>':esc(l[1]))+'</button>'});$('cvpkl').innerHTML=h||'<p class="exnote">לא נמצאה שפה.</p>';[].forEach.call($('cvpkl').querySelectorAll('button'),function(bt){bt.onclick=function(){if(Date.now()-lpT<800)return;S[side]=bt.dataset.c;$('cva').value=S.a;$('cvb').value=S.b;sv2();lab();p.classList.remove('on')}})}
 fill('');$('cvpkq').oninput=function(){fill(this.value)};$('cvpkx').onclick=function(){p.classList.remove('on')};p.style.pointerEvents='none';setTimeout(function(){p.style.pointerEvents=''},800);p.classList.add('on');p.scrollTop=0}
function eqInit(){if(!document.getElementById('cveqcss')){var s=document.createElement('style');s.id='cveqcss';s.textContent='#cveq{display:flex;align-items:center;justify-content:center;gap:4px;height:54px;margin:8px 0 4px;background:#eef2f0;border-radius:14px;padding:0 10px;direction:ltr}#cveq i{display:block;flex:1;max-width:9px;height:6px;border-radius:5px;background:#b9c9c1;transition:height .09s linear,background .15s}#cveq.hot i{background:#3f8f6f}';document.head.appendChild(s)}
 var e=$('cveq');if(!e||e.firstChild)return;var h='';for(var i=0;i<27;i++)h+='<i></i>';e.innerHTML=h;eqLoop()}
var eqT=0,eqS=0;
function eqLoop(){var e=$('cveq');if(!e||!$('cv').classList.contains('on')){eqT=0;return}
 var bars=e.children,n=bars.length,lv=0,hot=false;
 if(S.smst&&S.active){var r=S.smst.pause?0:(S.smst.level||0);lv=Math.min(1,r*14);hot=lv>0.18&&!S.smst.pause}
 else if(S.rec&&S.active!==false&&S.rec){lv=0.35;hot=true;lv*=0.6+0.4*Math.abs(Math.sin(Date.now()/160))}
 eqS=eqS*0.5+lv*0.5;e.classList.toggle('hot',hot);
 for(var i=0;i<n;i++){var p=1-Math.abs(i-(n-1)/2)/((n-1)/2)*0.65,j=0.6+0.4*Math.abs(Math.sin(Date.now()/130+i*1.7));bars[i].style.height=Math.max(6,Math.round(6+eqS*p*j*46))+'px'}
 eqT=requestAnimationFrame(eqLoop)}
function sv2(){try{localStorage.setItem('tr1conv',JSON.stringify({a:S.a,b:S.b,m:S.mode}))}catch(e){}}
function mdraw(){[].forEach.call(document.querySelectorAll('.cvmd'),function(b){b.classList.toggle('on',b.dataset.m==S.mode)})}
function lab(){$('cvla').textContent=' '+nm(S.a);$('cvlb').textContent=' '+nm(S.b)}
function st(t){$('cvst').textContent=t}
function hide(){if(S.mode=='smart'&&S.active){stop();st('המיקרופון נכבה. לחצו שוב על שיחה חכמה כדי להמשיך.')}}
document.addEventListener('visibilitychange',function(){if(document.hidden)hide()});window.addEventListener('pagehide',hide);
function stop(){S.active=false;if(S.sm){try{S.sm.stop()}catch(e){}S.sm=null}S.smst=null;if(typeof PT!='undefined')PT.stopSpeak();var sb=$('cvstop');if(sb)sb.style.display='none';try{if(S.rec)S.rec.abort()}catch(e){}S.rec=null;if(window.speechSynthesis)speechSynthesis.cancel();[].forEach.call(document.querySelectorAll('.cvmic'),function(b){b.classList.remove('rec')})}
function listen(side,auto){if(!SR){st('אין תמיכה בזיהוי דיבור בדפדפן הזה. אפשר להקליד.');return}
 if(!auto){if(S.rec){var was=S.recSide;var act=S.active;stop();if(was==side&&act){st('');return}}if(S.mode!='manual'){S.active=true}}else if(!S.active)return;
 if(S.rec){try{S.rec.abort()}catch(e){}}
 $('cvstop').style.display=S.active?'inline-block':'none';
 var r=new SR();S.rec=r;S.recSide=side;r.lang=bcp(S[side]);r.interimResults=true;r.continuous=false;r.maxAlternatives=1;var fin='';
 var btn=$(side=='a'?'cvma':'cvmb');btn.classList.add('rec');st('מקשיב ב'+nm(S[side])+'... דברו עכשיו');
 r.onresult=function(e){var t='';for(var i=0;i<e.results.length;i++){t+=e.results[i][0].transcript}fin=t;$('cvst').textContent='שומע: '+t};
 r.onerror=function(e){S.err=e.error;if(e.error=='not-allowed'||e.error=='service-not-allowed'||e.error=='language-not-supported')S.active=false;if(e.error=='no-speech'&&S.active){return}var m=e.error=='not-allowed'||e.error=='service-not-allowed'?'אין הרשאה למיקרופון או לזיהוי דיבור. אשרו בהגדרות Safari ובהגדרות הכתבה של ה-iPhone.':e.error=='no-speech'?'לא שמעתי כלום, נסו שוב.':e.error=='language-not-supported'?'השפה הזאת לא נתמכת בזיהוי דיבור במכשיר הזה. אפשר להקליד.':'שגיאת זיהוי דיבור ('+e.error+').';st(m)};
 r.onend=function(){btn.classList.remove('rec');if(S.rec===r)S.rec=null;if(fin){st('מתרגם...');tr(fin,side)}else if(S.active&&S.mode!='manual'&&S.err!='not-allowed'){S.err=null;setTimeout(function(){listen(side,true)},250)}else{$('cvstop').style.display='none';if($('cvst').textContent.indexOf('מקשיב')==0||$('cvst').textContent.indexOf('שומע')==0)st('לא נקלט דיבור, נסו שוב.')}};
 try{r.start()}catch(e){st('לא הצלחתי להפעיל את המיקרופון.')}}

function scr(t){if(/[\u0590-\u05FF]/.test(t))return 'he';if(/[\u0600-\u06FF]/.test(t))return 'ar';if(/[\u0400-\u04FF]/.test(t))return 'cyr';if(/[\u0E00-\u0E7F]/.test(t))return 'th';if(/[\u3040-\u30FF\u4E00-\u9FFF]/.test(t))return 'cjk';if(/[\uAC00-\uD7AF]/.test(t))return 'ko';if(/[\u0370-\u03FF]/.test(t))return 'el';if(/[A-Za-z\u00C0-\u024F]/.test(t))return 'lat';return ''}
function lscr(l){var b=l.split('-')[0];return b=='he'?'he':(b=='ar'||b=='fa'||b=='ur')?'ar':(b=='ru'||b=='uk'||b=='bg'||b=='sr')?'cyr':b=='th'?'th':(b=='ja'||b=='zh')?'cjk':b=='ko'?'ko':b=='el'?'el':'lat'}

function smartStart(){PT.unlock();stop();
 PT.enable().then(function(){S.mode='smart';S.active=true;$('cvstop').style.display='inline-block';var stt={pause:false};S.smst=stt;st('פותח מיקרופון...');
  return PT.mic(stt,function(blob){smartTurn(blob,stt)}).then(function(m){if(!S.active){m.stop();return}S.sm=m;stt.onstart=function(){st('שומע...')};st('🔴 מקשיב: דברו בכל שפה (עברית או אחרת), בלי ללחוץ')})}).catch(function(e){S.active=false;$('cvstop').style.display='none';var m=e&&e.message;if(m=='loading')st('השירות החכם נטען, לחצו שוב בעוד שנייה.');else if(m=='declined')st('בוטל.');else if(e&&e.name=='NotAllowedError')st('אין הרשאה למיקרופון. אשרו בהגדרות Safari.');else st('לא הצלחתי להפעיל את המצב החכם ('+(m||e&&e.name||'שגיאה')+'). אפשר להשתמש במיקרופונים לכל צד.')})}
function smartTurn(blob,stt){stt.pause=true;st('מתמלל...');
 PT.stt(blob).then(function(text){if(!S.active)return;if(!text||text.replace(/[\s.,!?\-]/g,'').length<2){stt.pause=false;st('מקשיב...');return}
  st('מתרגם...');var partner=S.b&&S.b!='he'?S.b:'en';
  return PT.interp(text,partner).then(function(j){if(!S.active)return;var lg=String(j.lang||'').toLowerCase(),isHe=lg=='he'||lg=='iw'||(!lg&&/[\u0590-\u05FF]/.test(text));
   var from,to,side;if(isHe){from='he';to=partner;side='a'}else{from=normLang(lg)||partner;to='he';side='b';if(from!='he'){S.b=from;if($('cvb')){if(![].some.call($('cvb').options,function(o){return o.value==from})){var o=document.createElement('option');o.value=from;o.textContent=from;$('cvb').appendChild(o)}$('cvb').value=from}sv2();lab()}}
   S.log.push({side:side,src:text,dst:j.translation,from:from,to:to});draw();st('משמיע...');
   say(j.translation,to,function(){if(S.active&&S.sm&&S.sm.alive&&!S.sm.alive()){try{S.sm.stop()}catch(e){}S.sm=null;PT.mic(stt,function(b){smartTurn(b,stt)}).then(function(m){if(S.active)S.sm=m;else m.stop();stt.pause=false;st('🔴 מקשיב: דברו בכל שפה')}).catch(function(){S.active=false;st('המיקרופון נסגר אחרי ההשמעה. לחצו שוב על שיחה חכמה.')});return}stt.pause=false;if(S.active)st('🔴 מקשיב: דברו בכל שפה')})})}).catch(function(e){stt.pause=false;if(S.active)st('לא הצלחתי לעבד את המשפט ('+((e&&e.message)||'שגיאה')+'). נסו שוב.')})}
function normLang(l){if(!l)return '';if(l=='zh')return 'zh-CN';if(l=='nb'||l=='nn')return 'no';if(l=='tl')return 'fil';for(var i=0;i<L.length;i++)if(L[i][0].toLowerCase()==l)return L[i][0];return l}
function listenA(side,first){if(!SR){st('אין תמיכה בזיהוי דיבור בדפדפן הזה. אפשר להקליד.');return}
 if(first){stop();S.mode='auto';S.active=true;S.tries=0;sv2();mdraw()}else if(!S.active||S.mode!='auto')return;
 if(S.rec){try{S.rec.abort()}catch(e){}}
 $('cvstop').style.display='inline-block';
 var r=new SR();S.rec=r;S.recSide=side;r.lang=bcp(S[side]);r.interimResults=true;r.continuous=false;r.maxAlternatives=1;var fin='',conf=0;
 st('מקשיב (זיהוי אוטומטי, כרגע ניסיון ב'+nm(S[side])+')... דברו עכשיו');
 r.onresult=function(e){var t='';for(var i=0;i<e.results.length;i++){t+=e.results[i][0].transcript;conf=e.results[i][0].confidence||conf}fin=t;st('שומע: '+t)};
 r.onerror=function(e){S.err=e.error;if(e.error=='not-allowed'||e.error=='service-not-allowed'||e.error=='language-not-supported'){S.active=false;st(e.error=='language-not-supported'?'אחת השפות לא נתמכת בזיהוי דיבור במכשיר. אפשר להקליד.':'אין הרשאה למיקרופון או לזיהוי דיבור. אשרו בהגדרות Safari ובהגדרות הכתבה.')}};
 r.onend=function(){if(S.rec===r)S.rec=null;if(!S.active||S.mode!='auto'){$('cvstop').style.display='none';return}
  var other=side=='a'?'b':'a';
  if(!fin){setTimeout(function(){listenA(other)},200);return}
  var sc=scr(fin),own=lscr(S[side])==sc,oth=lscr(S[other])==sc;
  if(!own&&oth){st('הטקסט נראה כמו '+nm(S[other])+', מתרגם משם...');tr(fin,other);return}
  if(!own&&!oth){tr(fin,side);return}
  if(lscr(S[side])==lscr(S[other])&&lscr(S[side])!='lat'){tr(fin,side);return}
  if(lscr(S[side])==lscr(S[other])||(conf&&conf<0.5)){
   mm(fin,'Autodetect',mmc(S[side])).then(function(x){var d=(x.det||'').toLowerCase().split('-')[0],ob=S[other].toLowerCase().split('-')[0],sb=S[side].toLowerCase().split('-')[0];
    if(d==ob){tr(fin,other)}else if(d==sb||!d){if(conf&&conf<0.5&&S.tries<1){S.tries++;st('לא בטוח שהבנתי ('+nm(S[side])+'), חזרו על המשפט');setTimeout(function(){listenA(other)},300)}else{S.tries=0;tr(fin,side)}}else{tr(fin,side)}}).catch(function(){tr(fin,side)});return}
  tr(fin,side)};
 try{r.start()}catch(e){st('לא הצלחתי להפעיל את המיקרופון.')}}
function mm(q,from,to){return fetch('https://api.mymemory.translated.net/get?q='+encodeURIComponent(q)+'&langpair='+encodeURIComponent(from+'|'+to)).then(function(r){return r.json()}).then(function(d){if(d.responseStatus&&d.responseStatus!=200)throw new Error(d.responseDetails||'err');var t=d.responseData&&d.responseData.translatedText;if(!t)throw new Error('empty');var tx=document.createElement('textarea');tx.innerHTML=t;return{t:tx.value,det:d.responseData.detectedLanguage||d.detectedLanguage}})}
function tr(text,side,typed){var from=S[side],to=S[side=='a'?'b':'a'];if(from==to){add(side,text,text,from,to,typed);return}
 mm(text,mmc(from),mmc(to)).then(function(x){add(side,text,x.t,from,to,typed)}).catch(function(){st('התרגום לא זמין כרגע (ייתכן שהמכסה היומית החינמית נגמרה או אין אינטרנט). נסו שוב בעוד דקה.')})}
function auto(text){st('מזהה שפה ומתרגם...');var heb=/[\u0590-\u05FF]/.test(text);
 if(S.a=='he'&&heb){tr(text,'a',1);return}
 mm(text,'Autodetect',mmc(S.a)).then(function(x){var d=(x.det||'').toLowerCase();var match=null;L.forEach(function(l){if(l[0].toLowerCase()==d||l[0].toLowerCase().split('-')[0]==d)match=match||l[0]});
  if(!match||match==S.a){tr(text,'a',1);return}
  S.b=match;$('cvb').value=match;sv2();lab();add('b',text,x.t,match,S.a,1);st('זוהתה שפה: '+nm(match))}).catch(function(){tr(text,'a',1)})}
function add(side,src,dst,from,to,typed){S.log.push({side:side,src:src,dst:dst,from:from,to:to});draw();st('');say(dst,to,function(){if(typed||!S.active||S.mode=='manual')return;if(S.mode=='auto'){S.autoSide=side;listenA(side=='a'?'b':'a');return}listen(S.mode=='pp'?(side=='a'?'b':'a'):side,true)})}
function say(t,l,cb){if(typeof PT!='undefined'&&PT.ready()){PT.speak(t,l,cb,function(){say0(t,l,cb)});return}say0(t,l,cb)}
function say0(t,l,cb){var done=false;function fin(){if(done)return;done=true;if(cb)setTimeout(cb,150)}if(!window.speechSynthesis){fin();return}setTimeout(fin,Math.max(4000,t.length*110));try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.volume=1;u.lang=bcp(l);var pv=PT.pick(u.lang);if(pv)u.voice=pv;u.onend=fin;u.onerror=fin;speechSynthesis.speak(u)}catch(e){fin()}}
function draw(){var h='';if(!S.log.length)h='<p class="exnote" style="text-align:center;margin-top:16px">השיחה תופיע כאן.</p>';
 for(var i=S.log.length-1;i>=0;i--){var m=S.log[i];h+='<div class="cvm '+(m.side=='a'?'ma':'mb')+'"><div class="cvx2"><div class="cvt" dir="auto">'+esc(m.dst)+'</div><div class="cvo">'+esc(nm(m.from))+': '+esc(m.src)+'</div></div><button class="cvp" data-i="'+i+'" aria-label="השמע">🔊</button></div>'}
 $('cvlog').innerHTML=h;[].forEach.call(document.querySelectorAll('.cvp'),function(b){b.onclick=function(){var m=S.log[+b.dataset.i];say(m.dst,m.to)}})}
function sync(){S.dd=typeof DEST!='undefined'?DEST:'';if(typeof destRow=='function'&&destRow()&&foreign()){S.a='he';S.b=destLang();if($('cva')){$('cva').value=S.a;$('cvb').value=S.b;lab()}}}
return{sync:sync,open:function(){setTimeout(function(){eqInit();if(!eqT)eqLoop()},50);if(typeof PT!='undefined')PT.load().catch(function(){});if(S.dd!==DEST){sync();S.dd=DEST}if(!$('cvx'))build();$('cv').classList.add('on');setTimeout(function(){eqInit();if(!eqT)eqLoop()},60)}}})();
