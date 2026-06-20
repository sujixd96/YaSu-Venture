import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const leadCreateSchema = z.object({
  businessName: z.string().min(1).max(200),
  ownerName: z.string().max(200).optional().nullable(),
  phone: z.string().min(5).max(40),
  whatsappLink: z.string().url().optional().nullable().or(z.literal("")),
  googleReviews: z.coerce.number().int().min(0).default(0),
  googleReviewUrl: z.string().url().optional().nullable().or(z.literal("")),
  address: z.string().max(500).optional().nullable(),
  website: z.string().url().optional().nullable().or(z.literal("")),
  categoryId: z.string().min(1),
  leadScore: z.coerce.number().int().min(0).max(100).default(0),
  status: z.enum(["NEW","CALLED","FOLLOW_UP","INTERESTED","PROPOSAL_SENT","CLOSED","REJECTED"]).default("NEW"),
  assignedUserId: z.string().optional().nullable(),
});

export const leadUpdateSchema = leadCreateSchema.partial();

export const importLeadSchema = z.object({
  name: z.string().min(1),
  category_id: z.string().min(1),
  phone: z.string().min(1),
  whatsapp: z.string().optional().nullable(),
  google_reviews: z.coerce.number().int().min(0).default(0),
  google_review_url: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  website: z.string().optional().nullable(),
  status: z.string().optional().default("new"),
});

export const importArraySchema = z.array(importLeadSchema);

export const noteSchema = z.object({
  leadId: z.string().min(1),
  text: z.string().min(1).max(2000),
});

export const followUpSchema = z.object({
  leadId: z.string().min(1),
  dueAt: z.string().datetime().or(z.string().min(1)),
  notes: z.string().max(1000).optional().nullable(),
});

export const projectSchema = z.object({
  leadId: z.string().min(1),
  clientName: z.string().min(1),
  projectName: z.string().min(1),
  totalAmount: z.coerce.number().min(0),
  advancePaid: z.coerce.number().min(0).default(0),
  deliveryDate: z.string().optional().nullable(),
  progress: z.coerce.number().refine((v) => [0, 25, 50, 75, 100].includes(v)).default(0),
  status: z.enum(["ACTIVE","ON_HOLD","COMPLETED","CANCELLED"]).default("ACTIVE"),
});

export const projectUpdateSchema = projectSchema.partial().omit({ leadId: true });

export const paymentSchema = z.object({
  projectId: z.string().min(1),
  amount: z.coerce.number().positive(),
  type: z.enum(["ADVANCE","MILESTONE","FINAL"]).default("MILESTONE"),
  note: z.string().optional().nullable(),
});

export const userCreateSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1),
  password: z.string().min(8),
  role: z.enum(["ADMIN","SALES_EXECUTIVE"]).default("SALES_EXECUTIVE"),
});

export const categorySchema = z.object({
  name: z.string().min(1).max(80),
});

export const statusMap: Record<string, "NEW"|"CALLED"|"FOLLOW_UP"|"INTERESTED"|"PROPOSAL_SENT"|"CLOSED"|"REJECTED"> = {
  new: "NEW", called: "CALLED", "follow up": "FOLLOW_UP", followup: "FOLLOW_UP", follow_up: "FOLLOW_UP",
  interested: "INTERESTED", "proposal sent": "PROPOSAL_SENT", proposal_sent: "PROPOSAL_SENT",
  closed: "CLOSED", rejected: "REJECTED",
};
