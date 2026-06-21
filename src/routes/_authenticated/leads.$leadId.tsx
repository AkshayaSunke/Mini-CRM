import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowLeft,
  Mail,
  Phone,
  Building2,
  Tag,
  Calendar,
  Pencil,
  Trash2,
  Loader2,
  StickyNote,
} from "lucide-react";
import { toast } from "sonner";
import {
  useLead,
  useNotes,
  useAddNote,
  useDeleteNote,
  useDeleteLead,
  useUpdateLeadStatus,
} from "@/hooks/use-leads";
import {
  LEAD_STATUSES,
  STATUS_CONFIG,
  formatDate,
  formatDateTime,
  type LeadStatus,
} from "@/lib/leads";
import { StatusBadge } from "@/components/status-badge";
import { LeadFormDialog } from "@/components/lead-form-dialog";
import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_authenticated/leads/$leadId")({
  head: () => ({ meta: [{ title: "Lead Details — LeadFlow CRM" }] }),
  component: LeadDetailPage,
});

function LeadDetailPage() {
  const { leadId } = Route.useParams();
  const navigate = useNavigate();
  const { data: lead, isLoading, isError } = useLead(leadId);
  const { data: notes, isLoading: notesLoading } = useNotes(leadId);
  const addNote = useAddNote();
  const deleteNote = useDeleteNote();
  const deleteLead = useDeleteLead();
  const updateStatus = useUpdateLeadStatus();

  const [noteContent, setNoteContent] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [deleteLeadOpen, setDeleteLeadOpen] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState<string | null>(null);

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!noteContent.trim()) return;
    try {
      await addNote.mutateAsync({ leadId, content: noteContent.trim() });
      setNoteContent("");
      toast.success("Note added");
    } catch {
      toast.error("Could not add note");
    }
  }

  async function handleDeleteNote() {
    if (!noteToDelete) return;
    try {
      await deleteNote.mutateAsync({ id: noteToDelete, leadId });
      toast.success("Note deleted");
    } catch {
      toast.error("Could not delete note");
    } finally {
      setNoteToDelete(null);
    }
  }

  async function handleDeleteLead() {
    try {
      await deleteLead.mutateAsync(leadId);
      toast.success("Lead deleted");
      navigate({ to: "/leads" });
    } catch {
      toast.error("Could not delete lead");
    }
  }

  async function handleStatus(status: LeadStatus) {
    try {
      await updateStatus.mutateAsync({ id: leadId, status });
      toast.success("Status updated");
    } catch {
      toast.error("Could not update status");
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (isError || !lead) {
    return (
      <div className="mx-auto max-w-5xl space-y-4">
        <Button asChild variant="ghost" size="sm">
          <Link to="/leads">
            <ArrowLeft className="size-4" /> Back to leads
          </Link>
        </Button>
        <Card className="p-8 text-center text-sm text-muted-foreground">
          This lead could not be found.
        </Card>
      </div>
    );
  }

  const details = [
    { icon: Mail, label: "Email", value: lead.email || "—" },
    { icon: Phone, label: "Phone", value: lead.phone || "—" },
    { icon: Building2, label: "Company", value: lead.company || "—" },
    { icon: Tag, label: "Source", value: lead.source || "—" },
    { icon: Calendar, label: "Created", value: formatDate(lead.created_at) },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link to="/leads">
          <ArrowLeft className="size-4" /> Back to leads
        </Link>
      </Button>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-full bg-accent text-lg font-semibold text-accent-foreground">
            {(lead.name || "?").charAt(0).toUpperCase()}
          </span>
          <div>
            <h1 className="text-2xl">{lead.name || "Unnamed lead"}</h1>
            <div className="mt-1">
              <StatusBadge status={lead.status as LeadStatus} />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setEditOpen(true)}>
            <Pencil className="size-4" /> Edit
          </Button>
          <Button
            variant="outline"
            onClick={() => setDeleteLeadOpen(true)}
            className="text-destructive hover:text-destructive"
          >
            <Trash2 className="size-4" /> Delete
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="p-5">
            <h2 className="text-base font-semibold">Lead Information</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              {details.map((d) => (
                <div key={d.label} className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    <d.icon className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-xs text-muted-foreground">{d.label}</dt>
                    <dd className="truncate text-sm font-medium">{d.value}</dd>
                  </div>
                </div>
              ))}
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <Tag className="size-4" />
                </span>
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">Status</dt>
                  <dd className="mt-1">
                    <Select
                      value={lead.status}
                      onValueChange={(v) => handleStatus(v as LeadStatus)}
                    >
                      <SelectTrigger className="h-8 w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {LEAD_STATUSES.map((s) => (
                          <SelectItem key={s} value={s}>
                            {STATUS_CONFIG[s].label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </dd>
                </div>
              </div>
            </dl>

            {lead.message && (
              <div className="mt-5 border-t pt-4">
                <h3 className="text-xs font-medium text-muted-foreground">
                  Message
                </h3>
                <p className="mt-1.5 whitespace-pre-wrap text-sm">
                  {lead.message}
                </p>
              </div>
            )}
          </Card>
        </div>

        <Card className="flex flex-col p-5">
          <div className="flex items-center gap-2">
            <StickyNote className="size-4 text-primary" />
            <h2 className="text-base font-semibold">Follow-Up Notes</h2>
          </div>

          <form onSubmit={handleAddNote} className="mt-4 space-y-2">
            <Textarea
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Add a follow-up note…"
              rows={3}
              className="resize-none"
            />
            <Button
              type="submit"
              size="sm"
              className="w-full"
              disabled={addNote.isPending || !noteContent.trim()}
            >
              {addNote.isPending && <Loader2 className="size-4 animate-spin" />}
              Add Note
            </Button>
          </form>

          <div className="mt-4 space-y-3 overflow-y-auto">
            {notesLoading ? (
              <Skeleton className="h-16 w-full" />
            ) : (notes ?? []).length === 0 ? (
              <p className="py-4 text-center text-xs text-muted-foreground">
                No notes yet.
              </p>
            ) : (
              (notes ?? []).map((note) => (
                <div
                  key={note.id}
                  className="group rounded-lg border bg-muted/40 p-3"
                >
                  <p className="whitespace-pre-wrap text-sm">{note.content}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      {formatDateTime(note.created_at)}
                    </span>
                    <button
                      onClick={() => setNoteToDelete(note.id)}
                      className="text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                      aria-label="Delete note"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      <LeadFormDialog open={editOpen} onOpenChange={setEditOpen} lead={lead} />
      <ConfirmDeleteDialog
        open={deleteLeadOpen}
        onOpenChange={setDeleteLeadOpen}
        onConfirm={handleDeleteLead}
        title="Delete this lead?"
        description={`This will permanently remove ${lead.name || "this lead"} and all related notes.`}
      />
      <ConfirmDeleteDialog
        open={Boolean(noteToDelete)}
        onOpenChange={(o) => !o && setNoteToDelete(null)}
        onConfirm={handleDeleteNote}
        title="Delete this note?"
        description="This follow-up note will be permanently removed."
      />
    </div>
  );
}
