// Puts work waiting in the office of the portal demo, so every workflow can be
// tried: run it after seed-demo.mjs. Every name ends in "(sample)"; numbers,
// accounts and references are made up (phones are 91 00000 00xxx).
//
//   DATABASE_URL=<the demo database> node scripts/db/seed-demo-office.mjs
//
// What it adds:
//   - two requests waiting for the approvers (the President's turn): change a
//     receipt typed with one zero too many, and delete a receipt typed twice.
//     Both asked by the PSWS Accountant, as only the Accountant can ask.
//   - two letters: a NEFT letter waiting for the President to approve, and a
//     letter approved and waiting for the President to sign;
//   - two "I have paid" notes from the Donate page, for the Accountant to find;
//   - a collection link made by a committee member, with three payments for the
//     Accountant to find and one commitment not paid yet;
//   - two requests for help: one from the website to ring back and decide, one
//     approved and waiting for the Accountant to pay;
//   - two families on the monthly stipend, so this month's stipend run has work;
//   - one member asking to see the Pewe account, for the committee to decide;
//   - who approves and signs letters, and who makes collection links, when the
//     demo has not chosen them yet.
// It also takes away the President's saved signature, so it can be drawn fresh.
//
// It only adds, and refuses anywhere but the demo (psws_demo_marker). Run again,
// it finds what it added before by its own made-up names and numbers and puts
// each back as it was at first (with fresh dates): yes-votes, signatures and
// collection entries on its own rows are cleared and put back. Nothing anyone
// else added is deleted. For a clean slate, run seed-demo.mjs again first.
import { randomBytes } from "node:crypto";
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("Set DATABASE_URL to the demo database first.");
  process.exit(1);
}
const sql = neon(url);

const marker = await sql`SELECT to_regclass('public.psws_demo_marker') AS t`;
if (!marker[0].t) {
  console.error("This is not the demo database (no psws_demo_marker table). Nothing was changed.");
  process.exit(1);
}

/* ------------------------------------------------------------ dates and money, as seed-demo.mjs writes them */
const DAY = 864e5;
const todayIST = new Date(Date.now() + 330 * 60000);
const daysAgo = (n) => new Date(todayIST.getTime() - n * DAY).toISOString().slice(0, 10);
const inDays = (n) => new Date(todayIST.getTime() + n * DAY).toISOString().slice(0, 10);
const hoursAgo = (h) => new Date(Date.now() - h * 3600e3).toISOString();
const fyOf = (d) => {
  const [y, m] = d.split("-").map(Number);
  const s = m >= 4 ? y : y - 1;
  return `${s}-${String((s + 1) % 100).padStart(2, "0")}`;
};
const rs = (n) => n * 100;

// as lib/erp/labels.ts shows them, so the lines read the same as the office's own
function inr(paise) {
  const rupees = Math.floor(Math.abs(paise) / 100);
  const p = Math.abs(paise) % 100;
  const whole = String(rupees);
  const grouped = whole.length <= 3 ? whole : whole.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + whole.slice(-3);
  return `₹${grouped}${p ? "." + String(p).padStart(2, "0") : ""}`;
}
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const showDate = (d) => {
  const [y, m, day] = d.slice(0, 10).split("-");
  return `${Number(day)} ${MONTHS[Number(m) - 1]} ${y}`;
};
const HEAD = { zakat: "Zakat", donation: "Donation", development: "Village Work", other: "Other" };

// no 0/O or 1/I/L, as lib/erp/collect.ts makes link codes
const LETTERS = "abcdefghjkmnpqrstuvwxyz23456789";
const code = (n) => Array.from(randomBytes(n), (b) => LETTERS[b % LETTERS.length]).join("");

const said = [];

/* ------------------------------------------------------------ helpers */

/** Adds the row, or puts the one found before back as it was at first. */
async function put(table, id, row) {
  const cols = Object.keys(row);
  const vals = cols.map((c) => row[c]);
  if (id) {
    await sql.query(`UPDATE ${table} SET ${cols.map((c, i) => `${c} = $${i + 1}`).join(", ")} WHERE id = $${cols.length + 1}`, [
      ...vals,
      id,
    ]);
    return id;
  }
  const rows = await sql.query(
    `INSERT INTO ${table} (${cols.join(", ")}) VALUES (${cols.map((_, i) => `$${i + 1}`).join(", ")}) RETURNING id`,
    vals,
  );
  return Number(rows[0].id);
}

/** The next number in a series for a financial year, as the office draws it. */
async function nextNo(kind, fy) {
  const rows = await sql`
    INSERT INTO erp_counter (kind, fy, last_no) VALUES (${kind}, ${fy}, 1)
    ON CONFLICT (kind, fy) DO UPDATE SET last_no = erp_counter.last_no + 1 RETURNING last_no`;
  return Number(rows[0].last_no);
}

async function person(label, rows) {
  if (!rows[0]) {
    console.error(`No ${label} in the demo. Run seed-demo.mjs first. Nothing more was changed.`);
    process.exit(1);
  }
  return Number(rows[0].id);
}

/* ------------------------------------------------------------ the sample people from seed-demo.mjs */
const sampleBy = (post) => sql`SELECT id FROM erp_user WHERE post = ${post} AND active AND name LIKE '%(sample)%' ORDER BY id LIMIT 1`;
const president = await person("President (sample)", await sampleBy("President"));
const secretary = await person("General Secretary (sample)", await sampleBy("General Secretary"));
const treasurer = await person("Treasurer (sample)", await sampleBy("Treasurer"));
const zakatHead = await person("Head, Zakat Committee (sample)", await sampleBy("Head, Zakat Committee"));
const committee = await person("Committee member (sample)", await sampleBy("Committee member"));
const accountant = await person("PSWS Accountant", await sql`SELECT id FROM erp_user WHERE phone = 'accountant' AND active`);

/* ------------------------------------------------------------ who approves and signs letters, who makes links */
// only when the demo has none: what someone chose in the demo stays
const rules = {
  approvers: [president, secretary, treasurer, zakatHead],
  need_yes: 2,
  signers: [president, secretary, treasurer],
  need_signs: 2,
  keepers: [president, secretary],
};
const setIfNone = async (key, value) =>
  (await sql`INSERT INTO erp_setting (key, value, updated_at, updated_by) VALUES (${key}, ${value}, now(), ${president})
             ON CONFLICT (key) DO NOTHING RETURNING key`).length > 0;
if (!(await setIfNone("ack_rules", JSON.stringify(rules)))) said.push("ack_rules was already set in the demo, so it was left as it is.");
if (!(await setIfNone("collect_makers", JSON.stringify([president, secretary, committee]))))
  said.push("collect_makers was already set in the demo, so it was left as it is.");

/* ------------------------------------------------------------ receipts the requests are about */
// A UPI gift typed with one zero too many, and a UPI gift typed in twice.
const R_WRONG = "SAMPLE200001";
const R_TWICE = "SAMPLE200002";
const receiptRow = (r) => ({
  on_date: r.on,
  from_name: r.from,
  from_phone: null,
  from_place: r.place,
  amount_paise: rs(r.amount),
  head: r.head,
  head_other: null,
  method: r.method,
  method_other: null,
  bank_name: null,
  reference: r.reference,
  country: null,
  state: null,
  currency: null,
  sent_amount: null,
  note: null,
  member_id: null,
  ask_id: null,
  collected_by: null,
  people: null,
  givers_note: null,
  givers: null,
  givers_hidden: false,
  name_hidden: false,
  created_by: accountant,
  created_at: r.created,
  cancelled_at: null,
  cancelled_by: null,
  cancel_reason: null,
  updated_at: null,
  updated_by: null,
});

async function putReceipt(found, r) {
  const row = receiptRow(r);
  if (found) {
    // a receipt's number belongs to its year: its date moves only within it
    if (fyOf(row.on_date) !== found.fy) delete row.on_date;
    await put("erp_money_in", Number(found.id), row);
    return Number(found.id);
  }
  const fy = fyOf(r.on);
  const no = await nextNo("R", fy);
  return put("erp_money_in", null, { receipt_no: `R/${fy}/${String(no).padStart(4, "0")}`, fy, ...row });
}

const getReceipt = async (id) =>
  (await sql`SELECT id, receipt_no, to_char(on_date, 'YYYY-MM-DD') AS on_date, from_name, from_place, amount_paise, head, method, reference
             FROM erp_money_in WHERE id = ${id}`)[0];

const wrongRows = await sql`SELECT id, fy FROM erp_money_in WHERE reference = ${R_WRONG} ORDER BY id`;
const twiceRows = await sql`SELECT id, fy FROM erp_money_in WHERE reference = ${R_TWICE} ORDER BY id`;
const nasreen = { from: "Nasreen (sample)", place: "Mumbai", amount: 2100, head: "donation", method: "upi", reference: R_TWICE, on: daysAgo(3) };
// in date order the first time: the gift, the wrong one, then the same gift again from the bank statement
const firstId = await putReceipt(twiceRows[0], { ...nasreen, created: hoursAgo(24 * 3 - 4) });
const wrongId = await putReceipt(wrongRows[0], {
  from: "Sajid (sample)",
  place: "Guhagar",
  amount: 11000,
  head: "donation",
  method: "upi",
  reference: R_WRONG,
  on: daysAgo(2),
  created: hoursAgo(24 * 2 - 3),
});
const twiceId = await putReceipt(twiceRows[1], { ...nasreen, created: hoursAgo(22) });
const first = await getReceipt(firstId);
const wrong = await getReceipt(wrongId);
const twice = await getReceipt(twiceId);

/* ------------------------------------------------------------ requests waiting for the approvers */
const approvers = (await sql`SELECT id FROM erp_user WHERE approver AND active ORDER BY id`).map((r) => Number(r.id));
if (approvers.length < 2 || !approvers.includes(president)) {
  console.error("The demo needs at least two approvers, the President among them. Run seed-demo.mjs first.");
  process.exit(1);
}
// as books.ts inSummaryLine writes it
const summaryOf = (m) => `receipt ${m.receipt_no}: ${inr(Number(m.amount_paise))} from ${m.from_name}, ${HEAD[m.head]}, ${showDate(m.on_date)}`;

async function putApproval(a) {
  const key = `money_in:${a.receipt.id}`;
  const mine = await sql`
    SELECT id FROM erp_approval WHERE entity = 'money_in' AND entity_id = ${a.receipt.id} AND action = ${a.action} AND reason = ${a.reason}
    ORDER BY id`;
  const ids = mine.map((r) => Number(r.id));
  // one open request for a thing: someone else's waiting on the same receipt comes first
  const other = await sql`SELECT id FROM erp_approval WHERE entity_key = ${key} AND status = 'waiting' AND NOT (id = ANY(${ids}::bigint[]))`;
  if (other[0]) {
    said.push(`Request to ${a.action} ${a.receipt.receipt_no} not added: another request about it is waiting (approval ${other[0].id}).`);
    return null;
  }
  if (ids.length) {
    // what an approval carried out left in the cash book goes with it; the receipt is back as it was
    await sql`DELETE FROM erp_correction WHERE approval_id = ANY(${ids}::bigint[])`;
    await sql`DELETE FROM erp_approval_vote WHERE approval_id = ANY(${ids}::bigint[])`;
    if (ids.length > 1) await sql`DELETE FROM erp_approval WHERE id = ANY(${ids.slice(1)}::bigint[])`;
  }
  const id = await put("erp_approval", ids[0] ?? null, {
    entity: "money_in",
    entity_id: a.receipt.id,
    entity_key: key,
    action: a.action,
    summary: summaryOf(a.receipt),
    change_lines: a.change_lines ?? null,
    changes: a.changes === undefined ? null : JSON.stringify(a.changes),
    reason: a.reason,
    approvers,
    asked_by: accountant,
    asked_at: hoursAgo(a.askedHoursAgo),
    expires_at: new Date(Date.now() - a.askedHoursAgo * 3600e3 + 7 * DAY).toISOString(),
    status: "waiting",
    closed_at: null,
  });
  for (const [who, h, note] of a.yes)
    if (approvers.includes(who))
      await sql`INSERT INTO erp_approval_vote (approval_id, user_id, vote, note, at) VALUES (${id}, ${who}, 'yes', ${note}, ${hoursAgo(h)})`;
  return id;
}

// the change: only the amount, as saveMoneyIn sends it (readMoneyIn, then the money details)
const wrongFixed = {
  on_date: wrong.on_date,
  from_name: wrong.from_name,
  from_phone: null,
  from_place: wrong.from_place,
  amount_paise: rs(1100),
  head: wrong.head,
  head_other: null,
  method: wrong.method,
  reference: wrong.reference,
  note: null,
  method_other: null,
  bank_name: null,
  country: null,
  state: null,
  currency: null,
  sent_amount: null,
};
// Nadeem and Imran have said yes; after the President, Shakeel is still to say yes
const changeId = await putApproval({
  receipt: wrong,
  action: "change",
  change_lines: `Amount: ${inr(Number(wrong.amount_paise))} → ${inr(wrongFixed.amount_paise)}`,
  changes: wrongFixed,
  reason: "Typed one zero too many. The bank statement and Sajid's UPI screenshot both show ₹1,100, not ₹11,000.",
  askedHoursAgo: 30,
  yes: [
    [treasurer, 27, "Matches the bank statement."],
    [secretary, 8, null],
  ],
});
// the other three have said yes: the President's yes deletes it
const deleteId = await putApproval({
  receipt: twice,
  action: "delete",
  reason: `Entered twice by mistake. It is the same UPI payment as receipt ${first.receipt_no}: same number ${R_TWICE}, same day, same amount.`,
  askedHoursAgo: 20,
  yes: [
    [secretary, 18, "Checked: the same UPI number twice."],
    [treasurer, 12, null],
    [zakatHead, 3, null],
  ],
});

/* ------------------------------------------------------------ letters to approve and to sign */
async function putLetter(l) {
  const found = (await sql`SELECT id, no FROM erp_letter WHERE kind = ${l.kind} AND subject = ${l.subject} ORDER BY id LIMIT 1`)[0];
  if (found) await sql`DELETE FROM erp_letter_mark WHERE letter_id = ${found.id}`;
  // as makeLetter writes it: whoever made it does not approve it; the numbers needed never more than there are
  const appr = rules.approvers.filter((id) => id !== l.by);
  const signers = rules.signers.map((user_id) => ({ user_id }));
  const total = l.kind === "neft" ? l.payees.reduce((s, p) => s + p.amount_paise, 0) : null;
  const row = {
    kind: l.kind,
    letter_date: l.date,
    to_lines: l.to,
    subject: l.subject,
    body: l.body ?? null,
    payees: l.kind === "neft" ? JSON.stringify(l.payees) : null,
    total_paise: total,
    approvers: appr,
    need_yes: Math.min(rules.need_yes, appr.length),
    signers: JSON.stringify(signers),
    need_signs: Math.min(rules.need_signs, signers.length),
    status: l.status,
    made_by: l.by,
    made_at: l.made,
    approved_at: l.approved ?? null,
    signed_at: null,
    closed_at: null,
    close_note: null,
  };
  let id;
  if (found) id = await put("erp_letter", Number(found.id), row);
  else {
    const fy = fyOf(l.date);
    const kindCode = l.kind === "neft" ? "NEFT" : "LTR";
    const no = `PSWS/${kindCode}/${fy}/${String(await nextNo(kindCode, fy)).padStart(3, "0")}`;
    id = await put("erp_letter", null, { no, ...row });
  }
  for (const [who, at] of l.yes)
    await sql`INSERT INTO erp_letter_mark (letter_id, user_id, step, vote, at) VALUES (${id}, ${who}, 'approve', 'yes', ${at})`;
  return id;
}

// made by the General Secretary; the Treasurer has approved; the President's yes is the second needed
const neftId = await putLetter({
  kind: "neft",
  date: daysAgo(0),
  to: "The Branch Manager\nSample Bank (sample)\nGuhagar Branch",
  subject: "Fund Transfer through NEFT · Zakat help, December (sample)",
  payees: [
    { name: "Sample Hospital, Chiplun (sample)", account_no: "000000000101", ifsc: "SMPL0000101", bank: "Sample Bank (sample)", branch: "Chiplun", amount_paise: rs(15000) },
    { name: "Sample College, Ratnagiri (sample)", account_no: "000000000102", ifsc: "SMPL0000102", bank: "Sample Bank (sample)", branch: "Ratnagiri", amount_paise: rs(8000) },
  ],
  status: "waiting",
  by: secretary,
  made: hoursAgo(5),
  yes: [[treasurer, hoursAgo(2)]],
});
// made by the Treasurer; approved by the General Secretary and the Zakat head; nobody has signed yet
const approvedAt = hoursAgo(4);
const signId = await putLetter({
  kind: "letter",
  date: daysAgo(1),
  to: "The Headmaster\nPewe Primary School (sample)\nPewe, Guhagar",
  subject: "Roof repair of the school building (sample)",
  body: [
    "This is a sample letter for the demo.",
    "Members of the Society have given towards the roof repair of the school building through the members' portal. PSWS will pay the contractor directly against his bill, in two parts: half when the work starts and the rest once the roof is done and checked.",
    "Please let us know the days the two classrooms will be closed for the work, so that the members can be told.",
  ].join("\n\n"),
  status: "approved",
  by: treasurer,
  made: hoursAgo(26),
  approved: approvedAt,
  yes: [
    [secretary, hoursAgo(22)],
    [zakatHead, approvedAt],
  ],
});

/* ------------------------------------------------------------ the President signs afresh */
const unsigned = await sql`DELETE FROM erp_signature WHERE user_id = ${president} RETURNING user_id`;
if (unsigned.length) said.push("The President's saved signature was taken away, so it can be drawn again.");

/* ------------------------------------------------------------ "I have paid" from the Donate page */
async function putPaid(p) {
  const found = (await sql`SELECT id, status FROM erp_paid_note WHERE reference = ${p.reference} ORDER BY id LIMIT 1`)[0];
  if (found && found.status !== "waiting")
    said.push(`"I have paid" ${p.reference} was ${found.status}; it is waiting again (any receipt made from it stays).`);
  return put("erp_paid_note", found ? Number(found.id) : null, {
    name: p.name,
    phone: p.phone,
    fund: p.fund,
    amount_paise: rs(p.amount),
    reference: p.reference,
    paid_on: p.on,
    status: "waiting",
    money_in_id: null,
    checked_by: null,
    checked_at: null,
    check_note: null,
    ip_hash: null,
    created_at: p.created,
  });
}
const paidIds = [
  await putPaid({ name: "Farhan (sample)", phone: "910000000301", fund: "zakat", amount: 2500, reference: "SAMPLE300001", on: daysAgo(1), created: hoursAgo(20) }),
  await putPaid({ name: "Shabana (sample)", phone: "910000000302", fund: "membership", amount: 500, reference: "SAMPLE300002", on: daysAgo(0), created: hoursAgo(2) }),
];

/* ------------------------------------------------------------ a collection link, made by a committee member */
const LINK_TITLE = "Carpet for the madrasa hall (sample)";
const linkFound = (await sql`SELECT id, code FROM erp_collect WHERE title = ${LINK_TITLE} ORDER BY id LIMIT 1`)[0];
const linkId = await put("erp_collect", linkFound ? Number(linkFound.id) : null, {
  code: linkFound?.code ?? code(6),
  title: LINK_TITLE,
  about: "Sample only: the madrasa hall's carpet is worn through. A new one costs about ₹36,000: ₹1,200 from each household that can.",
  each_paise: rs(1200),
  target_paise: rs(36000),
  ends_on: inDays(12),
  close_when_full: true,
  status: "open",
  closed_why: null,
  made_by: committee,
  made_at: hoursAgo(24 * 4),
  closed_at: null,
});
const entries = [
  // name, phone, place, amount, paid on (days ago) or null for a commitment, method, reference
  ["Arif (sample)", "910000000401", "Pewe", 1200, 3, "upi", "SAMPLE400001"],
  ["Rukhsana (sample)", "910000000402", "Mumbai", 2400, 2, "bank", "SAMPLE400002"],
  ["Naseem (sample)", "910000000403", "Guhagar", 1200, 0, "upi", "SAMPLE400003"],
  ["Yusuf (sample)", "910000000404", "Dubai", 1200, null, null, null],
];
// this script's own entries go and come back; anyone else's on the link stay
const oldEntries = (
  await sql`SELECT id FROM erp_collect_entry WHERE collect_id = ${linkId} AND name = ANY(${entries.map((e) => e[0])}::text[])
              AND phone = ANY(${entries.map((e) => e[1])}::text[])`
).map((r) => Number(r.id));
if (oldEntries.length) {
  await sql`DELETE FROM erp_file WHERE collect_entry_id = ANY(${oldEntries}::bigint[])`;
  await sql`DELETE FROM erp_collect_entry WHERE id = ANY(${oldEntries}::bigint[])`;
}
for (const [name, phone, place, amount, ago, method, reference] of entries) {
  const paid = ago != null;
  await put("erp_collect_entry", null, {
    collect_id: linkId,
    token: code(12),
    name,
    phone,
    place,
    amount_paise: rs(amount),
    status: paid ? "paid" : "promised",
    pay_by: paid ? null : inDays(5),
    method,
    reference,
    paid_on: paid ? daysAgo(ago) : null,
    ip_hash: null,
    created_at: hoursAgo(paid ? ago * 24 + 2 : 30),
    paid_at: paid ? hoursAgo(ago * 24 + 1) : null,
    money_in_id: null,
    checked_by: null,
    checked_at: null,
    check_note: null,
  });
}

/* ------------------------------------------------------------ requests for help */
async function putEnquiry(e) {
  const found = (await sql`SELECT id FROM erp_enquiry WHERE name = ${e.name} AND kind = ${e.kind} ORDER BY id LIMIT 1`)[0];
  if (found) {
    const paid = await sql`SELECT voucher_no FROM erp_money_out WHERE enquiry_id = ${found.id} AND cancelled_at IS NULL`;
    if (paid[0]) said.push(`Request for ${e.name} was paid (${paid[0].voucher_no}); it is open again, the payment stays.`);
  }
  return put("erp_enquiry", found ? Number(found.id) : null, {
    name: e.name,
    phone: e.phone ?? null,
    country: "India",
    state: "Maharashtra",
    place: e.place,
    by_name: e.by_name ?? null,
    by_phone: e.by_phone ?? null,
    kind: e.kind,
    details: e.details,
    photo_id: null,
    ip_hash: null,
    created_at: e.created,
    closed_at: null,
    closed_by: null,
    close_note: null,
    status: e.status,
    source: e.source,
    created_by: e.created_by ?? null,
    pay_to: e.pay_to ?? null,
    pay_bank: e.pay_bank ?? null,
    pay_account: e.pay_account ?? null,
    pay_ifsc: e.pay_ifsc ?? null,
    asked_paise: e.asked ? rs(e.asked) : null,
    approved_paise: e.approved ? rs(e.approved) : null,
    called_at: e.called ?? null,
    called_by: e.called ? e.called_by : null,
    call_note: e.call_note ?? null,
    decided_at: e.decided ?? null,
    decided_by: e.decided ? e.decided_by : null,
    decision_note: e.decision_note ?? null,
    lang: "en",
    told_at: null,
    told_by: null,
    check_verdict: null,
    check_note: null,
    held_at: null,
    email: null,
  });
}
const enquiryIds = [
  // from the website, written in by her son: to ring back and decide
  await putEnquiry({
    name: "Zubeda (sample)",
    by_name: "Asif (sample), her son",
    by_phone: "910000000501",
    place: "Pewe",
    kind: "medical",
    details:
      "Sample only: my mother needs a knee operation at the Chiplun hospital. The hospital's estimate is ₹45,000. We can pay ₹20,000 ourselves and ask PSWS for the rest.",
    pay_to: "Sample Hospital, Chiplun (sample)",
    asked: 25000,
    status: "waiting",
    source: "website",
    created: hoursAgo(9),
  }),
  // typed in by the Zakat head, rung back and approved: waiting for the Accountant to pay the college
  await putEnquiry({
    name: "Afreen (sample)",
    phone: "910000000502",
    place: "Guhagar",
    kind: "education",
    details: "Sample only: first-year B.Sc. fees at a college in Ratnagiri. Her father is a fisherman and the season was poor.",
    pay_to: "Sample College, Ratnagiri (sample)",
    pay_bank: "Sample Bank (sample)",
    pay_account: "000000000502",
    pay_ifsc: "SMPL0000502",
    asked: 18000,
    approved: 12000,
    status: "approved",
    source: "office",
    created_by: zakatHead,
    created: hoursAgo(24 * 3),
    called: hoursAgo(24 * 2),
    called_by: zakatHead,
    call_note: "Spoke to her father. The college's fee letter is with him; a copy is coming on WhatsApp.",
    decided: hoursAgo(24),
    decided_by: secretary,
    decision_note: "Approved ₹12,000, paid straight to the college.",
  }),
];

/* ------------------------------------------------------------ families on the monthly stipend */
async function putFamily(f) {
  const found = (await sql`SELECT id FROM erp_family WHERE name = ${f.name} ORDER BY id LIMIT 1`)[0];
  return put("erp_family", found ? Number(found.id) : null, {
    name: f.name,
    place: f.place,
    phone: f.phone,
    people: f.people,
    notes: "Sample family on the monthly stipend.",
    stipend_paise: rs(f.stipend),
    stipend_active: true,
    active: true,
    created_by: zakatHead,
    updated_at: null,
    updated_by: null,
  });
}
const familyIds = [
  await putFamily({ name: "Khatija (sample)", place: "Pewe", phone: "910000000601", people: 2, stipend: 1500 }),
  await putFamily({ name: "Rehana (sample)", place: "Amshet Bhoiwadi", phone: "910000000602", people: 4, stipend: 2000 }),
];

/* ------------------------------------------------------------ a member asking to see the Pewe account */
const READER = "salim.sample@example.com";
const readerFound = (await sql`SELECT id FROM erp_reader WHERE email = ${READER}`)[0];
const readerId = await put("erp_reader", readerFound ? Number(readerFound.id) : null, {
  email: READER,
  google_name: "Salim Sample",
  name: "Salim (sample)",
  phone: "910000000701",
  lives_in: "Mumbai",
  status: "waiting",
  created_at: hoursAgo(6),
  decided_at: null,
  decided_by: null,
  last_seen_at: null,
});

/* ------------------------------------------------------------ what is waiting now */
const [c] = await sql`
  SELECT
    (SELECT count(*) FROM erp_approval a WHERE a.status = 'waiting' AND ${president}::bigint = ANY(a.approvers)
       AND NOT EXISTS (SELECT 1 FROM erp_approval_vote v WHERE v.approval_id = a.id AND v.user_id = ${president} AND v.vote = 'yes'))::int AS approvals,
    (SELECT count(*) FROM erp_letter l WHERE l.status = 'waiting' AND ${president} = ANY(l.approvers)
       AND NOT EXISTS (SELECT 1 FROM erp_letter_mark m WHERE m.letter_id = l.id AND m.user_id = ${president} AND m.step = 'approve'))::int AS letters_to_approve,
    (SELECT count(*) FROM erp_letter l WHERE l.status = 'approved' AND l.signers @> ${JSON.stringify([{ user_id: president }])}::jsonb
       AND NOT EXISTS (SELECT 1 FROM erp_letter_mark m WHERE m.letter_id = l.id AND m.user_id = ${president} AND m.step = 'sign'))::int AS letters_to_sign,
    (SELECT count(*) FROM erp_paid_note WHERE status = 'waiting')::int AS paid_notes,
    (SELECT count(*) FROM erp_collect_entry WHERE status = 'paid')::int AS link_payments,
    (SELECT count(*) FROM erp_enquiry WHERE status IN ('waiting', 'approved') AND held_at IS NULL)::int AS requests,
    (SELECT count(*) FROM erp_family WHERE active AND stipend_active)::int AS stipend_families,
    (SELECT count(*) FROM erp_reader WHERE status = 'waiting')::int AS readers,
    (SELECT count(*) FROM erp_signature WHERE user_id = ${president})::int AS president_signature`;
console.log("office demo filled:", {
  ...c,
  ids: { receipts: [firstId, wrongId, twiceId], approvals: [changeId, deleteId], letters: [neftId, signId], paid: paidIds, link: linkId, requests: enquiryIds, families: familyIds, reader: readerId },
});
for (const line of said) console.log("note:", line);
