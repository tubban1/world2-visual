import {z} from "zod";
export const chartDecisionSchema=z.object({reason:z.enum(["user-requested","precise-axis-reading","domain-standard"]),explanation:z.string().trim().min(12).max(240)}).strict();
export const routingReportSchema=z.object({route:z.enum(["data-director","concept-director","artboard","document"]),chartDecision:chartDecisionSchema.optional(),conventionalElements:z.array(z.string()),templateBias:z.array(z.string()),limits:z.string()}).strict();
