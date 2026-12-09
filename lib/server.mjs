import {McpServer} from "@modelcontextprotocol/sdk/server/mcp.js";
import {z} from "zod";
import {registerAppTool,registerAppResource,RESOURCE_MIME_TYPE} from "@modelcontextprotocol/ext-apps/server";
import {briefSchema,validateBrief,extractText} from "./brief.mjs";
import {widgetHtml} from "./widget.generated.mjs";
const uri="ui://world2-visual/brief-v1.html";
export function createServer(){
 const server=new McpServer({name:"world2-visual",version:"0.1.0"},{instructions:"Turn information the user has authorized into a concise visual brief. Use visualize_information with a structured, accurate brief. Preserve units and values; distinguish facts from proposals; avoid invented metrics, causal edges, and dates. Use source excerpts and references only when helpful and authorized. No additional AI model is invoked. Do not send secrets."});
 server.registerTool("extract_information",{description:"Extract candidate lines from long text without another model call. Use only if useful; the calling agent must check the original context and select the key findings.",inputSchema:{text:z.string().min(1).max(80000)},annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}},async({text})=>{const result=extractText(text);return {content:[{type:"text",text:JSON.stringify(result)}],structuredContent:result};});
 registerAppTool(server,"visualize_information",{title:"Create a visual brief",description:"Render the agent's verified information as an interactive brief: metric cards, bar or line charts, flows, timelines, comparisons, risks, notes, or a progressively drawn sketch story. Prepare the brief from the available conversation/document context. Use at most 8 purposeful blocks, numeric points only when present in source, optional source IDs, no fabricated evidence. Choose clean or sketch style. The widget can reveal details, switch style, replay the story and export SVG graphics locally.",inputSchema:briefSchema.shape,annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false},_meta:{ui:{resourceUri:uri}}},async(args)=>{
 try{const brief=validateBrief(args);return {structuredContent:{brief},content:[{type:"text",text:brief.title+"\n"+brief.summary+"\n"+brief.blocks.map(b=>b.title).join(" · ")}]};}
 catch(e){return {isError:true,content:[{type:"text",text:e.message}]};}
 });
 registerAppResource(server,"Visual brief",uri,{description:"Interactive local SVG visual brief",_meta:{ui:{csp:{connectDomains:[],resourceDomains:[]},prefersBorder:false}}},async()=>({contents:[{uri,mimeType:RESOURCE_MIME_TYPE,text:widgetHtml,_meta:{ui:{csp:{connectDomains:[],resourceDomains:[]},prefersBorder:false}}}]}));
 return server;
}