/*
 * Everything that makes this journey belong to one brand rather than another.
 *
 * Together with `journey.ts` (the chapters themselves), this is the whole
 * surface an author edits to point the site at a different shop: the wordmark,
 * where it trades, the tab title. Nothing else in `src/` names the brand.
 */

export const BRAND = {
  /** Split so the wordmark can style the two halves differently. */
  name: 'ben_sport',
  suffix: '243',
  /** Sits opposite the wordmark in the masthead. */
  place: 'Kinshasa · RDC',
  /** Browser tab and search results. */
  title: 'ben_sport 243 — Le voyage',
  description:
    'ben_sport 243 — un voyage en six chapitres, du ciel de Kinshasa à la maille du maillot.',
} as const
