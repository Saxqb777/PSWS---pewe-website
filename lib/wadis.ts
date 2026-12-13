/**
 * The wadis and mohallas of Pewe, as the office lists them: in Marathi, and
 * in the Latin letters for English, Hinglish and Urdu readers.
 */
export const WADIS: { id: string; mr: string; en: string }[] = [
  { id: "guravkond", mr: "पेवे गुरवकोंड", en: "Pewe Guravkond" },
  { id: "kumbharwadi", mr: "कुंभारवाडी", en: "Kumbharwadi" },
  { id: "kharekond", mr: "खरेकोंड", en: "Kharekond" },
  { id: "sutarwadi", mr: "सुतारवाडी", en: "Sutarwadi" },
  { id: "bauddhawadi", mr: "बौद्धवाडी", en: "Bauddhawadi" },
  { id: "varcha", mr: "वरचा मोहल्ला", en: "Varcha Mohalla" },
  { id: "madhla", mr: "मधला मोहल्ला", en: "Madhla Mohalla" },
  { id: "sheri", mr: "शेरी मोहल्ला", en: "Sheri Mohalla" },
  { id: "amshet-bhoiwadi", mr: "आमशेत भोईवडी", en: "Amshet Bhoiwadi" },
  { id: "rab-bhoiwadi", mr: "राबभोईवडी", en: "Rab Bhoiwadi" },
  { id: "sherichi-wadi", mr: "पेवे शेरीची वाडी", en: "Pewe Sherichi Wadi" },
  { id: "pewekar-wadi", mr: "पेवेकर वाडी", en: "Pewekar Wadi" },
  { id: "daphalwadi", mr: "डाफळवाडी", en: "Daphalwadi" },
  { id: "pardale-wadi", mr: "पारदले वाडी", en: "Pardale Wadi" },
  { id: "gawal-wadi", mr: "गवळ वाडी", en: "Gawal Wadi" },
  { id: "khamshet-kumbharwadi", mr: "खामशेत कुंभार वाडी", en: "Khamshet Kumbhar Wadi" },
  { id: "shigwan-wadi", mr: "शीगवण वाडी", en: "Shigwan Wadi" },
  { id: "pashte-wadi", mr: "पाष्टे वाडी", en: "Pashte Wadi" },
  { id: "ganeshwadi", mr: "गणेशवाडी", en: "Ganeshwadi" },
  { id: "sutarwadi-2", mr: "सुतार वाडी २", en: "Sutar Wadi 2" },
];

/** A wadi's name in the reader's script: Devanagari for Marathi and Hindi, else Latin letters. */
export const wadiName = (id: string | null | undefined, lang: string): string | null => {
  if (!id) return null;
  const w = WADIS.find((x) => x.id === id);
  return w ? (lang === "mr" || lang === "hi" ? w.mr : w.en) : null;
};
