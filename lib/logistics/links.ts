/**
 * The official starting points from the Master Knowledge Guide's Appendix E,
 * the shipping lines' own sites, and the trade research sites. The guide marks
 * them "verification pending": each is the organisation's own address, opened
 * in a new tab, and never fetched by this site.
 */

export interface Official {
  /** what the page shows */
  name: string;
  url: string;
  /** the short form a topic's text uses for it, matched as a whole word */
  key?: string;
}

const o = (name: string, url: string, key?: string): Official => ({ name, url, key });

export type LinkGroup = "intl" | "uae" | "gcc" | "eu" | "india" | "indonesia" | "na" | "australia" | "asia" | "africa";

export const OFFICIAL: Record<LinkGroup, Official[]> = {
  intl: [
    o("World Customs Organization", "https://www.wcoomd.org/", "WCO"),
    o("World Trade Organization", "https://www.wto.org/", "WTO"),
    o("WTO Regional Trade Agreements database", "https://rtais.wto.org/"),
    o("International Maritime Organization", "https://www.imo.org/", "IMO"),
    o("International Chamber of Commerce", "https://iccwbo.org/", "ICC"),
    o("IATA", "https://www.iata.org/", "IATA"),
    o("ICAO", "https://www.icao.int/", "ICAO"),
    o("FIATA", "https://fiata.org/", "FIATA"),
    o("IRU", "https://www.iru.org/", "IRU"),
    o("ISO", "https://www.iso.org/"),
    o("UNCTAD", "https://unctad.org/", "UNCTAD"),
    o("IPPC (plant health)", "https://www.ippc.int/", "IPPC"),
    o("CITES", "https://cites.org/", "CITES"),
    o("DCSA (digital shipping)", "https://dcsa.org/", "DCSA"),
    o("BIMCO", "https://www.bimco.org/", "BIMCO"),
    o("Smart Freight Centre (GLEC)", "https://www.smartfreightcentre.org/", "GLEC"),
    o("International Trade Centre", "https://www.intracen.org/"),
    o("Codex Alimentarius (FAO/WHO)", "https://www.fao.org/fao-who-codexalimentarius/"),
  ],
  uae: [
    o("UAE government portal", "https://u.ae/"),
    o("ICP (identity, citizenship, customs and port security)", "https://icp.gov.ae/", "ICP"),
    o("Dubai Customs", "https://www.dubaicustoms.gov.ae/", "Dubai Customs"),
    o("Dubai Trade", "https://www.dubaitrade.ae/", "Dubai Trade"),
    o("Abu Dhabi Customs", "https://www.adcustoms.gov.ae/"),
    o("ATLP (Abu Dhabi trade platform)", "https://www.atlp.ae/", "ATLP"),
    o("TAMM (Abu Dhabi services)", "https://www.tamm.abudhabi/", "TAMM"),
    o("Federal Tax Authority", "https://tax.gov.ae/"),
    o("MOIAT (industry and technology)", "https://moiat.gov.ae/", "MOIAT"),
    o("MOCCAE (climate change and environment)", "https://www.moccae.gov.ae/", "MOCCAE"),
    o("ADAFSA (Abu Dhabi food safety)", "https://www.adafsa.gov.ae/", "ADAFSA"),
    o("Dubai Municipality", "https://www.dm.gov.ae/", "Dubai Municipality"),
    o("MoFA (foreign affairs, attestation)", "https://www.mofa.gov.ae/", "MoFA"),
    o("Emirates Drug Establishment", "https://www.ede.gov.ae/", "EDE"),
    o("TDRA (telecom and digital government)", "https://tdra.gov.ae/", "TDRA"),
  ],
  gcc: [
    o("ZATCA (Saudi zakat, tax and customs)", "https://zatca.gov.sa/", "ZATCA"),
    o("FASAH (Saudi trade platform)", "https://www.fasah.sa/", "FASAH"),
    o("SABER (Saudi product conformity)", "https://saber.sa/", "SABER"),
    o("SASO (Saudi standards)", "https://www.saso.gov.sa/", "SASO"),
    o("SFDA (Saudi food and drug)", "https://www.sfda.gov.sa/", "SFDA"),
    o("MAWANI (Saudi ports)", "https://mawani.gov.sa/", "MAWANI"),
    o("Oman customs", "https://www.customs.gov.om/", "Bayan"),
    o("Qatar customs", "https://www.customs.gov.qa/", "Al Nadeeb"),
    o("Kuwait customs", "https://www.customs.gov.kw/"),
    o("Bahrain government portal", "https://www.bahrain.bh/", "OFOQ"),
  ],
  eu: [
    o("EU taxation and customs", "https://taxation-customs.ec.europa.eu/", "European Commission"),
    o("EU Access2Markets", "https://trade.ec.europa.eu/access-to-markets/en/home"),
    o("Türkiye trade ministry", "https://trade.gov.tr/", "TAREKS"),
    o("Your Europe: product rules", "https://europa.eu/youreurope/business/product-rules-compliance/index_en.htm"),
  ],
  india: [
    o("ICEGATE (Indian customs online)", "https://www.icegate.gov.in/", "ICEGATE"),
    o("CBIC (customs and GST board)", "https://www.cbic.gov.in/", "CBIC"),
    o("DGFT (foreign trade)", "https://www.dgft.gov.in/", "DGFT"),
    o("BIS (Indian standards)", "https://www.bis.gov.in/", "BIS"),
    o("FSSAI (food safety)", "https://www.fssai.gov.in/", "FSSAI"),
    o("CPCB (pollution control board)", "https://cpcb.nic.in/", "CPCB"),
    o("APEDA (agricultural exports)", "https://apeda.gov.in/", "APEDA"),
    o("MPEDA (marine exports)", "https://mpeda.gov.in/", "MPEDA"),
  ],
  indonesia: [
    o("Indonesian customs (Bea Cukai)", "https://www.beacukai.go.id/", "CEISA"),
    o("INSW (national single window)", "https://www.insw.go.id/", "INSW"),
    o("BSN (national standards)", "https://www.bsn.go.id/", "BSN"),
    o("BPOM (food and drug)", "https://www.pom.go.id/", "BPOM"),
  ],
  na: [
    o("US Customs and Border Protection", "https://www.cbp.gov/", "CBP"),
    o("US tariff schedule (HTSUS)", "https://hts.usitc.gov/", "HTSUS"),
    o("US FDA", "https://www.fda.gov/", "FDA"),
    o("USDA APHIS", "https://www.aphis.usda.gov/", "APHIS"),
    o("Canada Border Services Agency", "https://www.cbsa-asfc.gc.ca/", "CBSA"),
    o("Canadian Food Inspection Agency", "https://inspection.canada.ca/", "CFIA"),
  ],
  australia: [
    o("Australian Border Force", "https://www.abf.gov.au/", "ABF"),
    o("Department of Agriculture (DAFF)", "https://www.agriculture.gov.au/", "DAFF"),
    o("BICON (import conditions)", "https://bicon.agriculture.gov.au/", "BICON"),
    o("Food Standards Australia New Zealand", "https://www.foodstandards.gov.au/", "FSANZ"),
  ],
  asia: [
    o("Bangladesh National Board of Revenue", "https://nbr.gov.bd/"),
    o("Bangladesh customs", "https://bangladeshcustoms.gov.bd/"),
    o("BSTI (Bangladesh standards)", "https://bsti.gov.bd/", "BSTI"),
    o("FBR (Pakistan revenue)", "https://www.fbr.gov.pk/", "FBR"),
    o("Pakistan Single Window", "https://www.psw.gov.pk/", "PSW"),
    o("State Bank of Pakistan", "https://www.sbp.org.pk/", "SBP"),
    o("China single window", "https://www.singlewindow.cn/"),
    o("CIFER (China food importer registration)", "https://cifer.singlewindow.cn/", "CIFER"),
    o("Royal Malaysian Customs", "https://www.customs.gov.my/"),
    o("MAQIS (Malaysia quarantine)", "https://www.maqis.gov.my/", "MAQIS"),
    o("Singapore Customs", "https://www.customs.gov.sg/", "TradeNet"),
    o("Singapore Food Agency", "https://www.sfa.gov.sg/", "SFA"),
  ],
  africa: [
    o("KEBS (Kenya standards)", "https://www.kebs.org/", "KEBS"),
    o("TBS (Tanzania standards)", "https://www.tbs.go.tz/", "TBS"),
    o("Kenya Revenue Authority", "https://www.kra.go.ke/"),
    o("Tanzania Revenue Authority", "https://www.tra.go.tz/"),
    o("SARS (South Africa revenue)", "https://www.sars.gov.za/"),
    o("NAFEZA (Egypt single window)", "https://www.nafeza.gov.eg/", "NAFEZA"),
    o("Egyptian customs", "https://customs.gov.eg/"),
    o("GOEIC (Egypt export and import control)", "https://www.goeic.gov.eg/", "GOEIC"),
  ],
};

export const LINK_GROUPS: LinkGroup[] = ["intl", "uae", "gcc", "eu", "india", "indonesia", "na", "australia", "asia", "africa"];

/** The world's big container lines: their own sites, for tracking and their notices. */
export const CARRIERS: Official[] = [
  o("MSC", "https://www.msc.com/"),
  o("Maersk", "https://www.maersk.com/"),
  o("CMA CGM", "https://www.cma-cgm.com/"),
  o("Hapag-Lloyd", "https://www.hapag-lloyd.com/"),
  o("COSCO Shipping", "https://www.coscoshipping.com/"),
  o("ONE (Ocean Network Express)", "https://www.one-line.com/"),
  o("Evergreen", "https://www.evergreen-line.com/"),
  o("HMM", "https://www.hmm21.com/"),
  o("Yang Ming", "https://www.yangming.com/"),
  o("ZIM", "https://www.zim.com/"),
  o("PIL", "https://www.pilship.com/"),
  o("Wan Hai", "https://www.wanhai.com/"),
];

/** Trade numbers and tariffs, by country and product. */
export const RESEARCH: Official[] = [
  o("Trade Map (ITC)", "https://www.trademap.org/"),
  o("Market Access Map (ITC)", "https://www.macmap.org/"),
  o("UN Comtrade", "https://comtradeplus.un.org/"),
  o("WITS (World Bank)", "https://wits.worldbank.org/"),
];

/** Every official site a topic's words name, by its short form; the first of a name wins. */
export const BY_KEY: Map<string, Official> = new Map(
  LINK_GROUPS.flatMap((g) => OFFICIAL[g])
    .filter((x) => x.key)
    .reverse()
    .map((x) => [x.key as string, x]),
);

const KEY_RE = new RegExp(
  `(?<![\\w/-])(${[...BY_KEY.keys()]
    .sort((a, b) => b.length - a.length)
    .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|")})(?![\\w-])`,
  "g",
);

/** The official sites a topic names, in the order it names them, each once. */
export function officialsIn(text: string): Official[] {
  const seen = new Set<string>();
  const out: Official[] = [];
  for (const m of text.matchAll(KEY_RE)) {
    const x = BY_KEY.get(m[1]);
    if (x && !seen.has(x.url)) {
      seen.add(x.url);
      out.push(x);
    }
  }
  return out;
}
