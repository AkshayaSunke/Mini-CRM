import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  Users,
  Sparkles,
  PhoneCall,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { useLeads } from "@/hooks/use-leads";
import { StatusBadge } from "@/components/status-badge";
import {
  LEAD_STATUSES,
  STATUS_CONFIG,
  formatDate,
  type LeadStatus,
} from "@/lib/leads";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — LeadFlow CRM" }] }),
  component: DashboardPage,
});

function DashboardPage() {
  const { data: leads, isLoading, isError } = useLeads();

  const stats = useMemo(() => {
    const list = leads ?? [];
    return {
      total: list.length,
      new: list.filter((l) => l.status === "new").length,
      contacted: list.filter((l) => l.status === "contacted").length,
      converted: list.filter((l) => l.status === "converted").length,
    };
  }, [leads]);

  const recent = (leads ?? []).slice(0, 6);

  const cards = [
    {
      label: "Total Leads",
      value: stats.total,
      icon: Users,
      tone: "text-primary bg-primary/10",
    },
    {
      label: "New Leads",
      value: stats.new,
      icon: Sparkles,
      tone: "text-info bg-info/10",
    },
    {
      label: "Contacted",
      value: stats.contacted,
      icon: PhoneCall,
      tone: "text-warning bg-warning/10",
    },
    {
      label: "Converted",
      value: stats.converted,
      icon: CheckCircle2,
      tone: "text-success bg-success/10",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          An overview of your client leads and pipeline.
        </p>
      </div>

      {isError && (
        <Card className="border-destructive/40 p-4 text-sm text-destructive">
          Could not load leads. Please refresh the page.
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.label} className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                {card.label}
              </span>
              <span
                className={`flex size-9 items-center justify-center rounded-lg ${card.tone}`}
              >
                <card.icon className="size-5" />
              </span>
            </div>
            <p className="mt-3 font-display text-3xl font-bold">
              {isLoading ? <Skeleton className="h-8 w-12" /> : card.value}
            </p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between border-b p-4">
            <h2 className="text-base font-semibold">Recent Leads</h2>
            <Button asChild variant="ghost" size="sm">
              <Link to="/leads">
                View all <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
          <div className="divide-y">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 p-4">
                  <Skeleton className="h-9 w-9 rounded-full" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3.5 w-32" />
                    <Skeleton className="h-3 w-44" />
                  </div>
                </div>
              ))
            ) : recent.length === 0 ? (
              <p className="p-8 text-center text-sm text-muted-foreground">
                No leads yet. Share your contact form to start collecting leads.
              </p>
            ) : (
              recent.map((lead) => (
                <Link
                  key={lead.id}
                  to="/leads/$leadId"
                  params={{ leadId: lead.id }}
                  className="flex items-center gap-3 p-4 transition-colors hover:bg-muted/50"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">
                    {(lead.name || "?").charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {lead.name || "Unnamed lead"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {lead.email}
                      {lead.company ? ` · ${lead.company}` : ""}
                    </p>
                  </div>
                  <div className="hidden text-xs text-muted-foreground sm:block">
                    {formatDate(lead.created_at)}
                  </div>
                  <StatusBadge status={lead.status as LeadStatus} />
                </Link>
              ))
            )}
          </div>
        </Card>

        <Card className="p-4">
          <h2 className="text-base font-semibold">Lead Status Summary</h2>
          <div className="mt-4 space-y-4">
            {LEAD_STATUSES.map((status) => {
              const count = (leads ?? []).filter(
                (l) => l.status === status,
              ).length;
              const pct = stats.total ? (count / stats.total) * 100 : 0;
              return (
                <div key={status} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <span
                        className={`size-2 rounded-full ${STATUS_CONFIG[status].dotClass}`}
                      />
                      {STATUS_CONFIG[status].label}
                    </span>
                    <span className="font-medium">{count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full ${STATUS_CONFIG[status].dotClass}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
