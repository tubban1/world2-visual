// Operator-only CLI. Saves a scoped invitation to a local owner-only file; never print secrets.
import {randomBytes,createHash} from "node:crypto";import {writeFile} from "node:fs/promises";import {execFileSync} from "node:child_process";import {tasks,arms} from "./tasks.mjs";
const [taskId,arm,producer,path]=process.argv.slice(2);if(!tasks.some(t=>t.id===taskId)||!arms.includes(arm)||!/^[a-z0-9_-]{2,40}$/.test(producer??"")||!path?.startsWith("/tmp/world2-lab-"))throw Error("Usage: issue-invite.mjs taskId arm producer /tmp/world2-lab-<name>.json");
const invite=randomBytes(32).toString("hex"),h=createHash("sha256").update(invite).digest("hex");
const sql="INSERT INTO lab_invites(token_hash,task_id,arm,producer,expires_at) VALUES('"+h+"','"+taskId+"','"+arm+"','"+producer+"',datetime('now','+24 hours'))";
execFileSync("cf",["d1","query","1944c8e2-2081-4055-9aab-533b0ccb4207","--sql",sql],{stdio:["ignore","ignore","pipe"]});
await writeFile(path,JSON.stringify({endpoint:"https://visual.world2.co/lab",invite,taskId,arm,producer},null,2),{mode:0o600,flag:"wx"});
console.log("Scoped invitation file created; expires in 24 hours.");
