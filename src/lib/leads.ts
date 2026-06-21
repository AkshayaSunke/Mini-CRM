import { z } from "zod";
import type { Tables } from "@/integrations/supabase/types";

export type Lead = Tables<"leads">;
export type Note = Tables<"notes">;

export type LeadStatus = "new" | "contacted" | "converted";

export const LEAD_STATUSES: LeadStatus[] = ["new", "contacted", "converted"];

export const STATUS_CONFIG: Record<
  LeadStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  new: {
    label: "New",
    badgeClass: "bg-info/15 text-info border-info/30",
    dotClass: "bg-info",
  },
  contacted: {
    label: "Contacted",
    badgeClass: "bg-warning/15 text-warning border-warning/30",
    dotClass: "bg-warning",
  },
  converted: {
    label: "Converted",
    badgeClass: "bg-success/15 text-success border-success/30",
    dotClass: "bg-success",
  },
};

export const LEAD_SOURCES = [
  "Contact Form",
  "Referral",
  "Website",
  "Cold Outreach",
  "Social Media",
  "Event",
  "Other",
];

export const leadSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  company: z.string().trim().max(160).optional().or(z.literal("")),
  source: z.string().trim().max(80),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
  status: z.enum(["new", "contacted", "converted"]),
});

export type LeadFormValues = z.infer<typeof leadSchema>;

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  company: z.string().trim().max(160).optional().or(z.literal("")),
  message: z.string().trim().min(1, "Please tell us a bit more").max(2000),
});

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(value: string) {
  return new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
