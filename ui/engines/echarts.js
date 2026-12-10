import {fontProbe} from "../font-probe.js";
import {browserDesign} from "../../lib/themes.mjs";
import {statisticalSeries} from "../../lib/statistics.mjs";
import {init,use} from "echarts/core";
import {BarChart,LineChart,ScatterChart,CustomChart} from "echarts/charts";
import {GridComponent,TooltipComponent,LegendComponent,DatasetComponent,DataZoomComponent,MarkLineComponent} from "echarts/components";
import {CanvasRenderer} from "echarts/renderers";
use([BarChart,LineChart,ScatterChart,CustomChart,GridComponent,TooltipComponent,LegendComponent,DatasetComponent,DataZoomComponent,MarkLineComponent,CanvasRenderer]);
window.World2VisualEngines??={};
window.World2VisualEngines.echarts=(mount,b,style)=>{
 const panel=mount.closest(".embedded-engine");mount.style.height=panel?Math.max(180,panel.clientHeight-24)+"px":"310px";
 const c=init(mount),t=browserDesign(style),fg=t.tones.ink;
 const ticks=()=>Math.max(2,Math.min(5,Math.floor((mount.clientHeight-90)/28)));
 function apply(b,initial=false){const scatter=b.chart==="scatter",series=statisticalSeries(b),reference=b.referenceLines??[];

 const axisExtent=(axis)=>{const values=reference.filter(r=>r.axis===axis).map(r=>r.value);return values.length?{min:v=>Math.min(v.min,...values),max:v=>Math.max(v.max,...values)}:{}};
 const names=series.map(s=>s.label+(s.transform&&s.transform.op!=="none"?" ("+s.transform.op+")":""));
 const base=series.map((s,i)=>({name:names[i],type:scatter?"scatter":b.chart==="combo"?s.kind:b.chart==="line"?"line":"bar",stack:b.chart==="stacked"?"total":undefined,
 data:scatter?s.displayValues.map((v,j)=>({name:b.categories[j],value:[b.xValues[j],v]})).filter(q=>q.value.every(Number.isFinite)):s.displayValues,connectNulls:false,emphasis:{focus:"series"},showSymbol:true,barMaxWidth:50,itemStyle:{borderRadius:style==="illustrative"?5:0,color:t.series[i%t.series.length]}}));
 if(reference.length)base[0].markLine={silent:true,symbol:"none",animation:false,lineStyle:{type:"dashed",color:fg,width:1.5},label:{show:true,formatter:"{b}",color:fg,position:"insideEndTop"},data:reference.map(r=>({name:r.label,...(r.axis==="x"?{xAxis:r.value}:{yAxis:r.value})}))};
 const errorSeries=[];
 for(const [i,s] of series.entries())if(s.intervals){
  const data=s.intervals.flatMap((q,j)=>q&&(!scatter||Number.isFinite(b.xValues[j]))?[[scatter?b.xValues[j]:j,q.low,q.high]]:[]);
  errorSeries.push({name:names[i]+" · supplied intervals",type:"custom",coordinateSystem:"cartesian2d",silent:true,clip:true,tooltip:{show:false},z:8,encode:{x:0,y:[1,2]},data,
   renderItem(params,api){const x=api.value(0),a=api.coord([x,api.value(1)]),z=api.coord([x,api.value(2)]),cap=5,col=t.series[i%t.series.length];if(![...a,...z].every(Number.isFinite))return null;
    const line=(x1,y1,x2,y2)=>({type:"line",name:"world2-interval",shape:{x1,y1,x2,y2},style:{stroke:col,lineWidth:2}});
    return {type:"group",children:[line(a[0],a[1],z[0],z[1]),line(a[0]-cap,a[1],a[0]+cap,a[1]),line(z[0]-cap,z[1],z[0]+cap,z[1])]}}});
 }
 c.setOption({animation:initial&&!matchMedia("(prefers-reduced-motion: reduce)").matches,color:t.series,animationDuration:Math.round(t.duration*1000),animationDurationUpdate:Math.round(t.duration*700),textStyle:{color:fg,fontFamily:t.font},grid:{left:54,right:20,top:42,bottom:65,containLabel:true},tooltip:{trigger:scatter?"item":"axis",renderMode:"richText",confine:true},legend:{data:names,textStyle:{color:fg},type:"scroll"},xAxis:scatter?{type:"value",name:b.xUnit??"",axisLabel:{color:fg,hideOverlap:true},...axisExtent("x")}:{type:"category",data:b.categories,axisLabel:{color:fg,rotate:b.categories.length>5?30:0,overflow:"truncate",width:100,hideOverlap:true}},yAxis:{type:"value",splitNumber:ticks(),name:b.unit??(series.every(s=>s.transform?.op==="percentChange")?"%":""),axisLabel:{color:fg,hideOverlap:true},splitLine:{lineStyle:{color:t.grid}},...axisExtent("y")},series:[...base,...errorSeries]},{notMerge:true});}
 apply(b,true);mount.__updateScene=next=>{apply(next);c.getZr().refreshImmediately()};
 let frame=0;let zr=c.getZr();zr.on("rendered",()=>frame++);zr.refreshImmediately();
 mount.__visualEvidence=()=>{const labels=[],display=zr.storage.getDisplayList(true);for(const item of display){if(item.ignore||item.invisible||!["text","tspan"].includes(item.type)||!item.style?.text)continue;let q=item.getBoundingRect().clone();const m=item.getComputedTransform?.();if(m)q.applyTransform(m);const style=item.style,sz=style.fontSize??parseFloat((style.font??"").match(/([0-9.]+)px/)?.[1]??"12");labels.push({id:"chart-label-"+labels.length,x:q.x,y:q.y,w:q.width,h:q.height,fontPx:sz,...fontProbe(style.fontFamily??t.font,sz),truncated:!!(style.overflow==="truncate"&&style.text?.endsWith("…"))});}
 const opts=c.getOption();return {painted:frame>0,frame,width:c.getWidth(),height:c.getHeight(),viewport:mount,labels,interaction:{series:opts.series.map(s=>s.data),seriesKinds:opts.series.map(s=>s.type),referenceLines:opts.series.flatMap(s=>s.markLine?.data??[]),intervalSegments:display.filter(x=>x.name==="world2-interval"&&!x.ignore&&!x.invisible).length}}};
 let pending=null;let ro=new ResizeObserver(()=>{if(pending!==null)return;pending=requestAnimationFrame(()=>{pending=null;if(panel){let h=Math.max(180,panel.clientHeight-24)+"px";if(mount.style.height!==h)mount.style.height=h}c.resize();c.setOption({yAxis:{splitNumber:ticks()}})})});ro.observe(mount);if(panel)ro.observe(panel);return()=>{ro.disconnect();if(pending!==null)cancelAnimationFrame(pending);delete mount.__updateScene;delete mount.__visualEvidence;c.dispose()}
};
