// One clock for all tracks, independent of browser speech duration.
export function timelinePlayer(spec,onFrame,onState,clock={now:()=>performance.now(),request:f=>requestAnimationFrame(f),cancel:id=>cancelAnimationFrame(id)}){
 let ceiling=Infinity,time=0,speed=1,repeat=spec.repeat,running=false,raf=null,last=0,disposed=false;
 function emit(){onFrame(time);onState({time,speed,repeat,running})}
 function tick(now){raf=null;if(!running||disposed)return;time=Math.min(time+(now-last)/1000*speed,ceiling);last=now;
 if(time>=spec.duration){if(repeat)time%=spec.duration;else{time=spec.duration;running=false}}
 emit();if(running)raf=clock.request(tick)}
 function pause(){running=false;if(raf!==null)clock.cancel(raf);raf=null;emit()}
 function play(){if(disposed||running)return;if(time>=spec.duration)time=0;running=true;last=clock.now();emit();raf=clock.request(tick)}
 return {play,pause,setCeiling(n){ceiling=Number.isFinite(n)?Math.max(0,n):Infinity},seek(t){if(!Number.isFinite(t))return;time=Math.min(spec.duration,Math.max(0,t));last=clock.now();emit()},setSpeed(n){if([.5,1,2,4].includes(n)){speed=n;last=clock.now();emit()}},setRepeat(n){repeat=!!n;emit()},state:()=>({time,speed,repeat,running}),dispose(){disposed=true;running=false;if(raf!==null)clock.cancel(raf);raf=null}};
}
