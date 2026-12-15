import type { Lang } from "@/lib/lang";
import type { ShippingMoreWords } from "./types";
import { en } from "./en";
import { hn } from "./hn";
import { hi } from "./hi";
import { mr } from "./mr";
import { ur } from "./ur";
import { ar } from "./ar";

export { GLOSSARY, type GlossaryGroup, type ShippingMoreWords } from "./types";

export const SHIPPING_MORE: Record<Lang, ShippingMoreWords> = { en, hn, hi, mr, ur, ar };
