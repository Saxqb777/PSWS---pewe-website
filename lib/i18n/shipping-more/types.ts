/**
 * More of the shipping desk on Gulf & Shipping (it was on the Rates page): the bunker and freight tables'
 * words, and plain explainers (bunker fuel, a freight bill line by line, the
 * papers, India–Gulf routes, Dubai customs clearance, and the short forms).
 * General information only: facts that do not change week to week.
 */
export type Item = { t: string; s: string };

export type GlossaryGroup = "papers" | "charges" | "loads" | "places" | "customs" | "fuel" | "terms";

/** The short forms, the same in every language; each language gives the meaning. */
export const GLOSSARY: { k: string; full: string; g: GlossaryGroup }[] = [
  { k: "B/L", full: "Bill of Lading", g: "papers" },
  { k: "HBL / MBL", full: "House / Master Bill of Lading", g: "papers" },
  { k: "AWB", full: "Air Waybill", g: "papers" },
  { k: "SB", full: "Shipping Bill", g: "papers" },
  { k: "BE", full: "Bill of Entry", g: "papers" },
  { k: "D/O", full: "Delivery Order", g: "papers" },
  { k: "IGM / EGM", full: "Import / Export General Manifest", g: "papers" },
  { k: "COO", full: "Certificate of Origin", g: "papers" },
  { k: "LR", full: "Lorry Receipt", g: "papers" },
  { k: "EWB", full: "E-way Bill", g: "papers" },
  { k: "VGM", full: "Verified Gross Mass", g: "papers" },
  { k: "LC", full: "Letter of Credit", g: "papers" },
  { k: "eBRC", full: "Electronic Bank Realisation Certificate", g: "papers" },

  { k: "BAF", full: "Bunker Adjustment Factor", g: "charges" },
  { k: "LSS", full: "Low Sulphur Surcharge", g: "charges" },
  { k: "EBS", full: "Emergency Bunker Surcharge", g: "charges" },
  { k: "CAF", full: "Currency Adjustment Factor", g: "charges" },
  { k: "THC", full: "Terminal Handling Charges", g: "charges" },
  { k: "PSS", full: "Peak Season Surcharge", g: "charges" },
  { k: "GRI", full: "General Rate Increase", g: "charges" },
  { k: "WRS", full: "War Risk Surcharge", g: "charges" },
  { k: "DEM", full: "Demurrage", g: "charges" },
  { k: "DET", full: "Detention", g: "charges" },

  { k: "TEU", full: "Twenty-foot Equivalent Unit", g: "loads" },
  { k: "FEU", full: "Forty-foot Equivalent Unit", g: "loads" },
  { k: "HC", full: "High Cube", g: "loads" },
  { k: "RF", full: "Reefer", g: "loads" },
  { k: "FCL", full: "Full Container Load", g: "loads" },
  { k: "LCL", full: "Less than Container Load", g: "loads" },
  { k: "CBM", full: "Cubic Metre", g: "loads" },
  { k: "W/M", full: "Weight or Measure", g: "loads" },

  { k: "POL / POD", full: "Port of Loading / Discharge", g: "places" },
  { k: "CFS", full: "Container Freight Station", g: "places" },
  { k: "ICD", full: "Inland Container Depot", g: "places" },
  { k: "CY", full: "Container Yard", g: "places" },
  { k: "DPD / DPE", full: "Direct Port Delivery / Entry", g: "places" },
  { k: "FZ", full: "Free Zone", g: "places" },
  { k: "JNPT", full: "Jawaharlal Nehru Port (Nhava Sheva)", g: "places" },
  { k: "ETA / ETD", full: "Estimated Time of Arrival / Departure", g: "places" },
  { k: "T/T", full: "Transit Time", g: "places" },
  { k: "Cut-off", full: "Cut-off", g: "places" },
  { k: "Free days", full: "Free days", g: "places" },

  { k: "CHA", full: "Customs Broker (Custom House Agent)", g: "customs" },
  { k: "IEC", full: "Importer-Exporter Code", g: "customs" },
  { k: "ICEGATE", full: "Indian Customs EDI Gateway", g: "customs" },
  { k: "DGFT", full: "Directorate General of Foreign Trade", g: "customs" },
  { k: "HS code", full: "Harmonized System code", g: "customs" },
  { k: "BCD", full: "Basic Customs Duty", g: "customs" },
  { k: "SWS", full: "Social Welfare Surcharge", g: "customs" },
  { k: "IGST", full: "Integrated Goods and Services Tax", g: "customs" },
  { k: "LEO", full: "Let Export Order", g: "customs" },
  { k: "OOC", full: "Out of Charge", g: "customs" },
  { k: "RMS", full: "Risk Management System", g: "customs" },
  { k: "AEO", full: "Authorised Economic Operator", g: "customs" },
  { k: "RoDTEP", full: "Remission of Duties and Taxes on Exported Products", g: "customs" },
  { k: "DBK", full: "Duty Drawback", g: "customs" },
  { k: "RCMC", full: "Registration-cum-Membership Certificate", g: "customs" },
  { k: "FSSAI", full: "Food Safety and Standards Authority of India", g: "customs" },
  { k: "CEPA", full: "India–UAE Comprehensive Economic Partnership Agreement", g: "customs" },
  { k: "GCC", full: "Gulf Cooperation Council", g: "customs" },

  { k: "VLSFO", full: "Very Low Sulphur Fuel Oil", g: "fuel" },
  { k: "HSFO", full: "High Sulphur Fuel Oil", g: "fuel" },
  { k: "MGO", full: "Marine Gas Oil", g: "fuel" },
  { k: "ECA", full: "Emission Control Area", g: "fuel" },
  { k: "IMO", full: "International Maritime Organization", g: "fuel" },
  { k: "EGCS", full: "Exhaust Gas Cleaning System (scrubber)", g: "fuel" },

  { k: "EXW", full: "Ex Works", g: "terms" },
  { k: "FCA", full: "Free Carrier", g: "terms" },
  { k: "FOB", full: "Free On Board", g: "terms" },
  { k: "CFR", full: "Cost and Freight", g: "terms" },
  { k: "CIF", full: "Cost, Insurance and Freight", g: "terms" },
  { k: "DAP", full: "Delivered At Place", g: "terms" },
  { k: "DDP", full: "Delivered Duty Paid", g: "terms" },
];

export type GlossaryKey = (typeof GLOSSARY)[number]["k"];

export interface ShippingMoreWords {
  /** the page line when the office has typed this week's numbers */
  lineDesk: string;
  /** the page line when it has not */
  lineNoDesk: string;
  bunkerTable: {
    title: string;
    sub: string;
    port: { sg: string; fuj: string; rtm: string };
  };
  wci: { name: string; sub: string };
  routeTable: {
    title: string;
    sub: string;
    to: string;
    c20: string;
    c40: string;
    port: { jea: string; dmm: string; jed: string; hmd: string; kwi: string; soh: string; bah: string };
  };
  bunker: { title: string; line: string; items: Item[] };
  bill: { title: string; line: string; items: Item[] };
  /** GRI, the line's announced rate rise: on the Costs page, above the topics, with the calculator */
  gri: { title: string; line: string; go: string; items: Item[] };
  papers: { title: string; line: string; items: Item[] };
  routes: { title: string; line: string; items: Item[] };
  dubai: { title: string; line: string; steps: Item[]; moreTitle: string; more: Item[] };
  glossary: {
    title: string;
    line: string;
    groups: Record<GlossaryGroup, string>;
    /** the meaning of each short form, by its key in GLOSSARY */
    meaning: Record<string, string>;
  };
}
