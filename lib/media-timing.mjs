// Export exact cue boundaries without HTML or arbitrary markup.
const timestamp=n=>{const ms=Math.round(n*1000);return [Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(x=>String(x).padStart(2,"0")).join(":")+"."+String(ms%1000).padStart(3,"0")};
export function captionVtt(segments){return "WEBVTT\n\n"+segments.map((s,i)=>(i+1)+"\n"+timestamp(s.start)+" --> "+timestamp(s.end)+"\n"+s.text.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replace(/\n\s*\n/g,"\n")+"\n").join("\n")}
export function validateRecordingDuration(audioSeconds,timelineSeconds){if(!Number.isFinite(audioSeconds)||audioSeconds<=0||Math.abs(audioSeconds-timelineSeconds)>.25)throw Error("Recording duration must match the timeline within 0.25 seconds; adjust explicit cue timings first.");}
export function exportGeometry(w,h,max=1280){const s=Math.min(2,max/w,(max-120)/h);return {width:Math.max(2,Math.floor(w*s/2)*2),height:Math.max(2,Math.floor(h*s/2)*2)}}
