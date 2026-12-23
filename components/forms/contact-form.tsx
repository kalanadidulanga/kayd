"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Script from "next/script";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { services } from "@/config/services";
import { INTENTS, contactSchema } from "@/lib/contact";

type Values = z.infer<typeof contactSchema>;

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: { sitekey: string; theme?: "auto" | "light" | "dark" }) => string;
      reset: (id?: string) => void;
    };
  }
}

// Cloudflare Turnstile, only when its site key is set (see .env.example).
const TURNSTILE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

const INTENT_LABELS: Record<(typeof INTENTS)[number], string> = {
  project: "A project",
  role: "A role",
  collaboration: "A collaboration",
  question: "A question",
};


/**
 * The contact form. Labels are always visible; each field checks itself once
 * touched; sending shows a pending state; a failure keeps everything typed
 * and says what to do next. Only the real reply from the server shows success.
 */
export function ContactForm({ email }: { email: string }) {
  // Off until the page can answer, so nothing typed early is lost.
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const widget = useRef<HTMLDivElement>(null);
  // Set once the form is usable; the API drops anything sent too soon after.
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const form = useForm<Values>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", message: "", intent: "" },
  });
  const { errors } = form.formState;

  // A ticket from the home page arrives as ?need=pos,mobile.
  useEffect(() => {
    const need = new URLSearchParams(window.location.search).get("need")?.split(",") ?? [];
    const titles = services.filter((s) => need.includes(s.icon)).map((s) => s.title);
    if (!titles.length || form.getValues("message")) return;
    form.setValue("intent", "project");
    form.setValue("message", `I need:\n${titles.map((t) => `1 x ${t}`).join("\n")}\n\n`);
  }, [form]);

  function renderTurnstile() {
    if (TURNSTILE_KEY && widget.current && !widget.current.childElementCount) {
      window.turnstile?.render(widget.current, { sitekey: TURNSTILE_KEY, theme: "auto" });
    }
  }

  async function onSubmit(data: Values, extra: FormData) {
    setStatus("sending");
    setError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          website: extra.get("website") ?? "",
          startedAt: startedAt.current,
          token: extra.get("cf-turnstile-response") ?? undefined,
        }),
      });
      if (response.ok) {
        form.reset();
        setStatus("sent");
        return;
      }
      const body = (await response.json().catch(() => ({}))) as { error?: string };
      setError(
        response.status === 500
          ? `The message could not be sent right now. Everything you typed is still here: try again, or email me at ${email}.`
          : body.error || "Something went wrong. Check the form and send again."
      );
    } catch {
      setError(`You seem to be offline. Everything you typed is still here: send again once you are back, or email me at ${email}.`);
    } finally {
      window.turnstile?.reset();
      setStatus((s) => (s === "sending" ? "idle" : s));
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="py-8">
        <p className="stamp d d-lg feed bg-pink">Received</p>
        <p className="lead mt-10 max-w-md">Your message is in my inbox. Replies go to the email address you gave.</p>
        <button type="button" onClick={() => setStatus("idle")} className="link mt-6">
          Write another
        </button>
      </div>
    );
  }

  const describe = (name: keyof Values) => (errors[name] ? `${name}-error` : undefined);

  return (
    <form
      // The trap field and Turnstile's token live outside react-hook-form.
      onSubmit={(e) => {
        const extra = new FormData(e.currentTarget);
        return form.handleSubmit((data) => onSubmit(data, extra))(e);
      }}
      noValidate
      aria-busy={status === "sending"}
      className="relative"
    >
      <fieldset disabled={!ready} className="min-w-0">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="block font-semibold">
            Name
          </label>
          <input id="name" autoComplete="name" aria-invalid={!!errors.name} aria-describedby={describe("name")} className={"field mt-2"} {...form.register("name")} />
          {errors.name ? (
            <p id="name-error" className="err">
              {errors.name.message}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor="email" className="block font-semibold">
            Email
          </label>
          <input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={describe("email")} className={"field mt-2"} {...form.register("email")} />
          {errors.email ? (
            <p id="email-error" className="err">
              {errors.email.message}
            </p>
          ) : null}
        </div>
      </div>

      <fieldset className="mt-7">
        <legend className="font-semibold">
          What is it about? <span className="font-normal">Optional</span>
        </legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {INTENTS.map((intent) => (
            <label key={intent} className="cursor-pointer">
              <input type="radio" value={intent} className="peer sr-only" {...form.register("intent")} />
              <span className="inline-flex min-h-11 items-center border-2 border-ink px-4 transition-colors hover:bg-pink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
                {INTENT_LABELS[intent]}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-7">
        <label htmlFor="message" className="block font-semibold">
          Message
        </label>
        <textarea
          id="message"
          rows={6}
          aria-invalid={!!errors.message}
          aria-describedby={describe("message")}
          className={"field mt-2 min-h-48 leading-relaxed"}
          {...form.register("message")}
        />
        {errors.message ? (
          <p id="message-error" className="err">
            {errors.message.message}
          </p>
        ) : null}
      </div>

      {/* A trap for bots: off screen, out of the tab order, hidden from
          screen readers. People leave it empty; bots fill every field. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      {TURNSTILE_KEY ? (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={renderTurnstile} />
          <div ref={widget} className="mt-6" />
        </>
      ) : null}

      {error ? (
        <p role="alert" className="mt-6 bg-ink px-4 py-3 font-semibold text-paper">
          {error}
        </p>
      ) : null}

      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button
          type="submit"
          disabled={status === "sending"}
          className="key bg-pink disabled:opacity-70"
        >
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
        <p className="text-[0.95rem]">Sent straight to my email. Nothing is stored on this site.</p>
      </div>
      </fieldset>
    </form>
  );
}
