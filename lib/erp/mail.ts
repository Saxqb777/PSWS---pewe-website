import "server-only";
import type { Lang } from "@/lib/lang";
import { sendingOff } from "@/lib/sending";

/**
 * Email from the Society's own Gmail: the note that a request or a post has
 * come and is being looked at. Sent only when PSWS_SMTP_USER (the Gmail
 * address) and PSWS_SMTP_PASS (a Gmail app password) are set in Vercel;
 * until then nothing is sent and nothing fails. A form never waits for it.
 */

export const mailReady = () => !sendingOff() && !!process.env.PSWS_SMTP_USER && !!process.env.PSWS_SMTP_PASS;

/** One plain email. Never throws: a mail that cannot go is only logged. */
export async function sendMail(to: string, subject: string, text: string): Promise<boolean> {
  if (!mailReady()) return false;
  try {
    const { createTransport } = await import("nodemailer");
    const t = createTransport({
      host: process.env.PSWS_SMTP_HOST || "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: process.env.PSWS_SMTP_USER, pass: process.env.PSWS_SMTP_PASS },
    });
    await t.sendMail({
      from: { name: "Pewe Social Welfare Society", address: process.env.PSWS_SMTP_USER! },
      to,
      subject,
      text,
    });
    return true;
  } catch (err) {
    console.error("mail not sent:", err instanceof Error ? err.message : err);
    return false;
  }
}

const ACK: Record<Lang, { subject: string; body: (what: string) => string }> = {
  en: {
    subject: "PSWS: we have received your request",
    body: (what) =>
      `Hello,\n\nWe have received your ${what}. It is now under review by the management.\n\nAll requests are approved by the management after checking. We will reply to you on WhatsApp and by email.\n\nPewe Social Welfare Society`,
  },
  hn: {
    subject: "PSWS: aapki darkhwast mil gayi hai",
    body: (what) =>
      `Hello,\n\nAapki ${what} humein mil gayi hai. Management abhi ise dekh raha hai.\n\nHar darkhwast management check karke manzoor karta hai. Hum aapko WhatsApp aur email par jawab denge.\n\nPewe Social Welfare Society`,
  },
  hi: {
    subject: "PSWS: आपकी दरख़्वास्त मिल गई है",
    body: (what) =>
      `नमस्कार,\n\nआपकी ${what} हमें मिल गई है। मैनेजमेंट अभी इसे देख रहा है।\n\nहर दरख़्वास्त मैनेजमेंट जाँच कर मंज़ूर करता है। हम आपको व्हाट्सऐप और ईमेल पर जवाब देंगे।\n\nPewe Social Welfare Society`,
  },
  mr: {
    subject: "PSWS: तुमची विनंती मिळाली आहे",
    body: (what) =>
      `नमस्कार,\n\nतुमची ${what} आम्हाला मिळाली आहे. व्यवस्थापन सध्या ती तपासत आहे.\n\nप्रत्येक विनंती व्यवस्थापन तपासून मंजूर करते. आम्ही तुम्हाला व्हॉट्सॲप आणि ईमेलवर उत्तर देऊ.\n\nPewe Social Welfare Society`,
  },
  ur: {
    subject: "PSWS: آپ کی درخواست مل گئی ہے",
    body: (what) =>
      `آداب،\n\nآپ کی ${what} ہمیں مل گئی ہے۔ انتظامیہ ابھی اسے دیکھ رہی ہے۔\n\nہر درخواست انتظامیہ جانچ کر منظور کرتی ہے۔ ہم آپ کو واٹس ایپ اور ای میل پر جواب دیں گے۔\n\nPewe Social Welfare Society`,
  },
  ar: {
    subject: "PSWS: استلمنا طلبك",
    body: (what) =>
      `مرحبًا،\n\nاستلمنا ${what}. وهو الآن قيد المراجعة لدى الإدارة.\n\nتوافق الإدارة على كل طلب بعد التحقق منه. سنرد عليك عبر واتساب والبريد الإلكتروني.\n\nPewe Social Welfare Society`,
  },
};

/** What was sent, in the sender's language, for the note. */
export const ACK_WHAT: Record<Lang, { help: string; post: string }> = {
  en: { help: "request for help", post: "post for the Pewe board" },
  hn: { help: "madad ki darkhwast", post: "Pewe board ki post" },
  hi: { help: "मदद की दरख़्वास्त", post: "पेवे बोर्ड की पोस्ट" },
  mr: { help: "मदतीची विनंती", post: "पेवे फलकावरची पोस्ट" },
  ur: { help: "مدد کی درخواست", post: "پیوے بورڈ کی پوسٹ" },
  ar: { help: "طلبك للمساعدة", post: "منشورك على لوحة بيوي" },
};

/** "Received, and under review": to the email the person gave, in their language. */
export function sendAck(to: string | null | undefined, lang: Lang, what: "help" | "post"): Promise<boolean> {
  if (!to) return Promise.resolve(false);
  const a = ACK[lang] ?? ACK.en;
  return sendMail(to, a.subject, a.body((ACK_WHAT[lang] ?? ACK_WHAT.en)[what]));
}
