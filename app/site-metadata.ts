/**
 * Single source for the site-wide name, description, and audience.
 * The root layout, the home page, and the JSON-LD blocks all read from
 * here so the grade-level claim can never drift between pages.
 */
export const SITE_NAME = 'Hide Zero Cards'

export const SITE_TITLE = 'Hide Zero Cards | Place value tool for grades 3 and 4'

export const SITE_DESCRIPTION =
  'Hide Zero Cards is a free place-value tool for grades 3 and 4. Roll a number, hide the zero cards, and pull cards apart to see what each digit is worth.'

/** The one audience definition, reused verbatim in every JSON-LD block. */
export const SITE_AUDIENCE = {
  '@type': 'EducationalAudience',
  educationalRole: ['teacher', 'student'],
  audienceType: 'Elementary school students in grades 3 and 4',
} as const
