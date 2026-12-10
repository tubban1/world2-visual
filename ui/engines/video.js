import {BufferTarget,CanvasSource,Mp4OutputFormat,Output,canEncodeVideo,AudioBufferSource,canEncodeAudio} from "mediabunny";
async function encode(canvas,{duration,fps=30,paint,progress=()=>{},cancelled=()=>false,audio=null}){
 if(!Number.isFinite(duration)||duration<=0||duration>180)throw Error("Video duration must be between 0 and 180 seconds");
 const config={codec:"avc",bitrate:2500000};
 if(!await canEncodeVideo("avc",{width:canvas.width,height:canvas.height,bitrate:config.bitrate,frameRate:fps}))throw Error("This browser cannot encode H.264 MP4");
 const output=new Output({format:new Mp4OutputFormat(),target:new BufferTarget()});const source=new CanvasSource(canvas,config);output.addVideoTrack(source,{frameRate:fps});
 let audioSource=null;if(audio){const config={codec:"aac",bitrate:96000};if(!await canEncodeAudio("aac",{bitrate:config.bitrate,numberOfChannels:audio.numberOfChannels,sampleRate:audio.sampleRate}))throw Error("This browser cannot encode AAC audio; no silent substitution");audioSource=new AudioBufferSource(config);output.addAudioTrack(audioSource);}
 try{await output.start();const frames=Math.ceil(duration*fps);let audioTask=Promise.resolve();if(audioSource){audioTask=audioSource.add(audio).then(()=>audioSource.close());audioTask.catch(()=>{});}
 for(let i=0;i<frames;i++){if(cancelled())throw Error("Export cancelled");await paint(i/fps);await source.add(i/fps,Math.min(1/fps,duration-i/fps));progress((i+1)/frames)}source.close();await audioTask;if(cancelled())throw Error("Export cancelled");await output.finalize();return new Blob([output.target.buffer],{type:"video/mp4"})}catch(e){await output.cancel().catch(()=>{});throw e}
}
(window.World2VisualEngines??={}).video={encode};
