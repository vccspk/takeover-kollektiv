import { Locale } from "@/lib/i18n-config";

type Props = { params: Promise<{ lang: Locale }> };

export default async function TermsPage({ params }: Props) {
  const { lang } = await params;

  const content =
    lang === "de"
      ? {
          title: "Allgemeine Geschäftsbedingungen",
          description:
            "Mit dem Kauf eines Tickets akzeptierst du unsere Regeln vor Ort, die Einlassbestimmungen und den Verhaltenskodex.",
          rulesTitle: "Regeln vor Ort",
          refundsTitle: "Rückerstattungen",
          refundsText:
            "Tickets sind nicht erstattungsfähig, außer der Rave fällt aus oder wird verschoben.",
          rules: [
            "Respektiere die Crowd und die Crew",
            "Keine Belästigung, kein Rassismus, keine Diskriminierung",
            "Anweisungen des Sicherheitspersonals folgen",
          ],
        }
      : {
          title: "Terms & Conditions",
          description:
            "Buying a ticket means you accept our floor rules, door policy, and code of conduct.",
          rulesTitle: "Floor Rules",
          refundsTitle: "Refunds",
          refundsText:
            "Tickets are non-refundable unless the rave is canceled or moved.",
          rules: [
            "Respect the crowd and the crew",
            "No harassment, no racism, no discrimination",
            "Follow security instructions",
          ],
        };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <article className="prose prose-invert prose-neutral max-w-none">
        <div className="mb-8 text-center">
          <h1 className="mb-4 text-4xl font-bold tracking-tight">
            {content.title}
          </h1>
          <p className="text-lg text-neutral-300">{content.description}</p>
        </div>

        <div className="space-y-8">
          <section>
            <h2 className="mb-4 text-2xl font-semibold text-white">
              {content.rulesTitle}
            </h2>
            <ul className="space-y-2">
              {content.rules.map((rule, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-white/60"></span>
                  <span className="text-neutral-300">{rule}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="mb-4 text-2xl font-semibold text-white">
              {content.refundsTitle}
            </h2>
            <p className="text-neutral-300">{content.refundsText}</p>
          </section>
        </div>
      </article>
    </div>
  );
}
