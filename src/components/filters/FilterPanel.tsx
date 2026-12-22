"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { GENRE_OPTIONS, SPANISH_REGIONS } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Field";

export function FilterPanel({ cities }: { cities: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const initial = useMemo(
    () => ({
      city: searchParams.get("city") ?? "",
      region: searchParams.get("region") ?? "",
      genres: searchParams.get("genres") ?? "",
      from: searchParams.get("from") ?? "",
      to: searchParams.get("to") ?? "",
      priceMin: searchParams.get("priceMin") ?? "",
      priceMax: searchParams.get("priceMax") ?? "",
    }),
    [searchParams],
  );

  const [form, setForm] = useState(initial);

  const apply = () => {
    const params = new URLSearchParams();
    Object.entries(form).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
      setOpen(false);
    });
  };

  const clear = () => {
    setForm({
      city: "",
      region: "",
      genres: "",
      from: "",
      to: "",
      priceMin: "",
      priceMax: "",
    });
    startTransition(() => {
      router.push(pathname);
      setOpen(false);
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="pointer-events-auto fixed bottom-14 left-4 z-40 border border-border-medium bg-base/80 px-4 py-2 font-mono text-[10px] uppercase tracking-data text-primary backdrop-blur-md hover:border-accent-secondary hover:text-accent-secondary md:left-6"
      >
        Filtros
      </button>

      <div
        className={`ticket-stub fixed inset-y-0 left-0 z-50 flex w-full max-w-sm flex-col border-r border-border-medium bg-base/95 p-5 backdrop-blur-md transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-hidden={!open}
      >
        <div
          className="grain-static pointer-events-none absolute inset-0 opacity-[0.05]"
          aria-hidden
        />
        <div className="relative z-[1] flex min-h-0 flex-1 flex-col">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-mono text-xs uppercase tracking-data text-primary">
            Filtrar eventos
          </h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="font-mono text-[10px] uppercase tracking-data text-muted hover:text-accent-secondary"
          >
            Cerrar
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain pr-1">
          <Field label="Ciudad">
            <Select
              value={form.city}
              onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
            >
              <option value="">Todas</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Comunidad">
            <Select
              value={form.region}
              onChange={(e) =>
                setForm((f) => ({ ...f, region: e.target.value }))
              }
            >
              <option value="">Todas</option>
              {SPANISH_REGIONS.map((region) => (
                <option key={region} value={region}>
                  {region}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Género" hint="Separados por coma o uno solo">
            <Select
              value={form.genres}
              onChange={(e) =>
                setForm((f) => ({ ...f, genres: e.target.value }))
              }
            >
              <option value="">Todos</option>
              {GENRE_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </Select>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Desde">
              <Input
                type="date"
                value={form.from}
                onChange={(e) =>
                  setForm((f) => ({ ...f, from: e.target.value }))
                }
              />
            </Field>
            <Field label="Hasta">
              <Input
                type="date"
                value={form.to}
                onChange={(e) => setForm((f) => ({ ...f, to: e.target.value }))}
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Precio mín">
              <Input
                type="number"
                min={0}
                value={form.priceMin}
                onChange={(e) =>
                  setForm((f) => ({ ...f, priceMin: e.target.value }))
                }
              />
            </Field>
            <Field label="Precio máx">
              <Input
                type="number"
                min={0}
                value={form.priceMax}
                onChange={(e) =>
                  setForm((f) => ({ ...f, priceMax: e.target.value }))
                }
              />
            </Field>
          </div>
        </div>

        <div className="mt-8 flex gap-3">
          <Button onClick={apply} disabled={pending} className="flex-1">
            {pending ? "Aplicando…" : "Aplicar"}
          </Button>
          <Button variant="outline" onClick={clear} className="flex-1">
            Limpiar
          </Button>
        </div>
        </div>
      </div>

      {open ? (
        <button
          type="button"
          aria-label="Cerrar filtros"
          className="fixed inset-0 z-40 bg-black/50"
          onClick={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}
