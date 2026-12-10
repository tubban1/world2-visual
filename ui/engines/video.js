import {BufferTarget,CanvasSource,Mp4OutputFormat,Output,canEncodeVideo} from "mediabunny";
async function encode(canvas,{duration,fps=30,paint,progress=()=>{},cancelled=()=>false}){
 const config={codec:"avc",bitrate:2500000};
 if(!await canEncodeVideo("avc",{width:canvas.width,height:canvas.height,bitrate:config.bitrate,frameRate:fps}))throw Error("This browser cannot encode H.264 MP4");
 const output=new Output({format:new Mp4OutputFormat(),target:new BufferTarget()});const source=new CanvasSource(canvas,config);output.addVideoTrack(source,{frameRate:fps});
 try{await output.start();const frames=Math.ceil(duration*fps);for(let i=0;i<frames;i++){if(cancelled())throw Error("Export cancelled");await paint(i/fps);await source.add(i/fps,Math.min(1/fps,duration-i/fps));progress((i+1)/frames)}source.close();await output.finalize();return new Blob([output.target.buffer],{type:"video/mp4"})}catch(e){await output.cancel().catch(()=>{});throw e}
}
(window.World2VisualEngines??={}).video={encode};
