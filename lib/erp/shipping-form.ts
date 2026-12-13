import type { BunkerFuel, BunkerPort, Route } from "./shipping";

/** The office's own names for the shipping desk's boxes (English; the office form only). */
export const SHIP_FORM: { port: Record<BunkerPort, string>; fuel: Record<BunkerFuel, string>; route: Record<Route, string> } = {
  port: { sg: "Singapore", fuj: "Fujairah", rtm: "Rotterdam" },
  fuel: { vlsfo: "VLSFO", hsfo: "HSFO", mgo: "MGO" },
  route: {
    jea: "Jebel Ali (Dubai)",
    dmm: "Dammam",
    jed: "Jeddah",
    hmd: "Hamad (Doha)",
    kwi: "Shuwaikh (Kuwait)",
    soh: "Sohar (Oman)",
    bah: "Khalifa Bin Salman (Bahrain)",
  },
};
