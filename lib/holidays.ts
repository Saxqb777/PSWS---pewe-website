/**
 * Bank and public holidays in Maharashtra, Mumbai and the whole Konkan
 * (Thane, Palghar, Raigad, Ratnagiri, Sindhudurg), from December 2026 to
 * December 2027, as the committee gave them from the RBI Mumbai list. Banks
 * are also closed every Sunday and on the 2nd and 4th Saturday. Islamic
 * holidays move with the moon; some others are marked tentative. Each year
 * the next list goes in here. No server code, so the front page can use it.
 */

export interface Holiday {
  /** YYYY-MM-DD */
  date: string;
  name: string;
  /** a 2nd or 4th Saturday only: banks shut, offices open */
  saturday?: boolean;
  /** the day depends on the moon being sighted */
  moon?: boolean;
  tentative?: boolean;
}

export const RBI_HOLIDAYS_URL = "https://m.rbi.org.in/scripts/HolidayMatrixDisplay.aspx?regoff=Mumbai";

export const HOLIDAYS: Holiday[] = [
  { date: "2026-12-12", name: "2nd Saturday", saturday: true },
  { date: "2026-12-25", name: "Christmas" },
  { date: "2026-12-26", name: "4th Saturday", saturday: true },
  { date: "2027-01-09", name: "2nd Saturday", saturday: true },
  { date: "2027-01-23", name: "4th Saturday", saturday: true },
  { date: "2027-01-26", name: "Republic Day" },
  { date: "2027-02-13", name: "2nd Saturday", saturday: true },
  { date: "2027-02-19", name: "Chhatrapati Shivaji Maharaj Jayanti" },
  { date: "2027-02-27", name: "4th Saturday", saturday: true },
  { date: "2027-03-06", name: "Mahashivratri" },
  { date: "2027-03-10", name: "Ramzan Id (Id-ul-Fitr)", moon: true },
  { date: "2027-03-13", name: "2nd Saturday", saturday: true },
  { date: "2027-03-23", name: "Holi (second day)" },
  { date: "2027-03-26", name: "Good Friday" },
  { date: "2027-03-27", name: "4th Saturday", saturday: true },
  { date: "2027-04-01", name: "Annual closing of bank accounts (banks only)" },
  { date: "2027-04-07", name: "Gudhi Padwa" },
  { date: "2027-04-10", name: "2nd Saturday", saturday: true },
  { date: "2027-04-14", name: "Dr. Babasaheb Ambedkar Jayanti" },
  { date: "2027-04-15", name: "Ram Navami" },
  { date: "2027-04-19", name: "Mahavir Janmakalyanak" },
  { date: "2027-04-24", name: "4th Saturday", saturday: true },
  { date: "2027-05-01", name: "Maharashtra Din" },
  { date: "2027-05-08", name: "2nd Saturday", saturday: true },
  { date: "2027-05-17", name: "Bakri Id (Id-uz-Zuha)", moon: true },
  { date: "2027-05-20", name: "Buddha Pournima" },
  { date: "2027-05-22", name: "4th Saturday", saturday: true },
  { date: "2027-06-12", name: "2nd Saturday", saturday: true },
  { date: "2027-06-16", name: "Moharum", moon: true },
  { date: "2027-06-26", name: "4th Saturday", saturday: true },
  { date: "2027-07-10", name: "2nd Saturday", saturday: true },
  { date: "2027-07-24", name: "4th Saturday", saturday: true },
  { date: "2027-08-14", name: "2nd Saturday", saturday: true },
  { date: "2027-08-15", name: "Independence Day, Parsi New Year and Id-e-Milad", tentative: true },
  { date: "2027-08-28", name: "4th Saturday", saturday: true },
  { date: "2027-09-04", name: "Ganesh Chaturthi" },
  { date: "2027-09-11", name: "2nd Saturday", saturday: true },
  { date: "2027-09-25", name: "4th Saturday", saturday: true },
  { date: "2027-10-02", name: "Mahatma Gandhi Jayanti" },
  { date: "2027-10-09", name: "Dasara, and 2nd Saturday", tentative: true },
  { date: "2027-10-23", name: "4th Saturday", saturday: true },
  { date: "2027-10-29", name: "Diwali Amavasya (Laxmi Pujan)", tentative: true },
  { date: "2027-10-30", name: "Diwali (Bali Pratipada)", tentative: true },
  { date: "2027-11-13", name: "2nd Saturday", saturday: true },
  { date: "2027-11-14", name: "Guru Nanak Jayanti" },
  { date: "2027-11-27", name: "4th Saturday", saturday: true },
  { date: "2027-12-11", name: "2nd Saturday", saturday: true },
  { date: "2027-12-25", name: "Christmas, and 4th Saturday" },
];

/** Today in Pewe, as YYYY-MM-DD, whatever the phone's own time zone. */
export const todayInPewe = (now = new Date()) => new Date(now.getTime() + 330 * 60000).toISOString().slice(0, 10);

/** The next day banks are shut for a holiday or a 2nd or 4th Saturday (today counts), and the next real holiday. */
export function nextHolidays(today = todayInPewe()): { bank: Holiday | null; holiday: Holiday | null } {
  const ahead = HOLIDAYS.filter((h) => h.date >= today);
  return { bank: ahead[0] ?? null, holiday: ahead.find((h) => !h.saturday) ?? null };
}

/** "2027-03-10" → "Wed 10 Mar 2027" (short) or "Wednesday, 10 March 2027". */
export function holidayDate(iso: string, long = false): string {
  const d = new Date(`${iso}T00:00:00Z`);
  const w = long ? "long" : "short";
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: w, day: "numeric", month: w, year: "numeric" })
      .formatToParts(d)
      .map((x) => [x.type, x.value]),
  );
  return long ? `${p.weekday}, ${p.day} ${p.month} ${p.year}` : `${p.weekday} ${p.day} ${p.month} ${p.year}`;
}

/** Government and everyday services people of Pewe look for, each on its own official site. */
export const USEFUL_LINKS: { name: string; line: string; href: string }[] = [
  { name: "Mahavitaran: pay the light bill", line: "Pay or see your electricity bill (MSEDCL)", href: "https://wss.mahadiscom.in/wss/wss" },
  { name: "Mahavitaran", line: "New connection, complaints, power-cut numbers", href: "https://www.mahadiscom.in/" },
  { name: "7/12 and 8A utara", line: "See the land record on Mahabhumi, the government site. The official app is linked there", href: "https://bhulekh.mahabhumi.gov.in/" },
  { name: "Kalnirnay", line: "The Marathi calendar: tithi, festivals and more", href: "https://www.kalnirnay.com/" },
  { name: "Bank holidays (RBI)", line: "The official list for Mumbai and Maharashtra", href: RBI_HOLIDAYS_URL },
];
