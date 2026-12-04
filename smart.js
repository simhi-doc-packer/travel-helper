var PT=(function(){
var loaded=null,ao=null,cache={},SIL='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';

var VC=null,VG=null,VK=null,micOn=false;
function vol(){var v=parseFloat(localStorage.getItem('tr1vol')||'2');return v>0?v:2}
function sess(t){try{if(navigator.audioSession)navigator.audioSession.type=t}catch(e){}}
function vctx(){try{if(!VC){var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;VC=new AC();VG=VC.createGain();VK=VC.createDynamicsCompressor();VK.threshold.value=-20;VK.knee.value=12;VK.ratio.value=14;VK.attack.value=0.003;VK.release.value=0.2;VG.connect(VK);VK.connect(VC.destination)}VG.gain.value=vol();if(VC.state!='running')VC.resume();return VC}catch(e){return null}}
function boost(el){try{el.volume=1;var c=vctx();if(!c||c.state!='running')return;if(!el._mes){el._mes=c.createMediaElementSource(el);el._mes.connect(VG)}VG.gain.value=vol()}catch(e){}}
function playing(el){sess('playback');boost(el);var f=function(){sess(micOn?'play-and-record':'auto')};el.addEventListener('ended',f,{once:true});el.addEventListener('error',f,{once:true})}
function setVol(v){localStorage.setItem('tr1vol',String(v));if(VG)VG.gain.value=v}
function beep(){var c=vctx();if(!c||c.state!='running')return false;sess('playback');var o=c.createOscillator(),g=c.createGain();o.frequency.value=660;g.gain.value=0.5;o.connect(g);g.connect(VG);o.start();o.stop(c.currentTime+0.5);setTimeout(function(){sess(micOn?'play-and-record':'auto')},700);return true}
['pointerdown','touchend','click'].forEach(function(n){document.addEventListener(n,function(){vctx()},{passive:true})});
function on(){return localStorage.getItem('tr1smart')=='1'}
function load(){if(loaded)return loaded;loaded=new Promise(function(res,rej){if(window.puter){res();return}var s=document.createElement('script');s.src='https://js.puter.com/v2/';s.onload=function(){res()};s.onerror=function(){loaded=null;rej(new Error('load'))};document.head.appendChild(s)});return loaded}
function unlock(){try{if(!ao){ao=new Audio();ao.setAttribute('playsinline','')}ao.src=SIL;var p=ao.play();if(p&&p.catch)p.catch(function(){})}catch(e){}}
function signed(){try{return !!(window.puter&&puter.auth&&puter.auth.isSignedIn())}catch(e){return false}}
function ready(){return on()&&!!window.puter&&signed()}
function enable(){unlock();
 if(ready())return Promise.resolve();
 if(!window.puter){load().catch(function(){});return Promise.reject(new Error('loading'))}
 if(!on()&&!localStorage.getItem('tr1smartok')){if(!confirm('המצב החכם שולח את האודיו והטקסט לשירות Puter (ומשם ל-OpenAI) כדי לתמלל, לתרגם ולהשמיע בקול טבעי. צריך חשבון Puter חינמי (התחברות חד פעמית). השימוש נספר במכסה החינמית שלך ב-Puter. להמשיך?'))return Promise.reject(new Error('declined'));localStorage.setItem('tr1smartok','1')}
 var p=signed()?Promise.resolve():puter.auth.signIn();
 return p.then(function(){if(!signed())throw new Error('nosign');localStorage.setItem('tr1smart','1')})}
function disable(){localStorage.removeItem('tr1smart')}
function ctext(r){if(typeof r=='string')return r;var m=r&&r.message,c=m&&m.content;if(Array.isArray(c))c=c.map(function(x){return x.text||''}).join('');return c||(r&&r.text)||''}
function pj(t){var a=t.indexOf('{'),b=t.lastIndexOf('}');if(a<0||b<a)throw new Error('json');return JSON.parse(t.slice(a,b+1))}
function tr(text,from,to){var k='T|'+from+'|'+to+'|'+text;if(cache[k])return Promise.resolve(cache[k]);
 return puter.ai.chat('You are a professional live interpreter for a traveler. Translate the text from language '+from+' into language '+to+'. Use natural, fluent, spoken style that a native speaker would say. Keep the meaning exactly, do not add or explain. Reply with the translation only.\n\nText: '+text,{model:'gpt-5.4-nano'}).then(function(r){var t=ctext(r).trim().replace(/^"|"$/g,'');if(!t)throw new Error('empty');cache[k]=t;return t})}
function interp(text,partner){
 return puter.ai.chat('You are a live interpreter between a Hebrew speaker and another person. The other person most likely speaks the language with ISO code "'+partner+'" but may speak any language. Detect the language of the text below (ISO 639-1 code). If it is Hebrew, translate it into "'+partner+'". If it is any other language, translate it into Hebrew. Use natural, fluent spoken style, keep the meaning, add nothing. Reply with ONLY compact JSON: {"lang":"xx","translation":"..."}\n\nText: '+text,{model:'gpt-5.4-nano'}).then(function(r){var j=pj(ctext(r));if(!j.translation)throw new Error('empty');return j})}
function stt(blob){return puter.ai.speech2txt(blob,{provider:'openai'}).then(function(r){return (typeof r=='string'?r:(r&&r.text)||'').trim()})}
function speak(text,lang,cb,fb){var done=false;function fin(){if(done)return;done=true;if(cb)cb()}
 function fail(){if(done)return;done=true;if(fb)fb();else if(cb)cb()}
 var k='S|'+lang+'|'+text;var get=cache[k]?Promise.resolve(cache[k]):puter.ai.txt2speech(text,{provider:'openai',model:'gpt-4o-mini-tts',voice:'nova',instructions:'Speak naturally and warmly like a native speaker of the language with ISO code '+lang+', in a smooth conversational flow, at a calm pace.'}).then(function(a){cache[k]=a.src;return a.src});
 get.then(function(src){if(!ao){ao=new Audio();ao.setAttribute('playsinline','')}ao.onended=fin;ao.onerror=fail;ao.src=src;playing(ao);var p=ao.play();if(p&&p.catch)p.catch(fail)}).catch(fail)}
function stopSpeak(){try{if(ao){ao.pause();ao.onended=null}}catch(e){}}
function wav(chunks,sr){var n=0;chunks.forEach(function(c){n+=c.length});var all=new Float32Array(n),o=0;chunks.forEach(function(c){all.set(c,o);o+=c.length});
 var r=Math.max(1,Math.floor(sr/16000)),m=Math.floor(n/r),out=new Int16Array(m);for(var i=0;i<m;i++){var s=0;for(var j=0;j<r;j++)s+=all[i*r+j];s/=r;s=Math.max(-1,Math.min(1,s));out[i]=s<0?s*32768:s*32767}
 var rate=Math.round(sr/r),b=new ArrayBuffer(44+m*2),v=new DataView(b);function w(p,t){for(var i=0;i<t.length;i++)v.setUint8(p+i,t.charCodeAt(i))}
 w(0,'RIFF');v.setUint32(4,36+m*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,m*2,true);for(var k=0;k<m;k++)v.setInt16(44+k*2,out[k],true);return new Blob([b],{type:'audio/wav'})}
function mic(state,onUtt){
 return navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}).then(function(stream){
  var AC=window.AudioContext||window.webkitAudioContext,ctx=new AC();if(ctx.resume)ctx.resume();
  sess('play-and-record');micOn=true;var src=ctx.createMediaStreamSource(stream),sp=ctx.createScriptProcessor(4096,1,1),sr=ctx.sampleRate;
  var pre=[],buf=[],inSp=false,sil=0,voiced=0,floor=0.004;
  sp.onaudioprocess=function(e){var d=e.inputBuffer.getChannelData(0),c=new Float32Array(d),dur=c.length/sr;
   if(state.pause){state.level=0;pre=[];buf=[];inSp=false;sil=0;voiced=0;return}
   var s=0;for(var i=0;i<c.length;i++)s+=c[i]*c[i];var rms=Math.sqrt(s/c.length),th=Math.max(0.012,floor*3.5);state.level=rms;
   if(!inSp){floor=Math.min(0.04,floor*0.97+rms*0.03);pre.push(c);if(pre.length>3)pre.shift();if(rms>th){inSp=true;buf=pre.slice();pre=[];sil=0;voiced=dur;if(state.onstart)state.onstart()}}
   else{buf.push(c);if(rms>th){sil=0;voiced+=dur}else sil+=dur;
    if(sil>0.85||buf.length*dur>20){inSp=false;var ok=voiced>=0.4,b=buf;buf=[];sil=0;voiced=0;if(ok)onUtt(wav(b,sr))}}};
  src.connect(sp);sp.connect(ctx.destination);
  return{alive:function(){try{return stream.getAudioTracks().every(function(t){return t.readyState=='live'&&!t.muted})}catch(e){return false}},stop:function(){micOn=false;sess('auto');try{sp.disconnect();src.disconnect()}catch(e){}try{stream.getTracks().forEach(function(t){t.stop()})}catch(e){}try{ctx.close()}catch(e){}}}})}
function pick(l){try{var vs=speechSynthesis.getVoices(),p=l.split('-')[0],best=null,bs=-1;vs.forEach(function(v){var vl=v.lang.replace('_','-');if(vl.split('-')[0]!=p)return;var sc=1;if(vl==l)sc+=2;if(/enhanced|premium|siri|neural|natural|google/i.test(v.name))sc+=3;if(sc>bs){bs=sc;best=v}});return best}catch(e){return null}}
if(on())load().catch(function(){});
return{playing:playing,boost:boost,setVol:setVol,vol:vol,beep:beep,pick:pick,on:on,load:load,unlock:unlock,signed:signed,ready:ready,enable:enable,disable:disable,tr:tr,interp:interp,stt:stt,speak:speak,stopSpeak:stopSpeak,mic:mic}})();
