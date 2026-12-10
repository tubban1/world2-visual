// Event-driven, step-synchronized browser/device narration. No server-side TTS.
export function narrator({language="en",rate=1,onStatus=()=>{},speech=globalThis.speechSynthesis,Utterance=globalThis.SpeechSynthesisUtterance}={}){
 let generation=0,timer=null,current=null,active=false,paused=false,remaining=0,deadline=0,action=null,started=false;
 const locale={en:"en-US",zh:"zh-CN",de:"de-DE",fr:"fr-FR"}[language]??language;
 function clear(){if(timer!==null)clearTimeout(timer);timer=null}
 function schedule(fn,delay){clear();action=fn;remaining=Math.max(1,delay);if(paused)return;deadline=Date.now()+remaining;timer=setTimeout(()=>{timer=null;action=null;fn()},remaining)}
 function cancel(){generation++;clear();action=null;active=false;paused=false;started=false;const u=current;current=null;if(u&&speech)try{speech.cancel()}catch{}}
 function complete(done,token){if(generation!==token||!active)return;clear();action=null;current=null;active=false;paused=false;onStatus("complete");done()}
 function fallback(text,done,token){onStatus("captions");schedule(()=>complete(done,token),Math.min(30000,Math.max(2600,Array.from(text).length*(language==="zh"?155:48))))}
 function speak(text,done,voice=true){cancel();let token=generation;active=true;
 if(!voice||!speech||!Utterance||!text){fallback(text,done,token);return}
 try{let u=new Utterance(text);u.lang=locale;u.rate=rate;current=u;
 // Require an explicitly local device voice. If none is available, retain captions; never choose a remote voice.
 const voices=speech.getVoices?.()??[];const local=voices.find(v=>v.localService&&v.lang?.toLowerCase()===locale.toLowerCase())??voices.find(v=>v.localService&&v.lang?.startsWith(locale.split("-")[0]));if(!local){current=null;fallback(text,done,token);return}u.voice=local;
 u.onstart=()=>{if(generation!==token||!active)return;started=true;clear();action=null;onStatus(paused?"paused":"voice")};
 u.onend=()=>{if(generation!==token||!active)return;if(paused){current=null;schedule(()=>complete(done,token),1)}else complete(done,token)};
 u.onerror=()=>{if(generation!==token||!active)return;current=null;clear();fallback(text,done,token)};
 schedule(()=>{if(generation!==token||started)return;generation++;let next=generation;current=null;try{speech.cancel()}catch{}fallback(text,done,next)},4500);
 speech.speak(u);
 }catch{current=null;fallback(text,done,token)}}
 function pause(){if(!active||paused)return;paused=true;if(timer!==null){remaining=Math.max(1,deadline-Date.now());clear()}if(current&&speech)try{speech.pause()}catch{}onStatus("paused")}
 function resume(){if(!active||!paused)return;paused=false;if(current&&speech)try{speech.resume();onStatus(started?"voice":"starting")}catch{}else onStatus("captions");if(action){const f=action;schedule(f,remaining)}}
 return {speak,cancel,pause,resume,get active(){return active},get paused(){return paused},get supported(){return !!speech&&!!Utterance}};
}
