-- PSWS office (the ERP).
--
-- Safe to run more than once: every statement only adds what is missing.
-- Money is kept in paise (bigint) so totals never round. Dates are the
-- calendar date in Pewe (IST). Nothing is ever hard-deleted from the money
-- tables: a wrong entry is cancelled, with a reason, and drops out of totals.

-- ---------------------------------------------------------------- people with access
CREATE TABLE IF NOT EXISTS erp_user (
  id            bigserial PRIMARY KEY,
  name          text        NOT NULL,
  phone         text        NOT NULL UNIQUE,      -- digits with country code, e.g. 919812345678
  role          text        NOT NULL CHECK (role IN ('admin', 'editor', 'viewer')),
  post          text,                             -- e.g. Treasurer, shown beside the name
  password_hash text,                             -- scrypt; empty until they set it from their link
  active        boolean     NOT NULL DEFAULT true,
  failed_logins int         NOT NULL DEFAULT 0,
  locked_until  timestamptz,
  last_login_at timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  created_by    bigint      REFERENCES erp_user(id)
);

CREATE TABLE IF NOT EXISTS erp_session (
  token_hash text        PRIMARY KEY,             -- sha-256 of the cookie; the cookie itself is never stored
  user_id    bigint      NOT NULL REFERENCES erp_user(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS erp_invite (
  token_hash text        PRIMARY KEY,             -- sha-256 of the link's token
  user_id    bigint      NOT NULL REFERENCES erp_user(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  used_at    timestamptz,
  created_by bigint      REFERENCES erp_user(id)
);

-- ---------------------------------------------------------------- numbering
-- One running number per kind per financial year: R/2026-27/0001, P/2026-27/0001.
CREATE TABLE IF NOT EXISTS erp_counter (
  kind    text NOT NULL,
  fy      text NOT NULL,
  last_no int  NOT NULL DEFAULT 0,
  PRIMARY KEY (kind, fy)
);

-- ---------------------------------------------------------------- families helped
CREATE TABLE IF NOT EXISTS erp_family (
  id             bigserial   PRIMARY KEY,
  name           text        NOT NULL,            -- the person the help goes to
  place          text,                            -- wadi or mohalla
  phone          text,
  people         int,                             -- how many in the household
  notes          text,
  stipend_paise  bigint      CHECK (stipend_paise IS NULL OR stipend_paise > 0),
  stipend_active boolean     NOT NULL DEFAULT false,
  active         boolean     NOT NULL DEFAULT true,
  created_at     timestamptz NOT NULL DEFAULT now(),
  created_by     bigint      REFERENCES erp_user(id),
  updated_at     timestamptz,
  updated_by     bigint      REFERENCES erp_user(id)
);

CREATE TABLE IF NOT EXISTS erp_request (
  id             bigserial   PRIMARY KEY,
  family_id      bigint      NOT NULL REFERENCES erp_family(id),
  kind           text        NOT NULL CHECK (kind IN ('medical', 'stipend', 'education', 'livelihood', 'emergency', 'other')),
  asked_on       date        NOT NULL,
  asked_paise    bigint      CHECK (asked_paise IS NULL OR asked_paise > 0),
  details        text,
  status         text        NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'approved', 'declined', 'done')),
  approved_paise bigint      CHECK (approved_paise IS NULL OR approved_paise > 0),
  decided_on     date,
  decision_note  text,
  created_at     timestamptz NOT NULL DEFAULT now(),
  created_by     bigint      REFERENCES erp_user(id),
  updated_at     timestamptz,
  updated_by     bigint      REFERENCES erp_user(id)
);

-- ---------------------------------------------------------------- village works
CREATE TABLE IF NOT EXISTS erp_work (
  id           bigserial   PRIMARY KEY,
  name         text        NOT NULL,
  place        text,
  status       text        NOT NULL DEFAULT 'running' CHECK (status IN ('planned', 'running', 'done')),
  started_on   date,
  finished_on  date,
  budget_paise bigint      CHECK (budget_paise IS NULL OR budget_paise > 0),
  notes        text,
  created_at   timestamptz NOT NULL DEFAULT now(),
  created_by   bigint      REFERENCES erp_user(id),
  updated_at   timestamptz,
  updated_by   bigint      REFERENCES erp_user(id)
);

-- ---------------------------------------------------------------- money
CREATE TABLE IF NOT EXISTS erp_money_in (
  id            bigserial   PRIMARY KEY,
  receipt_no    text        NOT NULL UNIQUE,
  fy            text        NOT NULL,
  on_date       date        NOT NULL,
  from_name     text        NOT NULL,
  from_phone    text,
  from_place    text,
  amount_paise  bigint      NOT NULL CHECK (amount_paise > 0),
  head          text        NOT NULL CHECK (head IN ('zakat', 'donation', 'development', 'other')),
  method        text        NOT NULL CHECK (method IN ('cash', 'upi', 'bank', 'cheque')),
  reference     text,
  note          text,
  cancelled_at  timestamptz,
  cancelled_by  bigint      REFERENCES erp_user(id),
  cancel_reason text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  created_by    bigint      REFERENCES erp_user(id),
  updated_at    timestamptz,
  updated_by    bigint      REFERENCES erp_user(id)
);
CREATE INDEX IF NOT EXISTS erp_money_in_date ON erp_money_in (on_date DESC);

CREATE TABLE IF NOT EXISTS erp_money_out (
  id            bigserial   PRIMARY KEY,
  voucher_no    text        NOT NULL UNIQUE,
  fy            text        NOT NULL,
  on_date       date        NOT NULL,
  paid_to       text        NOT NULL,
  amount_paise  bigint      NOT NULL CHECK (amount_paise > 0),
  head          text        NOT NULL CHECK (head IN ('zakat', 'donation', 'development', 'other')),
  purpose       text        NOT NULL CHECK (purpose IN ('stipend', 'medical', 'education', 'livelihood', 'emergency', 'works', 'office', 'bank', 'other')),
  method        text        NOT NULL CHECK (method IN ('cash', 'upi', 'bank', 'cheque')),
  reference     text,
  family_id     bigint      REFERENCES erp_family(id),
  request_id    bigint      REFERENCES erp_request(id),
  work_id       bigint      REFERENCES erp_work(id),
  stipend_month text        CHECK (stipend_month IS NULL OR stipend_month ~ '^[0-9]{4}-[0-9]{2}$'),
  note          text,
  cancelled_at  timestamptz,
  cancelled_by  bigint      REFERENCES erp_user(id),
  cancel_reason text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  created_by    bigint      REFERENCES erp_user(id),
  updated_at    timestamptz,
  updated_by    bigint      REFERENCES erp_user(id)
);
CREATE INDEX IF NOT EXISTS erp_money_out_date ON erp_money_out (on_date DESC);
CREATE INDEX IF NOT EXISTS erp_money_out_family ON erp_money_out (family_id);
CREATE INDEX IF NOT EXISTS erp_money_out_work ON erp_money_out (work_id);
-- a family's stipend is paid once a month, however many times the run is pressed
CREATE UNIQUE INDEX IF NOT EXISTS erp_money_out_stipend_once
  ON erp_money_out (family_id, stipend_month)
  WHERE stipend_month IS NOT NULL AND cancelled_at IS NULL;

-- ---------------------------------------------------------------- members, meetings
CREATE TABLE IF NOT EXISTS erp_member (
  id         bigserial   PRIMARY KEY,
  name       text        NOT NULL,
  phone      text,
  lives_in   text,                                -- Pewe, Mumbai, Dubai...
  post       text,                                -- committee post, if any
  notes      text,
  active     boolean     NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by bigint      REFERENCES erp_user(id),
  updated_at timestamptz,
  updated_by bigint      REFERENCES erp_user(id)
);

CREATE TABLE IF NOT EXISTS erp_meeting (
  id          bigserial   PRIMARY KEY,
  on_date     date        NOT NULL,
  kind        text        NOT NULL CHECK (kind IN ('meeting', 'notice')),
  title       text        NOT NULL,
  body        text,                               -- notes and decisions
  for_website boolean     NOT NULL DEFAULT false, -- to go on the website's notice board
  created_at  timestamptz NOT NULL DEFAULT now(),
  created_by  bigint      REFERENCES erp_user(id),
  updated_at  timestamptz,
  updated_by  bigint      REFERENCES erp_user(id)
);

-- ---------------------------------------------------------------- history
-- One plain line for everything anyone adds, changes or cancels.
CREATE TABLE IF NOT EXISTS erp_audit (
  id        bigserial   PRIMARY KEY,
  at        timestamptz NOT NULL DEFAULT now(),
  user_id   bigint      REFERENCES erp_user(id),
  action    text        NOT NULL,
  entity    text        NOT NULL,
  entity_id bigint,
  summary   text        NOT NULL
);
CREATE INDEX IF NOT EXISTS erp_audit_at ON erp_audit (at DESC);

-- ---------------------------------------------------------------- first sign-in without a link
-- The Gmail a committee member gave in the members' details form. With their
-- mobile number it lets them choose their own password the first time.
ALTER TABLE erp_user ADD COLUMN IF NOT EXISTS first_email text;

-- ---------------------------------------------------------------- what "Other" was
-- When someone picks Other, they type what it is; that text is kept here.
ALTER TABLE erp_money_in  ADD COLUMN IF NOT EXISTS head_other text;
ALTER TABLE erp_money_out ADD COLUMN IF NOT EXISTS head_other text;
ALTER TABLE erp_money_out ADD COLUMN IF NOT EXISTS purpose_other text;
ALTER TABLE erp_request   ADD COLUMN IF NOT EXISTS kind_other text;

-- ---------------------------------------------------------------- approvals by the four
-- Deleting or changing a receipt or payment, and removing a family, member
-- or work, waits for every approver. A request is open for seven days.
ALTER TABLE erp_user ADD COLUMN IF NOT EXISTS approver boolean NOT NULL DEFAULT false;
-- sees the full books, with the names of the families helped (set by the website owner)
ALTER TABLE erp_user ADD COLUMN IF NOT EXISTS full_books boolean NOT NULL DEFAULT false;
ALTER TABLE erp_work ADD COLUMN IF NOT EXISTS removed_at timestamptz;

CREATE TABLE IF NOT EXISTS erp_approval (
  id           bigserial   PRIMARY KEY,
  entity       text        NOT NULL,               -- money_in, money_out, transfer, family, member, work, month, opening
  entity_id    bigint,
  entity_key   text        NOT NULL,               -- entity and id (or month) as one text, for "one open request each"
  action       text        NOT NULL CHECK (action IN ('delete', 'change', 'remove', 'reopen')),
  summary      text        NOT NULL,               -- what it is, in one line
  change_lines text,                               -- for a change: "Amount: ₹1,000 → ₹1,500", one per line
  changes      jsonb,                              -- for a change: the new values, applied once approved
  reason       text        NOT NULL,
  approvers    bigint[]    NOT NULL,               -- who must approve, fixed when it was asked
  asked_by     bigint      REFERENCES erp_user(id),
  asked_at     timestamptz NOT NULL DEFAULT now(),
  expires_at   timestamptz NOT NULL,
  status       text        NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'approved', 'expired', 'withdrawn')),
  closed_at    timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS erp_approval_one_open ON erp_approval (entity_key) WHERE status = 'waiting';
CREATE INDEX IF NOT EXISTS erp_approval_status ON erp_approval (status, asked_at DESC);

CREATE TABLE IF NOT EXISTS erp_approval_vote (
  approval_id bigint      NOT NULL REFERENCES erp_approval(id),
  user_id     bigint      NOT NULL REFERENCES erp_user(id),
  vote        text        NOT NULL CHECK (vote IN ('yes', 'no')),
  note        text,
  at          timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (approval_id, user_id)
);

-- ---------------------------------------------------------------- the books
-- Corrections: what an approved change or deletion did, shown in the cash book on the day it was approved.
CREATE TABLE IF NOT EXISTS erp_correction (
  id           bigserial   PRIMARY KEY,
  on_date      date        NOT NULL,
  dir          text        NOT NULL CHECK (dir IN ('in', 'out', 'transfer')),
  entity_id    bigint      NOT NULL,
  no           text        NOT NULL,
  what         text        NOT NULL,
  before_paise bigint      NOT NULL DEFAULT 0,
  after_paise  bigint      NOT NULL DEFAULT 0,
  approval_id  bigint      REFERENCES erp_approval(id),
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS erp_correction_date ON erp_correction (on_date DESC);

-- Money moved between cash in hand and the bank. Not income or spending, so no fund.
CREATE TABLE IF NOT EXISTS erp_transfer (
  id            bigserial   PRIMARY KEY,
  transfer_no   text        NOT NULL UNIQUE,      -- T/2026-27/0001
  fy            text        NOT NULL,
  on_date       date        NOT NULL,
  direction     text        NOT NULL CHECK (direction IN ('to_bank', 'to_cash')),
  amount_paise  bigint      NOT NULL CHECK (amount_paise > 0),
  note          text,
  cancelled_at  timestamptz,
  cancelled_by  bigint      REFERENCES erp_user(id),
  cancel_reason text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  created_by    bigint      REFERENCES erp_user(id)
);
CREATE INDEX IF NOT EXISTS erp_transfer_date ON erp_transfer (on_date DESC);

-- What the Society had on the day the office started counting: in cash and in the bank, and in each fund.
CREATE TABLE IF NOT EXISTS erp_opening (
  id                 int         PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  on_date            date        NOT NULL,
  cash_paise         bigint      NOT NULL DEFAULT 0,
  bank_paise         bigint      NOT NULL DEFAULT 0,
  zakat_paise        bigint      NOT NULL DEFAULT 0,
  donation_paise     bigint      NOT NULL DEFAULT 0,
  development_paise  bigint      NOT NULL DEFAULT 0,
  other_paise        bigint      NOT NULL DEFAULT 0,
  set_by             bigint      REFERENCES erp_user(id),
  set_at             timestamptz NOT NULL DEFAULT now()
);

-- Month closing: checked against the bank statement and the cash counted, then closed.
CREATE TABLE IF NOT EXISTS erp_month (
  month                text        PRIMARY KEY CHECK (month ~ '^[0-9]{4}-[0-9]{2}$'),
  status               text        NOT NULL CHECK (status IN ('closed', 'open')),
  cash_book_paise      bigint      NOT NULL,
  bank_book_paise      bigint      NOT NULL,
  cash_counted_paise   bigint      NOT NULL,
  bank_statement_paise bigint      NOT NULL,
  note                 text,
  closed_by            bigint      REFERENCES erp_user(id),
  closed_at            timestamptz NOT NULL DEFAULT now(),
  reopened_at          timestamptz
);

-- ---------------------------------------------------------------- the members' portal
-- Every member has a PSWS number of their own (PSWS-48213) and a page of
-- their own: what they gave, what they received, and asks for collections,
-- Zakat and help. The office's people are members too. The number says who
-- someone is; signing in still needs their password.
ALTER TABLE erp_user ADD COLUMN IF NOT EXISTS member_no    text;
ALTER TABLE erp_user ADD COLUMN IF NOT EXISTS lives_in     text;
ALTER TABLE erp_user ADD COLUMN IF NOT EXISTS member_since date;
CREATE UNIQUE INDEX IF NOT EXISTS erp_user_member_no ON erp_user (member_no) WHERE member_no IS NOT NULL;
-- a member has a portal and no say in the office
ALTER TABLE erp_user DROP CONSTRAINT IF EXISTS erp_user_role_check;
ALTER TABLE erp_user ADD CONSTRAINT erp_user_role_check CHECK (role IN ('admin', 'editor', 'viewer', 'member'));

-- An ask: a collection for a cause, a Zakat appeal, or a private ask for help.
-- It is seen by every member only once two approvers say yes.
CREATE TABLE IF NOT EXISTS erp_ask (
  id           bigserial   PRIMARY KEY,
  kind         text        NOT NULL CHECK (kind IN ('collection', 'zakat', 'help')),
  title        text        NOT NULL,
  story        text,                              -- why, as members see it; a Zakat appeal never names the family
  private_note text,                              -- who it is for: the office and the approvers only
  family_id    bigint      REFERENCES erp_family(id),
  target_paise bigint      CHECK (target_paise IS NULL OR target_paise > 0),
  head         text        NOT NULL CHECK (head IN ('zakat', 'donation', 'development', 'other')),
  closes_on    date,
  status       text        NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'live', 'closed', 'declined', 'withdrawn')),
  asked_by     bigint      REFERENCES erp_user(id),
  asked_at     timestamptz NOT NULL DEFAULT now(),
  live_at      timestamptz,
  closed_at    timestamptz,
  closed_by    bigint      REFERENCES erp_user(id),
  closing_note text                               -- how the money was spent, shown to everyone
);
CREATE INDEX IF NOT EXISTS erp_ask_status ON erp_ask (status, asked_at DESC);

CREATE TABLE IF NOT EXISTS erp_ask_vote (
  ask_id  bigint      NOT NULL REFERENCES erp_ask(id),
  user_id bigint      NOT NULL REFERENCES erp_user(id),
  vote    text        NOT NULL CHECK (vote IN ('yes', 'no')),
  note    text,
  at      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (ask_id, user_id)
);

-- "I sent ₹1,000": a member's word that they paid PSWS, until the Treasurer finds it and it becomes a receipt.
CREATE TABLE IF NOT EXISTS erp_pledge (
  id           bigserial   PRIMARY KEY,
  member_id    bigint      NOT NULL REFERENCES erp_user(id),
  ask_id       bigint      REFERENCES erp_ask(id),       -- empty: a gift to a fund rather than to an ask
  amount_paise bigint      NOT NULL CHECK (amount_paise > 0),
  head         text        NOT NULL CHECK (head IN ('zakat', 'donation', 'development', 'other')),
  method       text        NOT NULL CHECK (method IN ('cash', 'upi', 'bank', 'cheque')),
  reference    text,                                     -- the UPI or cheque number
  sent_on      date        NOT NULL,
  show_name    boolean     NOT NULL DEFAULT false,       -- their name beside it on everyone's screen
  status       text        NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'confirmed', 'not_found', 'withdrawn')),
  money_in_id  bigint      REFERENCES erp_money_in(id),  -- the receipt, once found
  checked_by   bigint      REFERENCES erp_user(id),
  checked_at   timestamptz,
  check_note   text,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS erp_pledge_status ON erp_pledge (status, created_at);

-- Who gave, who received, and which ask the money was for.
ALTER TABLE erp_money_in  ADD COLUMN IF NOT EXISTS member_id bigint REFERENCES erp_user(id);
ALTER TABLE erp_money_in  ADD COLUMN IF NOT EXISTS ask_id    bigint REFERENCES erp_ask(id);
ALTER TABLE erp_money_out ADD COLUMN IF NOT EXISTS member_id bigint REFERENCES erp_user(id);
ALTER TABLE erp_money_out ADD COLUMN IF NOT EXISTS ask_id    bigint REFERENCES erp_ask(id);
ALTER TABLE erp_family    ADD COLUMN IF NOT EXISTS member_id bigint REFERENCES erp_user(id);
CREATE INDEX IF NOT EXISTS erp_money_in_member ON erp_money_in (member_id) WHERE member_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS erp_money_in_ask ON erp_money_in (ask_id) WHERE ask_id IS NOT NULL;

-- What everyone sees happening. Written as it happens, already without the names that are private.
CREATE TABLE IF NOT EXISTS erp_feed (
  id     bigserial   PRIMARY KEY,
  at     timestamptz NOT NULL DEFAULT now(),
  kind   text        NOT NULL CHECK (kind IN ('live', 'gift', 'target', 'closed', 'notice')),
  ask_id bigint      REFERENCES erp_ask(id),
  line   text        NOT NULL
);
CREATE INDEX IF NOT EXISTS erp_feed_at ON erp_feed (at DESC);

-- A member asking the office to change their details.
CREATE TABLE IF NOT EXISTS erp_member_message (
  id        bigserial   PRIMARY KEY,
  member_id bigint      NOT NULL REFERENCES erp_user(id),
  body      text        NOT NULL,
  at        timestamptz NOT NULL DEFAULT now(),
  done_at   timestamptz,
  done_by   bigint      REFERENCES erp_user(id)
);

-- ---------------------------------------------------------------- money a member collected from others
-- Handed in by a member who gathered it from several people: it counts for the
-- ask, and as that member's collection, never as their own gift.
ALTER TABLE erp_money_in ADD COLUMN IF NOT EXISTS collected_by bigint REFERENCES erp_user(id);
ALTER TABLE erp_money_in ADD COLUMN IF NOT EXISTS people      int CHECK (people IS NULL OR people > 0);  -- how many gave it
ALTER TABLE erp_money_in ADD COLUMN IF NOT EXISTS givers_note text;                                      -- who gave: the office only
ALTER TABLE erp_money_in ADD COLUMN IF NOT EXISTS name_hidden boolean NOT NULL DEFAULT false;             -- the giver or collector asked not to be named
ALTER TABLE erp_pledge   ADD COLUMN IF NOT EXISTS collected   boolean NOT NULL DEFAULT false;
ALTER TABLE erp_pledge   ADD COLUMN IF NOT EXISTS people      int CHECK (people IS NULL OR people > 0);
ALTER TABLE erp_pledge   ADD COLUMN IF NOT EXISTS givers_note text;
CREATE INDEX IF NOT EXISTS erp_money_in_collected_by ON erp_money_in (collected_by) WHERE collected_by IS NOT NULL;

-- ---------------------------------------------------------------- the PSWS Accountant
-- One account for the job, not for a person. Only it records money coming in
-- and going out, and confirms members' gifts against the bank; everyone else in
-- the office sees the money and cannot add to it. Whoever holds the account now
-- is held_by, and the history keeps who held it for each thing it did.
ALTER TABLE erp_user DROP CONSTRAINT IF EXISTS erp_user_role_check;
ALTER TABLE erp_user ADD CONSTRAINT erp_user_role_check CHECK (role IN ('admin', 'editor', 'viewer', 'member', 'accountant'));
ALTER TABLE erp_user ADD COLUMN IF NOT EXISTS held_by    bigint REFERENCES erp_user(id);  -- empty: the website owner
ALTER TABLE erp_user ADD COLUMN IF NOT EXISTS held_since timestamptz;
INSERT INTO erp_user (name, phone, role) VALUES ('PSWS Accountant', 'accountant', 'accountant')
  ON CONFLICT (phone) DO NOTHING;
ALTER TABLE erp_audit ADD COLUMN IF NOT EXISTS held_by bigint REFERENCES erp_user(id);

-- ---------------------------------------------------------------- pictures: payment screenshots and photos on asks
-- Kept in the database, behind the sign-in, never at a public address: a
-- payment screenshot shows a bank account.
CREATE TABLE IF NOT EXISTS erp_file (
  id          bigserial   PRIMARY KEY,
  kind        text        NOT NULL CHECK (kind IN ('proof', 'ask_photo')),
  mime        text        NOT NULL CHECK (mime IN ('image/jpeg', 'image/png', 'image/webp')),
  bytes       bytea       NOT NULL,
  width       int,
  height      int,
  caption     text,
  ask_id      bigint      REFERENCES erp_ask(id),
  uploaded_by bigint      REFERENCES erp_user(id),
  uploaded_at timestamptz NOT NULL DEFAULT now(),
  removed_at  timestamptz,
  removed_by  bigint      REFERENCES erp_user(id)
);
CREATE INDEX IF NOT EXISTS erp_file_ask ON erp_file (ask_id, uploaded_at) WHERE ask_id IS NOT NULL AND removed_at IS NULL;

-- ---------------------------------------------------------------- fuller money details
-- "Other" for how money came or went, the bank it came through, the country
-- it was sent from, and the currency when it was not rupees. The books stay in
-- rupees: a gift in another currency waits until the Accountant types the
-- rupees that arrived. The names of the people a member collected from are kept
-- one by one, for the receipt.
ALTER TABLE erp_money_in  DROP CONSTRAINT IF EXISTS erp_money_in_method_check;
ALTER TABLE erp_money_in  ADD CONSTRAINT erp_money_in_method_check CHECK (method IN ('cash', 'upi', 'bank', 'cheque', 'other'));
ALTER TABLE erp_money_out DROP CONSTRAINT IF EXISTS erp_money_out_method_check;
ALTER TABLE erp_money_out ADD CONSTRAINT erp_money_out_method_check CHECK (method IN ('cash', 'upi', 'bank', 'cheque', 'other'));
ALTER TABLE erp_pledge    DROP CONSTRAINT IF EXISTS erp_pledge_method_check;
ALTER TABLE erp_pledge    ADD CONSTRAINT erp_pledge_method_check CHECK (method IN ('cash', 'upi', 'bank', 'cheque', 'other'));

ALTER TABLE erp_money_in  ADD COLUMN IF NOT EXISTS method_other  text;
ALTER TABLE erp_money_in  ADD COLUMN IF NOT EXISTS bank_name     text;
ALTER TABLE erp_money_in  ADD COLUMN IF NOT EXISTS country       text;          -- empty: India
ALTER TABLE erp_money_in  ADD COLUMN IF NOT EXISTS currency      text;          -- empty: rupees
ALTER TABLE erp_money_in  ADD COLUMN IF NOT EXISTS sent_amount   numeric(14, 2) CHECK (sent_amount IS NULL OR sent_amount > 0);
ALTER TABLE erp_money_in  ADD COLUMN IF NOT EXISTS givers        text[];
ALTER TABLE erp_money_in  ADD COLUMN IF NOT EXISTS givers_hidden boolean NOT NULL DEFAULT false;
ALTER TABLE erp_money_out ADD COLUMN IF NOT EXISTS method_other  text;
ALTER TABLE erp_money_out ADD COLUMN IF NOT EXISTS bank_name     text;

ALTER TABLE erp_pledge ADD COLUMN IF NOT EXISTS head_other    text;
ALTER TABLE erp_pledge ADD COLUMN IF NOT EXISTS method_other  text;
ALTER TABLE erp_pledge ADD COLUMN IF NOT EXISTS bank_name     text;
ALTER TABLE erp_pledge ADD COLUMN IF NOT EXISTS country       text;
ALTER TABLE erp_pledge ADD COLUMN IF NOT EXISTS currency      text;
ALTER TABLE erp_pledge ADD COLUMN IF NOT EXISTS sent_amount   numeric(14, 2) CHECK (sent_amount IS NULL OR sent_amount > 0);
ALTER TABLE erp_pledge ADD COLUMN IF NOT EXISTS givers        text[];
ALTER TABLE erp_pledge ADD COLUMN IF NOT EXISTS givers_hidden boolean NOT NULL DEFAULT false;
ALTER TABLE erp_pledge ADD COLUMN IF NOT EXISTS proof_id      bigint REFERENCES erp_file(id);
-- a gift in another currency has no rupee amount until it is found in the bank
ALTER TABLE erp_pledge ALTER COLUMN amount_paise DROP NOT NULL;
ALTER TABLE erp_pledge DROP CONSTRAINT IF EXISTS erp_pledge_some_amount;
ALTER TABLE erp_pledge ADD CONSTRAINT erp_pledge_some_amount CHECK (amount_paise IS NOT NULL OR sent_amount IS NOT NULL);

-- ---------------------------------------------------------------- "I'm coming"
CREATE TABLE IF NOT EXISTS erp_meeting_reply (
  meeting_id bigint      NOT NULL REFERENCES erp_meeting(id),
  user_id    bigint      NOT NULL REFERENCES erp_user(id),
  coming     boolean     NOT NULL,
  at         timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (meeting_id, user_id)
);

-- ---------------------------------------------------------------- minutes on the letterhead
-- A meeting's minutes, kept with it: the objective, the discussion, the
-- decisions, the action points and the next steps. Empty for most meetings.
ALTER TABLE erp_meeting ADD COLUMN IF NOT EXISTS minutes jsonb;

-- ---------------------------------------------------------------- Zakat medical help
-- A medical request: the hospital, whether the patient is admitted (IPD; the
-- Zakat slab covers only them) and the hospital's bill or estimate. The amount
-- asked is then the Zakat share by the slab, paid straight to the hospital.
ALTER TABLE erp_request ADD COLUMN IF NOT EXISTS hospital   text;
ALTER TABLE erp_request ADD COLUMN IF NOT EXISTS admitted   boolean;
ALTER TABLE erp_request ADD COLUMN IF NOT EXISTS bill_paise bigint CHECK (bill_paise IS NULL OR bill_paise > 0);

-- ---------------------------------------------------------------- promised, not sent yet
-- The Ramadan sheet's "Committed": a gift promised to an appeal, by a member
-- for themselves or for someone they know. It counts as promised until the
-- money is sent and recorded ("sent", with that record), or it is dropped.
CREATE TABLE IF NOT EXISTS erp_promise (
  id           bigserial   PRIMARY KEY,
  ask_id       bigint      NOT NULL REFERENCES erp_ask(id),
  member_id    bigint      NOT NULL REFERENCES erp_user(id),
  giver_name   text,                               -- empty: the member's own promise
  country      text,
  amount_paise bigint      NOT NULL CHECK (amount_paise > 0),
  note         text,
  status       text        NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'sent', 'dropped')),
  pledge_id    bigint      REFERENCES erp_pledge(id),
  created_at   timestamptz NOT NULL DEFAULT now(),
  closed_at    timestamptz
);
CREATE INDEX IF NOT EXISTS erp_promise_ask ON erp_promise (ask_id, status);

-- ---------------------------------------------------------------- notifications on the phone
-- One row for every phone a person turned notifications on from. The address
-- and keys are what the phone's browser gave; a message to it is sealed with
-- those keys, so the push service in between reads nothing. Nothing is sent
-- that the person could not see on their own page.
CREATE TABLE IF NOT EXISTS erp_push (
  id         bigserial   PRIMARY KEY,
  user_id    bigint      NOT NULL REFERENCES erp_user(id) ON DELETE CASCADE,
  endpoint   text        NOT NULL UNIQUE,
  p256dh     text        NOT NULL,
  auth       text        NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_ok_at timestamptz,
  failed     int         NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS erp_push_user ON erp_push (user_id);

-- ---------------------------------------------------------------- requests from the website
-- Anyone in the village can ask PSWS for help from the website, without a
-- login. The office rings them back. Nothing here is ever shown in public,
-- and the name and number are seen only by those who see families' names.
CREATE TABLE IF NOT EXISTS erp_enquiry (
  id         bigserial   PRIMARY KEY,
  name       text        NOT NULL,            -- who needs the help
  phone      text        NOT NULL,            -- digits with country code
  place      text,                            -- wadi or town
  by_name    text,                            -- who wrote in, when it is for someone else
  by_phone   text,
  kind       text        NOT NULL CHECK (kind IN ('medical', 'stipend', 'education', 'livelihood', 'emergency', 'other')),
  details    text        NOT NULL,
  photo_id   bigint      REFERENCES erp_file(id),
  ip_hash    text,                            -- only to slow a flood down; never shown
  created_at timestamptz NOT NULL DEFAULT now(),
  closed_at  timestamptz,
  closed_by  bigint      REFERENCES erp_user(id),
  close_note text
);
CREATE INDEX IF NOT EXISTS erp_enquiry_open ON erp_enquiry (created_at) WHERE closed_at IS NULL;
-- a photo of a bill or a paper sent with a request
ALTER TABLE erp_file DROP CONSTRAINT IF EXISTS erp_file_kind_check;
ALTER TABLE erp_file ADD CONSTRAINT erp_file_kind_check CHECK (kind IN ('proof', 'ask_photo', 'enquiry'));

-- ---------------------------------------------------------------- a request stands on its own
-- Help is asked for a person, by that person or by someone writing in for
-- them; the money, when approved, goes to the college, the hospital or the
-- household's own account, never into anyone's hand. A request carries who
-- is to be paid, is rung back, decided, paid and done, all on the one row.
-- The office types in the ones that arrive on WhatsApp or at the door.
ALTER TABLE erp_enquiry ADD COLUMN IF NOT EXISTS status         text NOT NULL DEFAULT 'waiting'
  CHECK (status IN ('waiting', 'approved', 'declined', 'paid', 'done'));
ALTER TABLE erp_enquiry ADD COLUMN IF NOT EXISTS source         text NOT NULL DEFAULT 'website' CHECK (source IN ('website', 'office'));
ALTER TABLE erp_enquiry ADD COLUMN IF NOT EXISTS created_by     bigint REFERENCES erp_user(id);
ALTER TABLE erp_enquiry ADD COLUMN IF NOT EXISTS pay_to         text;            -- the college, hospital or shop to be paid
ALTER TABLE erp_enquiry ADD COLUMN IF NOT EXISTS pay_account    text;            -- its account number, as on the letter
ALTER TABLE erp_enquiry ADD COLUMN IF NOT EXISTS pay_ifsc       text;
ALTER TABLE erp_enquiry ADD COLUMN IF NOT EXISTS pay_bank       text;
ALTER TABLE erp_enquiry ADD COLUMN IF NOT EXISTS asked_paise    bigint CHECK (asked_paise IS NULL OR asked_paise > 0);
ALTER TABLE erp_enquiry ADD COLUMN IF NOT EXISTS approved_paise bigint CHECK (approved_paise IS NULL OR approved_paise > 0);
ALTER TABLE erp_enquiry ADD COLUMN IF NOT EXISTS called_at      timestamptz;
ALTER TABLE erp_enquiry ADD COLUMN IF NOT EXISTS called_by      bigint REFERENCES erp_user(id);
ALTER TABLE erp_enquiry ADD COLUMN IF NOT EXISTS call_note      text;
ALTER TABLE erp_enquiry ADD COLUMN IF NOT EXISTS decided_at     timestamptz;
ALTER TABLE erp_enquiry ADD COLUMN IF NOT EXISTS decided_by     bigint REFERENCES erp_user(id);
ALTER TABLE erp_enquiry ADD COLUMN IF NOT EXISTS decision_note  text;
-- the papers sent with a request: up to three
ALTER TABLE erp_file ADD COLUMN IF NOT EXISTS enquiry_id bigint REFERENCES erp_enquiry(id);
CREATE INDEX IF NOT EXISTS erp_file_enquiry ON erp_file (enquiry_id) WHERE enquiry_id IS NOT NULL AND removed_at IS NULL;
-- the payment that settled a request
ALTER TABLE erp_money_out ADD COLUMN IF NOT EXISTS enquiry_id bigint REFERENCES erp_enquiry(id);
-- written in for someone else, the person's own number may be missing: the writer's is the one rung
ALTER TABLE erp_enquiry ALTER COLUMN phone DROP NOT NULL;
-- where the person is: country and state, with the village or town; a PDF may come as a paper
ALTER TABLE erp_enquiry ADD COLUMN IF NOT EXISTS country text;
ALTER TABLE erp_enquiry ADD COLUMN IF NOT EXISTS state   text;
ALTER TABLE erp_file DROP CONSTRAINT IF EXISTS erp_file_mime_check;
ALTER TABLE erp_file ADD CONSTRAINT erp_file_mime_check CHECK (mime IN ('image/jpeg', 'image/png', 'image/webp', 'application/pdf'));
-- where the giver lives, finer than the country: the emirate, state or province
ALTER TABLE erp_money_in ADD COLUMN IF NOT EXISTS state text;
-- the language a request came in, and when the person was told the decision
ALTER TABLE erp_enquiry ADD COLUMN IF NOT EXISTS lang    text;
ALTER TABLE erp_enquiry ADD COLUMN IF NOT EXISTS told_at timestamptz;
ALTER TABLE erp_enquiry ADD COLUMN IF NOT EXISTS told_by integer REFERENCES erp_user(id);
-- small settings the office keeps: the jamaat times at the village, by name (namaz_fajr, namaz_zuhr, ...)
CREATE TABLE IF NOT EXISTS erp_setting (
  key        text PRIMARY KEY,
  value      text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by integer REFERENCES erp_user(id)
);
-- the check a request gets before the committee hears of it: its verdict and note; held ones wait for the office
ALTER TABLE erp_enquiry ADD COLUMN IF NOT EXISTS check_verdict text;
ALTER TABLE erp_enquiry ADD COLUMN IF NOT EXISTS check_note    text;
ALTER TABLE erp_enquiry ADD COLUMN IF NOT EXISTS held_at       timestamptz;

-- ---------------------------------------------------------------- the Pewe board
-- Public posts: a marriage, a death, a function, Pewe's news, a job, someone
-- looking for work, a graduate, something for sale or needed, and numbers for
-- the directory. From the website a post waits until one committee member puts
-- it up; from the office it goes up at once. ends_on is when it comes off the
-- board (null: stays). The sender's own mobile is for the office only;
-- contact is the Indian number they chose to show. A CV is kept in erp_file,
-- seen only by the office.
CREATE TABLE IF NOT EXISTS erp_post (
  id            bigserial   PRIMARY KEY,
  kind          text        NOT NULL CHECK (kind IN ('marriage', 'death', 'function', 'news', 'vacancy', 'seeking', 'graduate', 'sale', 'wanted', 'directory')),
  title         text        NOT NULL,
  body          text,
  event_on      date,
  field         text,
  place         text,
  contact       text,
  name          text        NOT NULL,
  phone         text,
  status        text        NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'live', 'declined', 'removed')),
  source        text        NOT NULL DEFAULT 'website' CHECK (source IN ('website', 'office')),
  ip_hash       text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  created_by    bigint      REFERENCES erp_user(id),
  decided_at    timestamptz,
  decided_by    bigint      REFERENCES erp_user(id),
  decision_note text,
  ends_on       date
);
CREATE INDEX IF NOT EXISTS erp_post_board ON erp_post (status, kind, ends_on);
ALTER TABLE erp_file ADD COLUMN IF NOT EXISTS post_id bigint REFERENCES erp_post(id);
ALTER TABLE erp_file DROP CONSTRAINT IF EXISTS erp_file_kind_check;
ALTER TABLE erp_file ADD CONSTRAINT erp_file_kind_check CHECK (kind IN ('proof', 'ask_photo', 'enquiry', 'cv'));
-- More kinds on the board: lost and found, a scheme or scholarship, a blood donor.
ALTER TABLE erp_post DROP CONSTRAINT IF EXISTS erp_post_kind_check;
ALTER TABLE erp_post ADD CONSTRAINT erp_post_kind_check CHECK (kind IN ('marriage', 'death', 'function', 'news', 'vacancy', 'seeking', 'graduate', 'sale', 'wanted', 'directory', 'lost', 'scheme', 'blood'));

-- ---------------------------------------------------------------- "I have paid" from the Donate page
-- A donor tells the office they have paid. The Accountant finds it in the
-- bank and makes the receipt from it (money_in_id), or marks it not found.
CREATE TABLE IF NOT EXISTS erp_paid_note (
  id            bigserial   PRIMARY KEY,
  name          text        NOT NULL,
  phone         text        NOT NULL,
  fund          text        NOT NULL CHECK (fund IN ('zakat', 'donation', 'development', 'membership')),
  amount_paise  bigint      NOT NULL CHECK (amount_paise > 0),
  reference     text        NOT NULL,
  paid_on       date        NOT NULL,
  status        text        NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'found', 'not_found')),
  money_in_id   bigint      REFERENCES erp_money_in(id),
  checked_by    bigint      REFERENCES erp_user(id),
  checked_at    timestamptz,
  check_note    text,
  ip_hash       text,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS erp_paid_note_status ON erp_paid_note (status, created_at);
ALTER TABLE erp_file ADD COLUMN IF NOT EXISTS paid_id bigint REFERENCES erp_paid_note(id);
ALTER TABLE erp_file DROP CONSTRAINT IF EXISTS erp_file_kind_check;
ALTER TABLE erp_file ADD CONSTRAINT erp_file_kind_check CHECK (kind IN ('proof', 'ask_photo', 'enquiry', 'cv', 'paid'));
-- A Pewe tournament or match on the board, shown on the Cricket page too.
ALTER TABLE erp_post DROP CONSTRAINT IF EXISTS erp_post_kind_check;
ALTER TABLE erp_post ADD CONSTRAINT erp_post_kind_check CHECK (kind IN ('marriage', 'death', 'function', 'news', 'vacancy', 'seeking', 'graduate', 'sale', 'wanted', 'directory', 'lost', 'scheme', 'blood', 'tournament'));

-- ---------------------------------------------------------------- a photo or a PDF on a board post
-- A wedding card, a poster, a photo of what is for sale: kept with the post
-- and shown on it once a committee member puts it up. A CV stays 'cv',
-- seen only by the office.
ALTER TABLE erp_file DROP CONSTRAINT IF EXISTS erp_file_kind_check;
ALTER TABLE erp_file ADD CONSTRAINT erp_file_kind_check CHECK (kind IN ('proof', 'ask_photo', 'enquiry', 'cv', 'paid', 'post'));

-- ---------------------------------------------------------------- village work, and an email to reply to
-- Village work needed (a road light, water, a repair) goes on the board like
-- any post: the committee checks it first. A request for help and a post may
-- carry the sender's email, for the office only: the note that it came, and the reply.
ALTER TABLE erp_post DROP CONSTRAINT IF EXISTS erp_post_kind_check;
ALTER TABLE erp_post ADD CONSTRAINT erp_post_kind_check CHECK (kind IN ('marriage', 'death', 'function', 'news', 'vacancy', 'seeking', 'graduate', 'sale', 'wanted', 'directory', 'lost', 'scheme', 'blood', 'tournament', 'work'));
ALTER TABLE erp_post    ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE erp_enquiry ADD COLUMN IF NOT EXISTS email text;

-- ---------------------------------------------------------------- "Who will win?" on the Cricket page
-- A guess on a big match (or India's next) before it starts: one a mobile a
-- match, changeable until the start. The winner is kept in erp_setting
-- (cricket_result:<match>) once the live feed says the match is over; a
-- right guess is a point on the season's table. Numbers are for the office only.
CREATE TABLE IF NOT EXISTS erp_cricket_pick (
  id         bigserial   PRIMARY KEY,
  match_key  text        NOT NULL,            -- 2026-12-13|India v Sri Lanka
  match_name text        NOT NULL,
  team       text        NOT NULL,
  name       text        NOT NULL,
  phone      text        NOT NULL,
  ip_hash    text,                            -- only to slow a flood down; never shown
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (match_key, phone)
);

-- ---------------------------------------------------------------- ration shop and driving licence notices, and our people's businesses
ALTER TABLE erp_post DROP CONSTRAINT IF EXISTS erp_post_kind_check;
ALTER TABLE erp_post ADD CONSTRAINT erp_post_kind_check CHECK (kind IN ('marriage', 'death', 'function', 'news', 'vacancy', 'seeking', 'graduate', 'sale', 'wanted', 'directory', 'lost', 'scheme', 'blood', 'tournament', 'work', 'ration', 'licence', 'business'));

-- ---------------------------------------------------------------- social media: Pewe's pages and the office's video updates
-- A page anyone suggests waits for the office; an update the office adds is up at once.
CREATE TABLE IF NOT EXISTS erp_social (
  id          bigserial   PRIMARY KEY,
  kind        text        NOT NULL CHECK (kind IN ('page', 'update')),
  platform    text        NOT NULL CHECK (platform IN ('facebook', 'instagram', 'youtube', 'whatsapp', 'x', 'other')),
  title       text        NOT NULL,
  url         text        NOT NULL,
  wadi        text,
  whose       text        CHECK (whose IN ('mine', 'other')),
  name        text,
  phone       text,
  ip_hash     text,
  status      text        NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'live', 'removed')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  decided_at  timestamptz,
  decided_by  bigint      REFERENCES erp_user(id)
);
CREATE INDEX IF NOT EXISTS erp_social_live ON erp_social (status, kind, decided_at DESC);

-- ---------------------------------------------------------------- the words on a death notice
-- The family chooses: Inna lillahi (muslim), Om Shanti (hindu) or
-- भावपूर्ण श्रद्धांजली (general). Empty on notices from before: they read Inna lillahi.
ALTER TABLE erp_post ADD COLUMN IF NOT EXISTS words text CHECK (words IN ('muslim', 'hindu', 'general'));

-- ---------------------------------------------------------------- notifications for anyone with the Pewe app
-- No login: a phone's address, what it wants to hear (every new post, or
-- only deaths and meetings; the morning note or not) and its language.
CREATE TABLE IF NOT EXISTS erp_push_public (
  id         bigserial   PRIMARY KEY,
  endpoint   text        NOT NULL UNIQUE,
  p256dh     text        NOT NULL,
  auth       text        NOT NULL,
  posts      text        NOT NULL DEFAULT 'all' CHECK (posts IN ('all', 'village', 'none')),
  morning    boolean     NOT NULL DEFAULT true,
  lang       text        NOT NULL DEFAULT 'en' CHECK (lang IN ('en', 'hn', 'hi', 'mr', 'ur')),
  created_at timestamptz NOT NULL DEFAULT now(),
  last_ok_at timestamptz,
  failed     int         NOT NULL DEFAULT 0
);

-- ---------------------------------------------------------------- walking groups (no login)
-- A walker is a phone that walks with a group: the name the group sees and
-- the hash of a secret only that phone keeps. A group has a six-letter code to
-- join by. The phone shares its steps per day; the group's board ranks them.
CREATE TABLE IF NOT EXISTS erp_walker (
  id         bigserial   PRIMARY KEY,
  name       text        NOT NULL,
  token_hash text        NOT NULL UNIQUE,
  ip_hash    text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS erp_walk_group (
  id         bigserial   PRIMARY KEY,
  code       text        NOT NULL UNIQUE,
  name       text        NOT NULL,
  created_by bigint      REFERENCES erp_walker(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS erp_walk_member (
  group_id   bigint      NOT NULL REFERENCES erp_walk_group(id) ON DELETE CASCADE,
  walker_id  bigint      NOT NULL REFERENCES erp_walker(id) ON DELETE CASCADE,
  joined_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (group_id, walker_id)
);
CREATE INDEX IF NOT EXISTS erp_walk_member_walker ON erp_walk_member (walker_id);
CREATE TABLE IF NOT EXISTS erp_walk_day (
  walker_id  bigint      NOT NULL REFERENCES erp_walker(id) ON DELETE CASCADE,
  day        date        NOT NULL,
  steps      int         NOT NULL CHECK (steps BETWEEN 0 AND 80000),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (walker_id, day)
);
CREATE INDEX IF NOT EXISTS erp_walk_day_day ON erp_walk_day (day);

-- ---------------------------------------------------------------- PSWS business cards (Pewe's people only)
-- Asked for from the Card page; a committee member checks the person is from
-- Pewe and makes it, which gives it its own link (code). The note is for the
-- office only. A card shows nowhere until it is made.
CREATE TABLE IF NOT EXISTS erp_card (
  id            bigserial   PRIMARY KEY,
  code          text        UNIQUE,
  name          text        NOT NULL,
  name_mr       text,
  title         text,
  title_mr      text,
  business      text,
  phone         text        NOT NULL,
  whatsapp      text,
  email         text,
  wadi          text        NOT NULL,
  city          text,
  note          text,
  status        text        NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'made', 'declined', 'removed')),
  ip_hash       text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  decided_at    timestamptz,
  decided_by    bigint      REFERENCES erp_user(id),
  decision_note text
);
CREATE INDEX IF NOT EXISTS erp_card_status ON erp_card (status, created_at);

-- ---------------------------------------------------------------------------
-- The Pewe chat: one open room for the village, with rules. Anyone writes
-- with a name and a wadi kept on their phone (a random device id, no login).
-- Three reports hide a message until a moderator (an office sign-in) looks;
-- a moderator can remove a message or mute a phone. Kept for 30 days.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pewe_chat (
  id          bigserial   PRIMARY KEY,
  at          timestamptz NOT NULL DEFAULT now(),
  device      text        NOT NULL,
  ip_hash     text,
  name        text        NOT NULL,
  wadi        text,
  body        text        NOT NULL,
  reports     integer     NOT NULL DEFAULT 0,
  hidden      boolean     NOT NULL DEFAULT false,
  removed_by  integer,
  removed_at  timestamptz
);
CREATE INDEX IF NOT EXISTS pewe_chat_at ON pewe_chat (at DESC);

CREATE TABLE IF NOT EXISTS pewe_chat_report (
  message_id  bigint      NOT NULL REFERENCES pewe_chat (id) ON DELETE CASCADE,
  device      text        NOT NULL,
  at          timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (message_id, device)
);

CREATE TABLE IF NOT EXISTS pewe_chat_mute (
  id          bigserial   PRIMARY KEY,
  device      text,
  ip_hash     text,
  until       timestamptz,
  by_user     integer,
  reason      text,
  at          timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pewe_chat_mute_device ON pewe_chat_mute (device);
CREATE INDEX IF NOT EXISTS pewe_chat_mute_ip ON pewe_chat_mute (ip_hash);

-- Community Khatam: Pewe reads the Quran together. A round is the 30 juz;
-- a phone takes a juz, reads it and marks it done. Counts only, no names.
-- A juz not marked done in three days is free again.
CREATE TABLE IF NOT EXISTS pewe_khatam_round (
  id          serial      PRIMARY KEY,
  started_at  timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz
);
CREATE TABLE IF NOT EXISTS pewe_khatam_juz (
  round_id    integer     NOT NULL REFERENCES pewe_khatam_round (id),
  juz         smallint    NOT NULL CHECK (juz BETWEEN 1 AND 30),
  device      text        NOT NULL,
  ip_hash     text,
  taken_at    timestamptz NOT NULL DEFAULT now(),
  done_at     timestamptz,
  PRIMARY KEY (round_id, juz)
);
CREATE INDEX IF NOT EXISTS pewe_khatam_juz_device ON pewe_khatam_juz (device);

-- Khatam groups: anyone makes a khatam for a family, friends or a mohalla and
-- shares its link; only those with the link see it. The same as the village
-- Khatam (counts only, no names), with a week to read a juz. The name is what
-- the group calls itself, shown only on its own page.
CREATE TABLE IF NOT EXISTS pewe_khatam_group (
  id          serial      PRIMARY KEY,
  code        text        NOT NULL UNIQUE,
  name        text        NOT NULL,
  device      text        NOT NULL,
  ip_hash     text,
  round       integer     NOT NULL DEFAULT 1,
  finished    integer     NOT NULL DEFAULT 0,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pewe_khatam_group_ip ON pewe_khatam_group (ip_hash, created_at);
CREATE TABLE IF NOT EXISTS pewe_khatam_group_juz (
  group_id    integer     NOT NULL REFERENCES pewe_khatam_group (id) ON DELETE CASCADE,
  round       integer     NOT NULL,
  juz         smallint    NOT NULL CHECK (juz BETWEEN 1 AND 30),
  device      text        NOT NULL,
  ip_hash     text,
  taken_at    timestamptz NOT NULL DEFAULT now(),
  done_at     timestamptz,
  PRIMARY KEY (group_id, round, juz)
);
CREATE INDEX IF NOT EXISTS pewe_khatam_group_juz_device ON pewe_khatam_group_juz (device);

-- ---------------------------------------------------------------- acknowledgement: letters approved, e-signed and stamped
-- The office makes a letter: a NEFT letter to the bank (the payees and their
-- bank details) or any other letter. The approvers approve it, then the
-- signatories sign it with the signature each drew once in the office, and
-- it carries the society's e-stamp. Who approves and who signs is kept in
-- erp_setting (ack_rules), set by an admin; it is copied onto each letter
-- when it is sent for approval, so a later change does not move old letters.
CREATE TABLE IF NOT EXISTS erp_letter (
  id           bigserial   PRIMARY KEY,
  no           text        NOT NULL UNIQUE,              -- PSWS/NEFT/2026-27/001
  kind         text        NOT NULL CHECK (kind IN ('neft', 'letter')),
  letter_date  date        NOT NULL,
  to_lines     text        NOT NULL,                     -- The Bank Manager / Bank of India / Chiplun Branch ...
  subject      text        NOT NULL,
  body         text,                                     -- a letter's own words; a NEFT letter's are fixed
  payees       jsonb,                                    -- NEFT: [{name, bank, branch, account_no, ifsc, amount_paise}]
  total_paise  bigint      CHECK (total_paise IS NULL OR total_paise > 0),
  approvers    bigint[]    NOT NULL,
  need_yes     int         NOT NULL CHECK (need_yes >= 1),
  signers      jsonb       NOT NULL,                     -- [{post, user_id}]
  need_signs   int         NOT NULL CHECK (need_signs >= 1),
  status       text        NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'approved', 'signed', 'declined', 'withdrawn')),
  made_by      bigint      REFERENCES erp_user(id),
  made_at      timestamptz NOT NULL DEFAULT now(),
  approved_at  timestamptz,
  signed_at    timestamptz,
  closed_at    timestamptz,
  close_note   text
);
CREATE INDEX IF NOT EXISTS erp_letter_status ON erp_letter (status, made_at DESC);

-- each approver's yes or no, and each signatory's e-signature
CREATE TABLE IF NOT EXISTS erp_letter_mark (
  letter_id bigint      NOT NULL REFERENCES erp_letter(id),
  user_id   bigint      NOT NULL REFERENCES erp_user(id),
  step      text        NOT NULL CHECK (step IN ('approve', 'sign')),
  vote      text        NOT NULL CHECK (vote IN ('yes', 'no')),
  post      text,                                        -- for a signature: president, secretary, treasurer
  sig       bytea,                                       -- the signature as it was when they signed
  note      text,
  at        timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (letter_id, user_id, step)
);

-- a signatory's signature, drawn once with a finger, as a picture
CREATE TABLE IF NOT EXISTS erp_signature (
  user_id    bigint      PRIMARY KEY REFERENCES erp_user(id),
  png        bytea       NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------- collection links
-- A collection for one thing (a carpet, a repair, a function): the office
-- makes a link and shares it on WhatsApp. Whoever opens it says "I have paid",
-- with the screenshot, or "I will pay" (a commitment), and comes back with
-- their own link to add the screenshot once they pay. It stops taking new
-- names on its last day, or once the target is met; commitments already made
-- can still be paid. The Accountant finds each payment in the bank and makes
-- the receipt. Who may make links is kept in erp_setting (collect_makers).
CREATE TABLE IF NOT EXISTS erp_collect (
  id              bigserial   PRIMARY KEY,
  code            text        NOT NULL UNIQUE,
  title           text        NOT NULL,
  about           text,
  each_paise      bigint      CHECK (each_paise IS NULL OR each_paise > 0),     -- the amount asked of each person, if any
  target_paise    bigint      CHECK (target_paise IS NULL OR target_paise > 0),
  ends_on         date,
  close_when_full boolean     NOT NULL DEFAULT true,
  status          text        NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  closed_why      text        CHECK (closed_why IN ('date', 'full', 'office')),
  made_by         bigint      REFERENCES erp_user(id),
  made_at         timestamptz NOT NULL DEFAULT now(),
  closed_at       timestamptz
);

CREATE TABLE IF NOT EXISTS erp_collect_entry (
  id           bigserial   PRIMARY KEY,
  collect_id   bigint      NOT NULL REFERENCES erp_collect(id),
  token        text        NOT NULL UNIQUE,              -- the giver's own link back to their entry
  name         text        NOT NULL,
  phone        text        NOT NULL,                     -- for the office only
  place        text,
  amount_paise bigint      NOT NULL CHECK (amount_paise > 0),
  status       text        NOT NULL CHECK (status IN ('promised', 'paid', 'found', 'not_found', 'dropped')),
  pay_by       date,                                     -- a commitment: when they will pay
  method       text        CHECK (method IN ('upi', 'bank', 'cash')),
  reference    text,
  paid_on      date,
  ip_hash      text,
  created_at   timestamptz NOT NULL DEFAULT now(),
  paid_at      timestamptz,
  money_in_id  bigint      REFERENCES erp_money_in(id),
  checked_by   bigint      REFERENCES erp_user(id),
  checked_at   timestamptz,
  check_note   text
);
CREATE INDEX IF NOT EXISTS erp_collect_entry_of ON erp_collect_entry (collect_id, status);
ALTER TABLE erp_file ADD COLUMN IF NOT EXISTS collect_entry_id bigint REFERENCES erp_collect_entry(id);
ALTER TABLE erp_file DROP CONSTRAINT IF EXISTS erp_file_kind_check;
ALTER TABLE erp_file ADD CONSTRAINT erp_file_kind_check CHECK (kind IN ('proof', 'ask_photo', 'enquiry', 'cv', 'paid', 'post', 'collect'));

-- ---------------------------------------------------------------- business cards: the company, and social media
-- The company or shop in Marathi (written for them from the English, like
-- the name and the work), and one or more social media handles: [{kind, handle}].
ALTER TABLE erp_card ADD COLUMN IF NOT EXISTS business_mr text;
ALTER TABLE erp_card ADD COLUMN IF NOT EXISTS socials     jsonb;
-- the wadi is optional on a card (a student, or someone who does not want to say)
ALTER TABLE erp_card ALTER COLUMN wadi DROP NOT NULL;
-- the owner changes their own card with their mobile number and a 4-digit PIN:
-- the PIN and the 30-minute pass are kept only as hashes; five wrong PINs close the card for an hour
ALTER TABLE erp_card ADD COLUMN IF NOT EXISTS pin_hash         text;
ALTER TABLE erp_card ADD COLUMN IF NOT EXISTS pin_fails        int NOT NULL DEFAULT 0;
ALTER TABLE erp_card ADD COLUMN IF NOT EXISTS pin_locked_until timestamptz;
ALTER TABLE erp_card ADD COLUMN IF NOT EXISTS edit_token_hash  text;
ALTER TABLE erp_card ADD COLUMN IF NOT EXISTS edit_token_until timestamptz;
ALTER TABLE erp_card ADD COLUMN IF NOT EXISTS edited_at        timestamptz;

-- ---------------------------------------------------------------- the office's flashes on the front page
-- A line or two at the top of the front page until its hour to end. Several
-- can be up at once; taken down early by setting removed_at. Kept as a history.
CREATE TABLE IF NOT EXISTS pewe_flash (
  id          bigserial   PRIMARY KEY,
  kind        text        NOT NULL CHECK (kind IN ('urgent', 'news', 'notice')),
  text        text        NOT NULL CHECK (length(text) BETWEEN 3 AND 200),
  href        text,
  starts_at   timestamptz NOT NULL DEFAULT now(),
  ends_at     timestamptz NOT NULL,
  pushed      boolean     NOT NULL DEFAULT false,
  created_by  bigint      NOT NULL REFERENCES erp_user(id),
  created_at  timestamptz NOT NULL DEFAULT now(),
  removed_at  timestamptz,
  removed_by  bigint      REFERENCES erp_user(id)
);
CREATE INDEX IF NOT EXISTS pewe_flash_live ON pewe_flash (ends_at) WHERE removed_at IS NULL;

-- ---------------------------------------------------------------- members who see the Pewe account
-- Members of the Society sign in with Google to see one page: the money that
-- came in, the money given out, and what is left. They are kept apart from the
-- office's people on purpose (their own table and their own sessions), so a
-- member's sign-in can never open an office page. A member asks once; one of
-- the committee says yes or no. Their mobile is seen only by the committee.
CREATE TABLE IF NOT EXISTS erp_reader (
  id           bigserial   PRIMARY KEY,
  email        text        NOT NULL UNIQUE CHECK (email = lower(email)),  -- the Google account
  google_name  text,
  name         text        NOT NULL,
  phone        text        NOT NULL,                                       -- "+91 98XXXXXXXX", for the committee only
  lives_in     text,
  status       text        NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'approved', 'declined', 'removed')),
  created_at   timestamptz NOT NULL DEFAULT now(),
  decided_at   timestamptz,
  decided_by   bigint      REFERENCES erp_user(id),
  last_seen_at timestamptz
);
CREATE INDEX IF NOT EXISTS erp_reader_status ON erp_reader (status);
CREATE TABLE IF NOT EXISTS erp_reader_session (
  token_hash  text        PRIMARY KEY,                -- sha-256 of the cookie; the cookie itself is never stored
  reader_id   bigint      NOT NULL REFERENCES erp_reader(id) ON DELETE CASCADE,
  created_at  timestamptz NOT NULL DEFAULT now(),
  expires_at  timestamptz NOT NULL
);

-- ---------------------------------------------------------------- feedback on the website, and the owner's tickets
-- The thumbs-up in the top bar: a like is a row with no note. A written note
-- is a ticket, read only by the website owner in the control room, open until
-- they mark it done. The mobile is given only by those who want a reply.
CREATE TABLE IF NOT EXISTS erp_feedback (
  id         bigserial   PRIMARY KEY,
  kind       text        NOT NULL CHECK (kind IN ('like', 'note')),
  note       text,
  name       text,
  phone      text,
  page       text,                                   -- the page it was sent from, like /cricket
  lang       text,
  ip_hash    text,                                   -- only to slow a flood down; never shown
  status     text        NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'done')),
  created_at timestamptz NOT NULL DEFAULT now(),
  done_at    timestamptz,
  done_by    bigint      REFERENCES erp_user(id)
);
CREATE INDEX IF NOT EXISTS erp_feedback_kind ON erp_feedback (kind, status, created_at DESC);

-- A date poll shared by link (the Chiplun meeting): every day a phone can come, kept by its digest; one answer per phone.
CREATE TABLE IF NOT EXISTS meet_poll (
  id bigserial PRIMARY KEY,
  slug text NOT NULL,
  voter text NOT NULL,
  ip_hash text,
  name text NOT NULL,
  mohalla text NOT NULL,
  dates text[] NOT NULL,
  phone text,
  at timestamptz NOT NULL DEFAULT now(),
  removed_at timestamptz,
  UNIQUE (slug, voter)
);
CREATE INDEX IF NOT EXISTS meet_poll_slug_ip ON meet_poll (slug, ip_hash, at);
