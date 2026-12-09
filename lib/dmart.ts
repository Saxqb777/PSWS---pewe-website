/**
 * DMart's own prices for the everyday groceries, as DMart's website (DMart
 * Ready, Mumbai) shows them on its public grocery pages: the pack, DMart's
 * price and the MRP. Read every three days. Shared with the page (no server
 * code here). The site never names the store: it says "Supermarket, Mumbai",
 * and the store's own-brand packs show by their size only (packName).
 */

import type { MarketId } from "@/lib/market";

export interface DmartPick {
  id: MarketId;
  /** the DMart grocery page the item is on (allowed for reading in dmart.in/robots.txt) */
  page: string;
  /** which product to take, first match wins: the pack most families buy */
  want: RegExp[];
}

const P = "https://www.dmart.in/category/";

export const DMART_PICKS: DmartPick[] = [
  { id: "groundnut_oil", page: `${P}groceries/cooking-oil-aesc-cookingoil/groundnut-oil-aesc-groundnut-oilsc2`, want: [/^Dhara Filtered Groundnut Oil Pouch : 9\d\d g$/i, /Groundnut Oil.* : [89]\d\d (g|ml)$/i] },
  { id: "sunflower_oil", page: `${P}groceries/cooking-oil-aesc-cookingoil/sunflower-oil-aesc-sunflower-oilsc2`, want: [/^Fortune Sunlite Refined Sunflower Oil.* : [789]\d\d (g|ml)$/i, /Sunflower Oil.* : [789]\d\d (g|ml)$/i] },
  { id: "soybean_oil", page: `${P}groceries/cooking-oil-aesc-cookingoil/soyabean-oil-aesc-soyabean-oil`, want: [/Soyabean Oil.* : [789]\d\d (g|ml)$/i] },
  { id: "mustard_oil", page: `${P}groceries/cooking-oil-aesc-cookingoil/mustard-oil-aesc-mustard-oilsc2`, want: [/^Fortune Kachi Ghani Mustard Oil.* : 9\d\d (g|ml)$/i, /Mustard Oil.* : 9\d\d (g|ml)$/i] },
  { id: "coconut_oil", page: `${P}groceries/cooking-oil-aesc-cookingoil/other-oils-aesc-other-oilssc2`, want: [/Coconut Oil.* : [3-9]\d\d (g|ml)$/i, /Coconut Oil/i] },
  { id: "rice_kolam", page: `${P}groceries/rice---rice-products-aesc-riceandriceproducts4/kolam-rice-aesc-kolam-ricesc2`, want: [/^DMart Premia Wada Kolam Rice : 1 kg$/i, /Kolam.* : 1 kg$/i, /Kolam.* : 5 kg$/i] },
  { id: "rice_basmati", page: `${P}groceries/rice---rice-products-aesc-riceandriceproducts4/basmati-rice-aesc-basmati-ricesc2`, want: [/^DMart Premia Basmati Rice : 1 kg$/i, /^India Gate.*Basmati.* : 1 kg$/i, /Basmati.* : 1 kg$/i] },
  { id: "atta", page: `${P}groceries/flours-and-grains/atta-aesc-attasc2`, want: [/^Aashirvaad Superior MP Wheat Atta : 5 kg$/i, /Wheat Atta.* : 5 kg$/i, /Atta.* : 5 kg$/i] },
  { id: "toor_dal", page: `${P}groceries/dals-aesc-dals/tur-dal-aesc-tur-dalsc2`, want: [/^DMart Premia Tur Dal.* : 1 kg$/i, /T(u|oo)r Dal.* : 1 kg$/i] },
  { id: "chana_dal", page: `${P}groceries/dals-aesc-dals/chana-dal-aesc-chana-dalsc2`, want: [/^DMart Premia Chana Dal : 1 kg$/i, /Chana Dal.* : 1 kg$/i] },
  { id: "moong_dal", page: `${P}groceries/dals-aesc-dals/moong-dal-aesc-moong-dalsc2`, want: [/^DMart Premia Moong Dal : 1 kg$/i, /Moong Dal.* : 1 kg$/i] },
  { id: "sugar", page: `${P}groceries/salt---sugar---jaggery-aesc-saltsugarjaggery4/sugar-aesc-sugar-sc2n`, want: [/^DMart Premia Sugar : 1 kg$/i, /^(?!.*(brown|pithi|organic)).*Sugar : 1 kg$/i] },
  { id: "jaggery", page: `${P}groceries/salt---sugar---jaggery-aesc-saltsugarjaggery4/jaggery-aesc-jaggery-sc2n`, want: [/^(?!.*(powder|cube)).*Jaggery : (9\d\d g|1 kg)$/i, /^(?!.*(powder|cube)).*Jaggery/i] },
  { id: "tea", page: `${P}dairy-and-beverages/hot-beverages/tea-sc2`, want: [/^Tata Tea Premium.* : 500 g$/i, /^Society Tea : 500 g$/i, /^Wagh Bakri.* : 500 g$/i, /Tea.* : 500 g$/i] },
  { id: "besan", page: `${P}groceries/flours-and-grains/besan-221502--1`, want: [/^DMart Premia Besan : 1 kg$/i, /Besan.* : 1 kg$/i, /Besan/i] },
  { id: "poha", page: `${P}groceries/rice-products-235502--1/poha-aesc-pohasc2`, want: [/^DMart Premia Poha Jada : 1 kg$/i, /Poha.* : 1 kg$/i, /Poha.* : 500 g$/i] },
];

export const DMART_ITEMS: MarketId[] = DMART_PICKS.map((x) => x.id);

export interface DmartItem {
  /** the product as DMart names it: brand and pack */
  product: string;
  /** DMart's price, rupees */
  price: number;
  /** the printed MRP, rupees */
  mrp: number | null;
  /** the DMart page it was read from */
  url: string;
}

export interface DmartPrices {
  checked_on: string;
  items: Partial<Record<MarketId, DmartItem>>;
  /** each item's price at the read before, for the ▲ and ▼ beside today's */
  prev?: Partial<Record<MarketId, number>>;
}

/** How much is in a pack, from DMart's name ("… : 910 g", "… : 4.55 kg", "… 1 L"), in kg or litres. */
export function packQty(name: string): number | null {
  const m = name.match(/([\d.]+)\s*(kg|g|ml|l|ltr|litre)\b\s*$/i);
  if (!m) return null;
  const n = Number(m[1]);
  if (!(n > 0)) return null;
  const u = m[2].toLowerCase();
  return u === "g" || u === "ml" ? n / 1000 : n;
}

/** What the page shows for a pack: another brand by its name, the store's own brand by its size only ("1 kg"). */
export function packName(name: string): string {
  const own = /\bd\s*-?\s*mart\b/i.test(name);
  if (!own) return name;
  const size = name.match(/([\d.]+\s*(kg|g|ml|l|ltr|litre))\s*$/i)?.[1];
  return size ?? "";
}
