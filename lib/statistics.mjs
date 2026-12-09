// Explicit deterministic transforms. Null is missing, never zero. No inferred statistical estimates.
export function transformSeries(values,transform){
 const op=transform?.op??"none";if(op==="none")return [...values];
 const bound=v=>Number.isFinite(v)&&Math.abs(v)<=1e15?v:null;
 if(op==="difference"||op==="percentChange")return values.map((v,i)=>{let prev=values[i-1];return i>0&&v!==null&&prev!==null&&(op!=="percentChange"||prev!==0)?bound(op==="difference"?v-prev:100*(v-prev)/prev):null});
 if(op==="movingAverage"){let n=transform.window;return values.map((_,i)=>{if(i<n-1)return null;let w=values.slice(i-n+1,i+1);return w.some(v=>v===null)?null:bound(w.reduce((a,b)=>a+b,0)/n)})}
 if(op==="cumulative"){let sum=0,missing=false;return values.map(v=>{if(v===null)missing=true;if(missing)return null;sum+=v;return bound(sum)})}
 throw Error("Unknown transformation");
}
export function validateStatistics(b){
 if(b.chart==="scatter"){if(!b.xValues||b.xValues.length!==b.categories.length)throw Error("Scatter requires one explicit x value per category")}
 else if(b.xValues||b.xUnit)throw Error("Numeric x values require scatter");
 if(b.referenceLines?.some(r=>r.axis==="x"&&b.chart!=="scatter"))throw Error("Numeric x reference requires scatter");
 if(b.chart==="combo"&&(!b.series.some(s=>s.kind==="bar")||!b.series.some(s=>s.kind==="line")||b.series.some(s=>!s.kind)))throw Error("Combo requires explicit bar and line series");
 const pct=b.series.filter(s=>s.transform?.op==="percentChange");
 if(pct.length&&(pct.length!==b.series.length||b.unit&&b.unit!=="%"))throw Error("Percentage changes require a shared percentage axis");
 for(const s of b.series){
  if(b.chart!=="combo"&&s.kind)throw Error("Series kind is only used for combo");
  if(s.transform?.op==="movingAverage"&&(!s.transform.window||s.transform.window>b.categories.length))throw Error("Invalid moving-average window");
  if(s.transform?.op!=="movingAverage"&&s.transform?.window!==undefined)throw Error("Window only applies to moving average");
  if(s.intervals){if(b.chart==="stacked"||b.chart==="bar"&&b.series.length>1||b.chart==="combo"&&s.kind==="bar"&&b.series.filter(v=>v.kind==="bar").length>1)throw Error("Intervals on stacked or grouped bars require explicit offset support");if(s.transform&&s.transform.op!=="none")throw Error("Intervals must be explicit on original values; transformed intervals are not inferred");if(s.intervals.length!==s.values.length)throw Error("Intervals must match value count");for(let i=0;i<s.intervals.length;i++){let q=s.intervals[i],v=s.values[i];if(q&&(v===null||q.low>v||q.high<v||q.low>q.high))throw Error("Interval must contain its value")}}
 }
 return b;
}
export function statisticalSeries(b){
 return b.series.map(s=>({...s,displayValues:transformSeries(s.values,s.transform)}));
}
