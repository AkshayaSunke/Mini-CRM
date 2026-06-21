import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Contact, Loader2, CheckCircle2, Send, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { contactSchema } from "@/lib/leads";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";

type ContactValues = z.infer<typeof contactSchema>;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LeadFlow — Get in Touch" },
      {
        name: "description",
        content:
          "Tell us about your project and our team will get back to you shortly. Submit your details through our contact form.",
      },
      { property: "og:title", content: "LeadFlow — Get in Touch" },
      {
        property: "og:description",
        content: "Tell us about your project and our team will get back to you shortly.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", phone: "", company: "", message: "" },
  });

  async function onSubmit(values: ContactValues) {
    const { error } = await supabase.from("leads").insert({
      name: values.name,
      email: values.email,
      phone: values.phone ?? "",
      company: values.company ?? "",
      message: values.message,
      source: "Contact Form",
      status: "new",
    });
    if (error) {
      toast.error("Something went wrong. Please try again.");
      return;
    }
    toast.success("Thanks! We'll be in touch soon.");
    reset();
    setSubmitted(true);
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Contact className="size-5" />
            </div>
            <span className="font-display text-lg font-bold">LeadFlow</span>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/auth">Admin Login</Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-2 lg:items-center lg:py-20">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
            <ShieldCheck className="size-3.5" /> Trusted by growing teams
          </span>
          <h1 className="mt-5 text-4xl leading-tight sm:text-5xl">
            Let&apos;s grow your business together.
          </h1>
          <p className="mt-4 max-w-md text-base text-muted-foreground">
            Share a few details about what you&apos;re looking for and our team
            will reach out with a tailored plan. No pressure, just a
            conversation.
          </p>
          <ul className="mt-6 space-y-3 text-sm">
            {[
              "Fast, personal response within 24 hours",
              "Solutions tailored to your goals",
              "No spam, ever — your data stays private",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="size-4 text-success" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <Card className="p-6 sm:p-8">
          {submitted ? (
            <div className="flex flex-col items-center py-10 text-center">
              <div className="flex size-14 items-center justify-center rounded-full bg-success/15 text-success">
                <CheckCircle2 className="size-7" />
              </div>
              <h2 className="mt-4 text-xl">Message received!</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Thanks for reaching out. We&apos;ll get back to you very soon.
              </p>
              <Button
                variant="outline"
                className="mt-6"
                onClick={() => setSubmitted(false)}
              >
                Send another message
              </Button>
            </div>
          ) : (
            <>
              <h2 className="text-xl">Contact us</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Fill out the form and we&apos;ll be in touch.
              </p>
              <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="name">Name *</Label>
                    <Input id="name" {...register("name")} placeholder="Your name" />
                    {errors.name && (
                      <p className="text-xs text-destructive">{errors.name.message}</p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="email">Email *</Label>
                    <Input id="email" type="email" {...register("email")} placeholder="you@company.com" />
                    {errors.email && (
                      <p className="text-xs text-destructive">{errors.email.message}</p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="phone">Phone</Label>
                    <Input id="phone" {...register("phone")} placeholder="+1 555 000 1234" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="company">Company</Label>
                    <Input id="company" {...register("company")} placeholder="Acme Inc." />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="message">Message *</Label>
                  <Textarea
                    id="message"
                    {...register("message")}
                    rows={4}
                    placeholder="Tell us about your project…"
                    className="resize-none"
                  />
                  {errors.message && (
                    <p className="text-xs text-destructive">{errors.message.message}</p>
                  )}
                </div>
                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Send className="size-4" />
                  )}
                  Send message
                </Button>
              </form>
            </>
          )}
        </Card>
      </main>
    </div>
  );
}
