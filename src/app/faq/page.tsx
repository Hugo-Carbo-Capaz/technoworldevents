import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageBackdrop } from "@/components/ui/PageBackdrop";
import { getPublishedCities } from "@/lib/events/queries";
import {
  buildFaqJsonLd,
  canonicalUrl,
  cityToPath,
  siteOgImage,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

const title = "Preguntas frecuentes sobre eventos de techno en España";
const description =
  "Dónde encontrar eventos de techno y makina en España, qué es una sesión de makina, cómo conseguir entradas y cómo publicar tu propio evento.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: canonicalUrl("/faq") },
  openGraph: {
    title,
    description,
    url: canonicalUrl("/faq"),
    type: "website",
    images: [siteOgImage()],
  },
};

export default async function FaqPage() {
  const cities = await getPublishedCities();
  const cityList = cities.length
    ? cities.join(", ")
    : "Madrid, Barcelona, Bilbao, Ibiza, Sevilla y otras ciudades";

  const faqs = [
    {
      question: "¿Dónde hay eventos de techno este fin de semana en España?",
      answer: `En Tecno World Events puedes filtrar la agenda por fecha y ciudad en el listado (/listado) o verla sobre un mapa interactivo (/mapa). Cubrimos ciudades como ${cityList}, y los datos de esta demo son ficticios.`,
    },
    {
      question: "¿Qué es una sesión de makina?",
      answer:
        "La makina es un género de música electrónica de raíz española (especialmente valenciana), caracterizado por tempos altos, sintetizadores agresivos y una estética muy ligada a la ruta de los 80-90. Hoy convive con el techno en muchas salas y festivales, y en Tecno World Events etiquetamos ambos géneros para que puedas filtrar por el que prefieras.",
    },
    {
      question: "¿Qué diferencia hay entre techno y makina?",
      answer:
        "El techno se caracteriza por patrones rítmicos repetitivos en torno a los 120-140 BPM y una producción más minimalista o industrial, mientras que la makina suele tener tempos más altos y melodías de sintetizador más marcadas. Muchos eventos programan ambos géneros en la misma noche, por lo que en cada ficha de evento indicamos las etiquetas de género concretas del line-up.",
    },
    {
      question:
        "¿Cómo consigo entradas para un evento de techno en Tecno World Events?",
      answer:
        "Cada ficha de evento incluye un botón de 'Comprar entradas' que enlaza directamente a la plataforma oficial de venta de la promotora o la sala. Nosotros no vendemos entradas ni gestionamos pagos: solo agregamos y enlazamos la información oficial.",
    },
    {
      question:
        "¿Puedo enviar mi propio evento de techno para que aparezca en la web?",
      answer:
        "En la web real las promotoras pueden dar de alta eventos desde /publicar. En esta demo el formulario solo valida los datos y no envía nada.",
    },
    {
      question: "¿Con qué frecuencia se actualiza la agenda de eventos?",
      answer:
        "En esta versión de demostración los eventos son ficticios y vienen incluidos con el código; sus fechas se desplazan solas para que siempre haya próximos eventos.",
    },
  ];

  return (
    <main className="min-h-screen bg-base pb-24 pt-20">
      <JsonLd data={buildFaqJsonLd(faqs)} />
      <PageBackdrop className="px-5 md:px-10">
        <div className="mx-auto max-w-3xl">
          <header className="mb-10">
            <p className="font-mono text-[10px] uppercase tracking-data text-accent-secondary">
              Ayuda
            </p>
            <h1 className="mt-2 font-display text-4xl tracking-tight max-[380px]:text-[2.15rem] md:text-6xl">
              PREGUNTAS FRECUENTES
            </h1>
            <p className="mt-3 max-w-xl font-body text-sm text-muted">
              Todo lo que necesitas saber sobre la agenda de techno y makina en
              España.
            </p>
          </header>

          <dl className="space-y-8">
            {faqs.map((faq) => (
              <div
                key={faq.question}
                className="ticket-stub border border-border-subtle bg-base/50 p-5 md:p-6"
              >
                <dt className="font-display text-xl tracking-tight md:text-2xl">
                  {faq.question}
                </dt>
                <dd className="mt-3 font-body text-sm leading-relaxed text-muted">
                  {faq.answer}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 flex flex-wrap gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-data text-accent-secondary">
            {cities.map((city) => (
              <Link
                key={city}
                href={cityToPath(city)}
                className="hover:text-accent hover:underline"
              >
                Techno en {city}
              </Link>
            ))}
          </div>
        </div>
      </PageBackdrop>
    </main>
  );
}
