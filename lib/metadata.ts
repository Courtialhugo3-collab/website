import { siteConfig } from "./site-config";

/**
 * Détecte les valeurs placeholder ("TODO …") de site-config.ts :
 * on ne les publie pas dans le JSON-LD (Google pénalise les données
 * factices/incohérentes). Dès que le propriétaire renseigne la vraie
 * valeur dans lib/site-config.ts, le champ réapparaît automatiquement.
 */
function isPlaceholder(value: string | undefined): boolean {
  return !value || /todo/i.test(value);
}

export function localBusinessJsonLd() {
  const address = {
    "@type": "PostalAddress",
    streetAddress: siteConfig.address.streetAddress,
    addressLocality: siteConfig.address.addressLocality,
    postalCode: siteConfig.address.postalCode,
    addressRegion: siteConfig.address.addressRegion,
    addressCountry: siteConfig.address.addressCountry,
  };
  const hasRealAddress = Object.values(siteConfig.address).every(
    (v) => !isPlaceholder(v)
  );

  const socialUrls = [siteConfig.social.facebook, siteConfig.social.instagram].filter(
    (url) => !isPlaceholder(url) && !/^https:\/\/(www\.)?(facebook|instagram)\.com\/?$/.test(url)
  );

  return {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    "@id": `${siteConfig.url}/#entreprise`,
    name: siteConfig.name,
    description: siteConfig.description,
    url: siteConfig.url,
    image: `${siteConfig.url}/images/hero.jpg`,
    telephone: siteConfig.phone,
    email: siteConfig.email,
    priceRange: "€€",
    currenciesAccepted: "EUR",
    // Adresse postale : omise tant que site-config.ts contient des TODO
    // (bloquant propriétaire — voir README > "À faire avant mise en ligne").
    ...(hasRealAddress ? { address } : {}),
    areaServed: {
      "@type": "AdministrativeArea",
      name: siteConfig.areaServed,
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: siteConfig.phone,
      email: siteConfig.email,
      areaServed: siteConfig.areaServed,
      availableLanguage: "French",
    },
    // Réseaux sociaux : omis tant que les URLs sont des placeholders.
    ...(socialUrls.length > 0 ? { sameAs: socialUrls } : {}),
    // SIRET : à ajouter ici (ex. via "identifier") une fois renseigné
    // dans site-config.ts — ne pas publier de valeur factice.
  };
}
