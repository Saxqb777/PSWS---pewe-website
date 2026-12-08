/**
 * The day's stories are written up by a search of the web, which now and
 * then adds a word about how it found one ("(a jobs website, not one of the
 * papers you listed)"). Readers see only the news and the paper's name.
 */

/** A paper's or site's name alone: anything after it in brackets, a dash or a comma is dropped. */
export const paperName = (raw: string): string => raw.split(/\s*[([{—–]|\s+-\s+|,\s/)[0].trim().slice(0, 40);

/** A note about the search itself rather than the news: such a story is left out. */
export const SEARCH_TALK = /\b(you (listed|asked|gave|mentioned)|your list|search(ed)? results?|I (found|could|searched|was)|not one of the)\b/i;

/** True when a story reads as news, in its English headline and line. */
export const readsAsNews = (x: { headline: { en: string }; line: { en: string }; paper: string }): boolean =>
  !SEARCH_TALK.test(x.headline.en) && !SEARCH_TALK.test(x.line.en);
