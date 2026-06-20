import type { VariantProps } from "class-variance-authority";

export const STATUS_LABELS = {
  NEW: "New",
  CALLED: "Called",
  FOLLOW_UP: "Follow Up",
  INTERESTED: "Interested",
  PROPOSAL_SENT: "Proposal Sent",
  CLOSED: "Closed",
  REJECTED: "Rejected",
} as const;

type BadgeVariant = "default" | "secondary" | "destructive" | "outline" | "success" | "warning" | "info";

export const STATUS_VARIANT: Record<keyof typeof STATUS_LABELS, BadgeVariant> = {
  NEW: "secondary",
  CALLED: "info",
  FOLLOW_UP: "warning",
  INTERESTED: "default",
  PROPOSAL_SENT: "info",
  CLOSED: "success",
  REJECTED: "destructive",
};

export type _v = VariantProps<never>; // placeholder to keep type import used
