"use client";

import { FormEvent, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { PromoterMediaFields } from "@/components/publish/PromoterMediaFields";
import { GENRE_OPTIONS, SPANISH_REGIONS } from "@/lib/format";
import { validateMediaFile, validateSubmission } from "@/lib/events/submission";

export function PublishForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");
  const inFlight = useRef(false);

  /**
   * Demo build: the form is validated with the same pure rules the real
   * server uses (lib/events/submission.ts), but nothing is sent anywhere.
   */
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;

    const form = e.currentTarget;
    const data = new FormData(form);
    const fields: Record<string, string> = {};
    for (const [key, value] of data.entries()) {
      if (typeof value === "string") fields[key] = value;
    }

    const media = data.get("media_file");
    const file = media && typeof media !== "string" && media.size > 0 ? media : null;
    const fileCheck = file ? validateMediaFile(file) : null;
    const validation = validateSubmission(fields);

    if (data.get("rights") !== "on") {
      setStatus("error");
      setMessage("Debes confirmar que tienes derechos sobre el material.");
    } else if (!validation.ok) {
      setStatus("error");
      setMessage(validation.error);
    } else if (fileCheck && !fileCheck.ok) {
      setStatus("error");
      setMessage(fileCheck.error);
    } else {
      setStatus("ok");
      setMessage("Formulario válido. Esto es una demo: no se ha enviado ningún dato.");
      form.reset();
    }
    inFlight.current = false;
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Título del evento">
          <Input name="title" required maxLength={80} placeholder="NOCTURNO" />
        </Field>
        <Field label="Ciudad">
          <Input name="city" required placeholder="Barcelona" />
        </Field>
        <Field label="Comunidad autónoma">
          <Select name="region" required defaultValue="">
            <option value="" disabled>
              Selecciona
            </option>
            {SPANISH_REGIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Venue">
          <Input name="venue_name" required placeholder="Sala Vórtice" />
        </Field>
        <Field label="Fecha y hora de inicio">
          <Input name="date_start" type="datetime-local" required />
        </Field>
        <Field label="Precio desde (€)">
          <Input name="price_from" type="number" min={0} step="1" />
        </Field>
        <Field label="Email de contacto (no se publica)">
          <Input
            name="contact_email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            placeholder="booking@tusala.com"
          />
        </Field>
        <Field label="URL de entradas">
          <Input name="ticket_url" type="url" placeholder="https://" />
        </Field>
        <Field label="Género principal">
          <Select name="genre" defaultValue="techno">
            {GENRE_OPTIONS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field label="Descripción corta">
        <Textarea
          name="subtitle"
          maxLength={280}
          placeholder="Ocho horas de sistema de sonido a tope..."
        />
      </Field>

      <Field
        label="Lineup (uno por línea, opcionalmente con horario: Artista | 01:00)"
      >
        <Textarea
          name="lineup"
          placeholder={"Elena Void | 01:00\nKrakatoa | 02:30"}
        />
      </Field>

      <PromoterMediaFields />

      {/* Honeypot — hidden from sighted users and keyboard/screen-reader
          navigation; bots that fill every field trip it. */}
      <div aria-hidden="true" className="absolute left-[-9999px] top-auto h-0 w-0 overflow-hidden">
        <label htmlFor="company_website">No rellenar este campo</label>
        <input
          id="company_website"
          name="company_website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <Button type="submit" disabled={status === "loading"} className="w-full py-4">
        Validar (demo)
      </Button>

      <p
        role={status === "error" ? "alert" : "status"}
        aria-live="polite"
        className={`min-h-[1rem] font-mono text-[10px] uppercase tracking-data ${
          status === "ok" ? "text-accent-secondary" : "text-accent"
        }`}
      >
        {message}
      </p>
    </form>
  );
}
