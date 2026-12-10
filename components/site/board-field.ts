import { DEATH_WORDS, DEGREES, DIRECTORY, WORK_KINDS, deathWords } from "@/lib/board";
import type { Lang } from "@/lib/lang";
import { BOARD } from "@/lib/i18n/board";
import { BOARD_FORM } from "@/lib/i18n/board-form";
import { DIRECTORY_IN } from "@/lib/i18n/directory";
import type { DirectoryKind } from "@/lib/board";
import type { Post } from "@/lib/erp/board";

/* kept apart from the post card (and its styles), so the front page can use it alone */

/** What a post's field says, in words: a graduate's degree or a directory number's kind, else as typed. */
export function fieldText(p: Pick<Post, "kind" | "field"> & { words?: Post["words"] }, lang: Lang = "en"): string | null {
  if (!p.field) return null;
  const c = BOARD[lang].card;
  if (p.kind === "graduate") return p.field in DEGREES ? BOARD_FORM[lang].degrees[p.field as keyof typeof DEGREES] : p.field;
  if (p.kind === "directory") return p.field in DIRECTORY ? DIRECTORY_IN[lang][p.field as DirectoryKind] : p.field;
  if (p.kind === "death") return `${DEATH_WORDS[deathWords(p.words)].funeral[lang]}: ${p.field}`;
  if (p.kind === "marriage" || p.kind === "function" || p.kind === "lost" || p.kind === "ration" || p.kind === "licence") return `${c.where}: ${p.field}`;
  if (p.kind === "tournament") return `${c.ground}: ${p.field}`;
  if (p.kind === "scheme") return `${c.apply}: ${p.field}`;
  if (p.kind === "blood") return `${c.bloodGroup}: ${p.field}`;
  if (p.kind === "work") return p.field in WORK_KINDS ? BOARD_FORM[lang].workKinds[p.field as keyof typeof WORK_KINDS] : p.field;
  return p.field;
}
