import { clubInfo } from "@/lib/data/club-info";
import type { Graph } from "schema-dts";

export default function JsonLdMainPage() {
  const collectiveData: Graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${clubInfo.website}/#organization`,
        name: clubInfo.name,
        alternateName: `${clubInfo.name} ${clubInfo.descriptor}`,
        description:
          "Rave-Kollektiv aus Aschaffenburg. Underground Raves, Techno-Events und DJ-Sets an wechselnden Orten in ganz Deutschland.",
        url: clubInfo.website,
        logo: {
          "@type": "ImageObject",
          url: `${clubInfo.website}/imgs/icons/logo.png`,
          width: { "@type": "QuantitativeValue", value: 300, unitText: "px" },
          height: { "@type": "QuantitativeValue", value: 300, unitText: "px" },
        },
        image: [`${clubInfo.website}/imgs/icons/logo.png`],
        address: {
          "@type": "PostalAddress",
          streetAddress: clubInfo.address.street,
          addressLocality: clubInfo.address.city,
          addressRegion: clubInfo.address.region,
          postalCode: clubInfo.address.postalCode,
          addressCountry: "DE",
        },
        contactPoint: {
          "@type": "ContactPoint",
          telephone: clubInfo.phone,
          email: clubInfo.email,
          contactType: "booking",
          availableLanguage: ["German", "English"],
          areaServed: "DE",
        },
        telephone: clubInfo.phone,
        email: clubInfo.email,
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Rave & Event Services",
          itemListElement: [
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "Ticketed Raves & Events",
              },
            },
            {
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: "Private Rave & Event Production",
              },
            },
          ],
        },
        sameAs: [
          clubInfo.socialMedia.instagram,
          clubInfo.socialMedia.tiktok,
          clubInfo.socialMedia.linktree,
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${clubInfo.website}/#website`,
        url: clubInfo.website,
        name: clubInfo.name,
        description:
          "Offizielle Website des Takeover Kollektiv in Aschaffenburg",
        publisher: {
          "@id": `${clubInfo.website}/#organization`,
        },
        inLanguage: "de-DE, en-US",
        potentialAction: [
          {
            "@type": "ViewAction",
            name: "Browse Events",
            target: {
              "@type": "EntryPoint",
              urlTemplate: `${clubInfo.website}/events`,
            },
          },
          {
            "@type": "ViewAction",
            name: "Read News",
            target: {
              "@type": "EntryPoint",
              urlTemplate: `${clubInfo.website}/news`,
            },
          },
          {
            "@type": "ViewAction",
            name: "View Gallery",
            target: {
              "@type": "EntryPoint",
              urlTemplate: `${clubInfo.website}/gallery`,
            },
          },
          {
            "@type": "ViewAction",
            name: "About the Collective",
            target: {
              "@type": "EntryPoint",
              urlTemplate: `${clubInfo.website}/about`,
            },
          },
          {
            "@type": "ViewAction",
            name: "FAQ",
            target: {
              "@type": "EntryPoint",
              urlTemplate: `${clubInfo.website}/faq`,
            },
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${clubInfo.website}/#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Startseite",
            item: clubInfo.website,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Events",
            item: `${clubInfo.website}/events`,
          },
        ],
      },
    ],
  };
  return (
    <>
      <script
        id="structured-data-organization"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectiveData) }}
      />
    </>
  );
}
