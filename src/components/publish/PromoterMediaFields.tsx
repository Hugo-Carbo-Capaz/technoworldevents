import { Field, Input } from "@/components/ui/Field";

export function PromoterMediaFields({
  rightsRequired = true,
  rightsLabel = "Confirmo que tengo los derechos para ceder este material audiovisual a Tecno World Events para su publicación en la ficha del evento.",
}: {
  rightsRequired?: boolean;
  rightsLabel?: string;
}) {
  return (
    <div className="ticket-stub space-y-4 border border-border-subtle p-4">
      <p className="font-mono text-[10px] uppercase tracking-data text-dim">
        Material de fondo
      </p>
      <p className="font-body text-sm text-muted">
        Sube vídeo/imagen propio (cesión promotora) o pega la URL de un post
        oficial de Instagram/TikTok para embed. No descargamos contenido de
        redes: solo embed oficial.
      </p>
      <Field label="Archivo propio (JPG, PNG, WebP, MP4 o WebM · máx. 4 MB)">
        <Input
          name="media_file"
          type="file"
          accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
        />
      </Field>
      <Field label="URL embed Instagram / TikTok (alternativa)">
        <Input
          name="embed_url"
          type="url"
          placeholder="https://www.instagram.com/reel/..."
        />
      </Field>
      <label className="flex items-start gap-3 font-body text-sm text-primary">
        <input
          type="checkbox"
          name="rights"
          className="mt-1 accent-[var(--accent-primary)]"
          required={rightsRequired}
        />
        <span>{rightsLabel}</span>
      </label>
    </div>
  );
}
