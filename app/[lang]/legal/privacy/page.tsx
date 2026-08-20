import { clubInfo } from "@/lib/data/club-info";
import { Locale } from "@/lib/i18n-config";

type Props = { params: Promise<{ lang: Locale }> };

export default async function PrivacyPage({ params }: Props) {
  const { lang } = await params;

  const content =
    lang === "de"
      ? {
          title: "Datenschutzerklärung",
          description:
            "Was wir an personenbezogenen Daten erheben, wenn du ein Ticket kaufst, uns schreibst oder diese Seite besuchst, und was wir damit machen.",
          dataTitle: "Erhobene Daten",
          contactTitle: "Kontakt",
          items: [
            "Name und E-Mail, wenn du ein Ticket bestellst oder uns schreibst",
            "Zahlungsbestätigungen vom Zahlungsdienstleister",
            "Anonyme Nutzungsstatistiken der Website",
          ],
        }
      : {
          title: "Privacy Policy",
          description:
            "What personal data we collect when you buy a ticket, write to us, or visit this site, and what we do with it.",
          dataTitle: "Data We Collect",
          contactTitle: "Contact",
          items: [
            "Name and email when you order a ticket or write to us",
            "Payment confirmations from the payment provider",
            "Anonymous site usage statistics",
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
              {content.dataTitle}
            </h2>
            <ul className="space-y-2">
              {content.items.map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-white/60"></span>
                  <span className="text-neutral-300">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="mb-4 text-2xl font-semibold text-white">
              {content.contactTitle}
            </h2>
            <p className="text-neutral-300">
              <a
                href={`mailto:${clubInfo.email}`}
                className="text-white transition-colors hover:text-neutral-300"
              >
                {clubInfo.email}
              </a>
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
