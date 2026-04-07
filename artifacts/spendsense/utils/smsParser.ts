import { generateId } from "@/contexts/TransactionContext";
import type { Transaction } from "@/contexts/TransactionContext";

interface ParsedTransaction {
  amount: number;
  merchant: string;
  type: "debit" | "credit";
}

const UPI_DEBIT_PATTERNS = [
  /(?:debited|deducted|spent|paid)\s+(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{1,2})?)/i,
  /(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{1,2})?)\s+(?:debited|deducted|spent|paid)/i,
  /(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{1,2})?)\s+(?:transferred|sent)/i,
  /payment\s+of\s+(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{1,2})?)/i,
  /(?:rs\.?|inr|₹)([\d,]+(?:\.\d{1,2})?)\s+(?:is\s+)?(?:debited|deducted)/i,
  /sent\s+(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{1,2})?)/i,
  /withdrawn\s+(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{1,2})?)/i,
  /transaction\s+of\s+(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{1,2})?)/i,
];

const UPI_CREDIT_PATTERNS = [
  /(?:credited|received|added)\s+(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{1,2})?)/i,
  /(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{1,2})?)\s+(?:credited|received)/i,
  /received\s+(?:rs\.?|inr|₹)\s*([\d,]+(?:\.\d{1,2})?)/i,
  /(?:rs\.?|inr|₹)([\d,]+(?:\.\d{1,2})?)\s+(?:is\s+)?credited/i,
];

const MERCHANT_PATTERNS = [
  /(?:at|to|from|by)\s+([A-Za-z0-9\s&'-]{2,30})(?:\s+on|\s+via|\s+using|\.|,|$)/i,
  /(?:vpa|upi\s+id)[\s:]+([A-Za-z0-9@._-]{3,50})/i,
  /merchant[\s:]+([A-Za-z0-9\s&'-]{2,30})/i,
  /(?:paid\s+to|sent\s+to)\s+([A-Za-z0-9\s&'-]{2,30})(?:\.|,|\s+via|\s+on|$)/i,
];

const FINANCIAL_SMS_KEYWORDS = [
  "debited", "credited", "upi", "neft", "imps", "rtgs",
  "transaction", "payment", "transfer", "atm", "withdrawn",
  "spent", "received", "balance", "a/c", "account",
  "sbi", "hdfc", "icici", "axis", "kotak", "pnb", "bob",
  "paytm", "phonepe", "gpay", "bhim", "amazon pay",
  "rs.", "inr", "₹",
];

export function isFinancialSms(smsBody: string): boolean {
  const lower = smsBody.toLowerCase();
  const matchCount = FINANCIAL_SMS_KEYWORDS.filter((kw) =>
    lower.includes(kw)
  ).length;
  return matchCount >= 2;
}

function extractAmount(smsBody: string): { amount: number; type: "debit" | "credit" } | null {
  for (const pattern of UPI_DEBIT_PATTERNS) {
    const match = smsBody.match(pattern);
    if (match && match[1]) {
      const amount = parseFloat(match[1].replace(/,/g, ""));
      if (!isNaN(amount) && amount > 0) {
        return { amount, type: "debit" };
      }
    }
  }

  for (const pattern of UPI_CREDIT_PATTERNS) {
    const match = smsBody.match(pattern);
    if (match && match[1]) {
      const amount = parseFloat(match[1].replace(/,/g, ""));
      if (!isNaN(amount) && amount > 0) {
        return { amount, type: "credit" };
      }
    }
  }

  return null;
}

function extractMerchant(smsBody: string): string {
  for (const pattern of MERCHANT_PATTERNS) {
    const match = smsBody.match(pattern);
    if (match && match[1]) {
      const merchant = match[1].trim().replace(/\s+/g, " ");
      if (merchant.length >= 2 && merchant.length <= 40) {
        return toTitleCase(merchant);
      }
    }
  }

  const upiMatch = smsBody.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+)/);
  if (upiMatch) {
    const vpa = upiMatch[1];
    const handle = vpa.split("@")[0];
    return toTitleCase(handle.replace(/[._]/g, " ").trim());
  }

  return "Unknown Merchant";
}

function toTitleCase(str: string): string {
  return str
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function parseSmsToTransaction(
  smsBody: string,
  smsDate: string,
  sender: string
): Transaction | null {
  if (!isFinancialSms(smsBody)) return null;

  const extracted = extractAmount(smsBody);
  if (!extracted) return null;

  const merchant = extractMerchant(smsBody);

  return {
    id: generateId(),
    amount: extracted.amount,
    merchant,
    date: smsDate,
    source: sender || "SMS",
    type: extracted.type,
    created_at: new Date().toISOString(),
  };
}

export function parseSampleSmsMessages(): Transaction[] {
  const sampleMessages = [
    {
      body: "Your A/c XX4521 debited Rs.450.00 on 07-Apr-26 at Swiggy via UPI. Bal:Rs.12,350.00",
      sender: "HDFCBK",
      date: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      body: "Rs.1299 debited from your SBI A/c ending 8901 to Amazon Pay on 06-Apr-26. Available Bal: Rs.8,750",
      sender: "SBIINB",
      date: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
    },
    {
      body: "UPI payment of Rs.89.00 sent to IRCTC via PhonePe on 06-Apr-26. Ref No: 4589201",
      sender: "PHNEPE",
      date: new Date(Date.now() - 30 * 60 * 60 * 1000).toISOString(),
    },
    {
      body: "Dear Customer, Rs.2500.00 has been credited to your ICICI Bank A/c XX7823 from Razorpay on 05-Apr-26.",
      sender: "ICICIB",
      date: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    },
    {
      body: "Transaction Alert: Rs.350 paid to Zomato via UPI on 05-Apr-26. A/c balance: Rs.6,200",
      sender: "AXISBK",
      date: new Date(Date.now() - 50 * 60 * 60 * 1000).toISOString(),
    },
    {
      body: "ATM withdrawal of Rs.5000 from your HDFC A/c XX4521 at SBI ATM on 04-Apr-26. Balance: Rs.11,350",
      sender: "HDFCBK",
      date: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
    },
    {
      body: "Your UPI transaction of Rs.120 to Ola Cabs was successful on 04-Apr-26. Ref: 892017",
      sender: "PAYTMB",
      date: new Date(Date.now() - 75 * 60 * 60 * 1000).toISOString(),
    },
    {
      body: "Payment of Rs.650.00 deducted for Jio Recharge via UPI on 03-Apr-26.",
      sender: "JIOMOB",
      date: new Date(Date.now() - 96 * 60 * 60 * 1000).toISOString(),
    },
    {
      body: "Rs.199 debited from Kotak Bank A/c for Netflix subscription on 03-Apr-26",
      sender: "KOTAKB",
      date: new Date(Date.now() - 100 * 60 * 60 * 1000).toISOString(),
    },
    {
      body: "INR 78.00 spent at BigBasket via Gpay UPI on 02-Apr-26. Bal: INR 7,422",
      sender: "GOOGPE",
      date: new Date(Date.now() - 120 * 60 * 60 * 1000).toISOString(),
    },
  ];

  const transactions: Transaction[] = [];
  for (const msg of sampleMessages) {
    const tx = parseSmsToTransaction(msg.body, msg.date, msg.sender);
    if (tx) transactions.push(tx);
  }
  return transactions;
}
