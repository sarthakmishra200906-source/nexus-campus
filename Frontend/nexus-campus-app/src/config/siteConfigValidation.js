function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function validateText(errors, path, value, maxLength, required = true) {
  if (typeof value !== 'string') {
    errors.push(`${path} must be text.`)
    return
  }

  if (required && !value.trim()) {
    errors.push(`${path} is required.`)
  }

  if (value.length > maxLength) {
    errors.push(`${path} must be ${maxLength} characters or fewer.`)
  }
}

function validatePageHeading(errors, path, page) {
  if (!isRecord(page)) {
    errors.push(`${path} must be an object.`)
    return false
  }

  validateText(errors, `${path}.eyebrow`, page.eyebrow, 80)
  validateText(errors, `${path}.title`, page.title, 120)
  return true
}

function validateList(errors, path, value, minimum, maximum, validateItem) {
  if (!Array.isArray(value) || value.length < minimum || value.length > maximum) {
    errors.push(`${path} must contain between ${minimum} and ${maximum} items.`)
    return
  }

  value.forEach((item, index) => validateItem(errors, `${path}[${index}]`, item))
}

function validateInternalPath(errors, path, value) {
  validateText(errors, path, value, 240)
  if (
    typeof value === 'string'
    && (!value.startsWith('/') || value.startsWith('//') || /[\\\s]/.test(value))
  ) {
    errors.push(`${path} must be an internal path beginning with a single slash.`)
  }
}

function validateAction(errors, path, action) {
  if (!isRecord(action)) {
    errors.push(`${path} must be an object.`)
    return
  }

  validateText(errors, `${path}.label`, action.label, 80)
  validateInternalPath(errors, `${path}.to`, action.to)
}

export function validateSiteConfig(config) {
  const errors = []

  if (!isRecord(config)) {
    return ['Site config must be an object.']
  }

  if (!isRecord(config.brand)) {
    errors.push('brand must be an object.')
  } else {
    validateText(errors, 'brand.first', config.brand.first, 60)
    validateText(errors, 'brand.second', config.brand.second, 60)
  }

  if (!isRecord(config.navbar)) {
    errors.push('navbar must be an object.')
  } else {
    validateList(errors, 'navbar.links', config.navbar.links, 0, 12, (listErrors, path, link) => {
      if (!isRecord(link)) {
        listErrors.push(`${path} must be an object.`)
        return
      }
      validateText(listErrors, `${path}.label`, link.label, 80)
      validateInternalPath(listErrors, `${path}.to`, link.to)
    })
  }

  if (!isRecord(config.footer)) {
    errors.push('footer must be an object.')
  } else {
    validateText(errors, 'footer.tagline', config.footer.tagline, 300)
    validateText(errors, 'footer.copyrightText', config.footer.copyrightText, 160)
    validateList(errors, 'footer.links', config.footer.links, 0, 20, (listErrors, path, link) => {
      if (!isRecord(link)) {
        listErrors.push(`${path} must be an object.`)
        return
      }
      validateText(listErrors, `${path}.label`, link.label, 80)
      validateInternalPath(listErrors, `${path}.href`, link.href)
    })
  }

  if (!isRecord(config.landing)) {
    errors.push('landing must be an object.')
  } else {
    const { hero, about, features, whyUs, payment } = config.landing
    if (!isRecord(hero)) {
      errors.push('landing.hero must be an object.')
    } else {
      validateText(errors, 'landing.hero.eyebrow', hero.eyebrow, 80)
      validateAction(errors, 'landing.hero.primaryAction', hero.primaryAction)
      validateAction(errors, 'landing.hero.secondaryAction', hero.secondaryAction)
      validateList(errors, 'landing.hero.slides', hero.slides, 1, 8, (listErrors, path, slide) => {
        if (!isRecord(slide)) {
          listErrors.push(`${path} must be an object.`)
          return
        }
        validateText(listErrors, `${path}.id`, slide.id, 80)
        validateText(listErrors, `${path}.title`, slide.title, 160)
        validateText(listErrors, `${path}.description`, slide.description, 2000)
        validateText(listErrors, `${path}.alt`, slide.alt, 300, false)
        if (typeof slide.interval !== 'number' || slide.interval < 1000 || slide.interval > 30000) {
          listErrors.push(`${path}.interval must be between 1000 and 30000 milliseconds.`)
        }
      })
    }

    if (!isRecord(payment)) {
      errors.push('landing.payment must be an object.')
    } else {
      validateText(errors, 'landing.payment.eyebrow', payment.eyebrow, 80)
      validateText(errors, 'landing.payment.title', payment.title, 160)
      validateText(errors, 'landing.payment.description', payment.description, 2000)
      validateText(errors, 'landing.payment.note', payment.note, 500)
      validateAction(errors, 'landing.payment.action', payment.action)
      validateList(errors, 'landing.payment.steps', payment.steps, 1, 6, (listErrors, path, step) => {
        if (!isRecord(step)) {
          listErrors.push(`${path} must be an object.`)
          return
        }
        validateText(listErrors, `${path}.id`, step.id, 80)
        validateText(listErrors, `${path}.title`, step.title, 160)
        validateText(listErrors, `${path}.description`, step.description, 1000)
      })
    }

    if (!isRecord(about)) {
      errors.push('landing.about must be an object.')
    } else {
      validateText(errors, 'landing.about.eyebrow', about.eyebrow, 80)
      validateText(errors, 'landing.about.title', about.title, 160)
      validateText(errors, 'landing.about.description', about.description, 2000)
      validateText(errors, 'landing.about.rolesHeading', about.rolesHeading, 120)
      validateList(errors, 'landing.about.roles', about.roles, 1, 12, (listErrors, path, role) => {
        if (!isRecord(role)) {
          listErrors.push(`${path} must be an object.`)
          return
        }
        validateText(listErrors, `${path}.name`, role.name, 100)
        validateText(listErrors, `${path}.description`, role.description, 500)
      })
    }

    if (!isRecord(features)) {
      errors.push('landing.features must be an object.')
    } else {
      validateText(errors, 'landing.features.eyebrow', features.eyebrow, 80)
      validateText(errors, 'landing.features.title', features.title, 160)
      validateText(errors, 'landing.features.description', features.description, 2000)
      validateList(errors, 'landing.features.portals', features.portals, 1, 12, (listErrors, path, portal) => {
        if (!isRecord(portal)) {
          listErrors.push(`${path} must be an object.`)
          return
        }
        validateText(listErrors, `${path}.id`, portal.id, 80)
        validateText(listErrors, `${path}.initials`, portal.initials, 8)
        validateText(listErrors, `${path}.role`, portal.role, 100)
        validateText(listErrors, `${path}.title`, portal.title, 160)
        validateText(listErrors, `${path}.description`, portal.description, 1000)
        validateList(listErrors, `${path}.features`, portal.features, 1, 12, (featureErrors, featurePath, feature) => {
          validateText(featureErrors, featurePath, feature, 180)
        })
      })
    }

    if (!isRecord(whyUs)) {
      errors.push('landing.whyUs must be an object.')
    } else {
      validateText(errors, 'landing.whyUs.eyebrow', whyUs.eyebrow, 80)
      validateText(errors, 'landing.whyUs.title', whyUs.title, 160)
      validateText(errors, 'landing.whyUs.description', whyUs.description, 2000)
      validateList(errors, 'landing.whyUs.reasons', whyUs.reasons, 1, 12, (listErrors, path, reason) => {
        if (!isRecord(reason)) {
          listErrors.push(`${path} must be an object.`)
          return
        }
        validateText(listErrors, `${path}.id`, reason.id, 80)
        validateText(listErrors, `${path}.title`, reason.title, 160)
        validateText(listErrors, `${path}.description`, reason.description, 1000)
      })
    }
  }

  if (validatePageHeading(errors, 'contact', config.contact)) {
    validateText(errors, 'contact.intro', config.contact.intro, 2000)
    if (!isRecord(config.contact.supportCard)) {
      errors.push('contact.supportCard must be an object.')
    } else {
      validateText(errors, 'contact.supportCard.eyebrow', config.contact.supportCard.eyebrow, 80)
      validateText(errors, 'contact.supportCard.title', config.contact.supportCard.title, 160)
      validateText(errors, 'contact.supportCard.description', config.contact.supportCard.description, 2000)
    }
  }

  if (validatePageHeading(errors, 'faq', config.faq)) {
    validateText(errors, 'faq.intro', config.faq.intro, 2000, false)
    if (!Array.isArray(config.faq.items) || config.faq.items.length < 1 || config.faq.items.length > 50) {
      errors.push('faq.items must contain between 1 and 50 questions.')
    } else {
      config.faq.items.forEach((item, index) => {
        const path = `faq.items[${index}]`
        if (!isRecord(item)) {
          errors.push(`${path} must be an object.`)
          return
        }
        validateText(errors, `${path}.question`, item.question, 180)
        validateText(errors, `${path}.answer`, item.answer, 2000)
      })
    }
  }

  if (validatePageHeading(errors, 'privacy', config.privacy)) {
    validateText(errors, 'privacy.intro', config.privacy.intro, 3000)
    if (!Array.isArray(config.privacy.sections) || config.privacy.sections.length < 1 || config.privacy.sections.length > 40) {
      errors.push('privacy.sections must contain between 1 and 40 sections.')
    } else {
      config.privacy.sections.forEach((section, index) => {
        const path = `privacy.sections[${index}]`
        if (!isRecord(section)) {
          errors.push(`${path} must be an object.`)
          return
        }
        validateText(errors, `${path}.heading`, section.heading, 180)
        validateText(errors, `${path}.body`, section.body, 5000)
      })
    }
  }

  return errors
}
