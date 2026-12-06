/**
 * Copy for one language. Inline markup allowed in all strings:
 *   **bold**, `code`, [label](#page-id) for site pages, [label](https://…) for external links.
 */

export interface Table {
  head: string[];
  rows: string[][];
  /** small print under the table */
  note?: string;
}

export interface Block {
  h?: string;
  p?: string[];
  ul?: string[];
  ol?: string[];
  table?: Table;
  code?: string;
}

export interface PageCopy {
  /** <title> without the site suffix */
  title: string;
  description: string;
  h1: string;
  lead: string;
  /** short name for menus, cards and breadcrumbs */
  nav: string;
  body?: Block[];
  faq?: Array<[string, string]>;
}

export interface LegalCopy {
  privacyLead: string;
  privacy: Block[];
  imprintLead: string;
  contact: string;
  note?: string;
  updated: string;
}
