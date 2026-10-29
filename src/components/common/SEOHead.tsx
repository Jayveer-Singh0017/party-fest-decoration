import { useEffect } from 'react';
import { BUSINESS_CONFIG } from '../../config/businessConfig';

interface SEOHeadProps {
  title?: string;
  description?: string;
  canonicalUrl?: string;
  ogImage?: string;
  productSchema?: {
    name: string;
    description: string;
    image: string;
    price: number;
    currency: string;
    availability: string;
  };
}

export const SEOHead: React.FC<SEOHeadProps> = ({
  title,
  description,
  canonicalUrl,
  ogImage = '/images/hero-balloon.jpg',
  productSchema,
}) => {
  const fullTitle = title
    ? `${title} | ${BUSINESS_CONFIG.businessName}`
    : `${BUSINESS_CONFIG.businessName} | Premium Balloon Decoration & Event Booking`;

  const metaDesc =
    description ||
    'Book premium balloon decoration and bespoke celebration setups for birthdays, anniversaries, baby showers, romantic canopy surprises, and corporate events across Delhi NCR.';

  useEffect(() => {
    document.title = fullTitle;

    // Update meta description
    let metaDescriptionEl = document.querySelector('meta[name="description"]');
    if (!metaDescriptionEl) {
      metaDescriptionEl = document.createElement('meta');
      metaDescriptionEl.setAttribute('name', 'description');
      document.head.appendChild(metaDescriptionEl);
    }
    metaDescriptionEl.setAttribute('content', metaDesc);

    // Update OpenGraph tags
    const setMetaTag = (property: string, content: string) => {
      let el = document.querySelector(`meta[property="${property}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute('property', property);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMetaTag('og:title', fullTitle);
    setMetaTag('og:description', metaDesc);
    setMetaTag('og:image', window.location.origin + ogImage);
    setMetaTag('og:type', productSchema ? 'product' : 'website');

    // JSON-LD structured data
    let scriptTag = document.getElementById('json-ld-schema');
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = 'json-ld-schema';
      scriptTag.setAttribute('type', 'application/ld+json');
      document.head.appendChild(scriptTag);
    }

    if (productSchema) {
      const schemaData = {
        '@context': 'https://schema.org/',
        '@type': 'Product',
        name: productSchema.name,
        image: [window.location.origin + productSchema.image],
        description: productSchema.description,
        offers: {
          '@type': 'Offer',
          url: window.location.href,
          priceCurrency: productSchema.currency,
          price: productSchema.price,
          availability: productSchema.availability,
        },
      };
      scriptTag.textContent = JSON.stringify(schemaData);
    } else {
      const localBusinessSchema = {
        '@context': 'https://schema.org',
        '@type': 'EventVenue',
        name: BUSINESS_CONFIG.businessName,
        image: window.location.origin + '/images/hero-balloon.jpg',
        telephone: BUSINESS_CONFIG.phone,
        email: BUSINESS_CONFIG.email,
        address: {
          '@type': 'PostalAddress',
          streetAddress: BUSINESS_CONFIG.registeredAddress,
          addressLocality: 'New Delhi',
          addressRegion: 'DL',
          postalCode: '110049',
          addressCountry: 'IN',
        },
        priceRange: '₹₹',
        openingHours: 'Mo,Tu,We,Th,Fr,Sa,Su 09:00-21:00',
      };
      scriptTag.textContent = JSON.stringify(localBusinessSchema);
    }
  }, [fullTitle, metaDesc, ogImage, productSchema, canonicalUrl]);

  return null;
};
