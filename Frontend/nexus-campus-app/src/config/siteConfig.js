import defaultSiteConfig from './siteConfig.json'
import { validateSiteConfig } from './siteConfigValidation.js'

export { defaultSiteConfig }

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function mergeItems(defaultItems, overrides, mergeItem = (defaults, item) => ({ ...defaults, ...item })) {
  if (!Array.isArray(overrides)) return defaultItems
  return overrides.map((item, index) => mergeItem(defaultItems[index] ?? {}, item))
}

export function mergeSiteConfig(overrides) {
  if (!isRecord(overrides)) {
    return defaultSiteConfig
  }

  const merged = {
    brand: {
      ...defaultSiteConfig.brand,
      ...(isRecord(overrides.brand) ? overrides.brand : {}),
    },
    navbar: {
      ...defaultSiteConfig.navbar,
      ...(isRecord(overrides.navbar) ? overrides.navbar : {}),
      links: mergeItems(defaultSiteConfig.navbar.links, overrides.navbar?.links),
    },
    footer: {
      ...defaultSiteConfig.footer,
      ...(isRecord(overrides.footer) ? overrides.footer : {}),
      links: mergeItems(defaultSiteConfig.footer.links, overrides.footer?.links),
    },
    landing: {
      hero: {
        ...defaultSiteConfig.landing.hero,
        ...(isRecord(overrides.landing?.hero) ? overrides.landing.hero : {}),
        primaryAction: {
          ...defaultSiteConfig.landing.hero.primaryAction,
          ...(isRecord(overrides.landing?.hero?.primaryAction) ? overrides.landing.hero.primaryAction : {}),
        },
        secondaryAction: {
          ...defaultSiteConfig.landing.hero.secondaryAction,
          ...(isRecord(overrides.landing?.hero?.secondaryAction) ? overrides.landing.hero.secondaryAction : {}),
        },
        slides: mergeItems(defaultSiteConfig.landing.hero.slides, overrides.landing?.hero?.slides),
      },
      about: {
        ...defaultSiteConfig.landing.about,
        ...(isRecord(overrides.landing?.about) ? overrides.landing.about : {}),
        roles: mergeItems(defaultSiteConfig.landing.about.roles, overrides.landing?.about?.roles),
      },
      features: {
        ...defaultSiteConfig.landing.features,
        ...(isRecord(overrides.landing?.features) ? overrides.landing.features : {}),
        portals: mergeItems(
          defaultSiteConfig.landing.features.portals,
          overrides.landing?.features?.portals,
          (defaults, portal) => ({
            ...defaults,
            ...portal,
            features: Array.isArray(portal?.features) ? portal.features : defaults.features,
          }),
        ),
      },
      whyUs: {
        ...defaultSiteConfig.landing.whyUs,
        ...(isRecord(overrides.landing?.whyUs) ? overrides.landing.whyUs : {}),
        reasons: mergeItems(defaultSiteConfig.landing.whyUs.reasons, overrides.landing?.whyUs?.reasons),
      },
      payment: {
        ...defaultSiteConfig.landing.payment,
        ...(isRecord(overrides.landing?.payment) ? overrides.landing.payment : {}),
        action: {
          ...defaultSiteConfig.landing.payment.action,
          ...(isRecord(overrides.landing?.payment?.action) ? overrides.landing.payment.action : {}),
        },
        steps: mergeItems(defaultSiteConfig.landing.payment.steps, overrides.landing?.payment?.steps),
      },
    },
    contact: {
      ...defaultSiteConfig.contact,
      ...(isRecord(overrides.contact) ? overrides.contact : {}),
      supportCard: {
        ...defaultSiteConfig.contact.supportCard,
        ...(isRecord(overrides.contact?.supportCard) ? overrides.contact.supportCard : {}),
      },
    },
    faq: {
      ...defaultSiteConfig.faq,
      ...(isRecord(overrides.faq) ? overrides.faq : {}),
      items: mergeItems(defaultSiteConfig.faq.items, overrides.faq?.items),
    },
    privacy: {
      ...defaultSiteConfig.privacy,
      ...(isRecord(overrides.privacy) ? overrides.privacy : {}),
      sections: mergeItems(defaultSiteConfig.privacy.sections, overrides.privacy?.sections),
    },
  }

  return validateSiteConfig(merged).length === 0 ? merged : defaultSiteConfig
}
