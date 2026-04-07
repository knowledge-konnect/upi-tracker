export type Category =
  | "food"
  | "shopping"
  | "transport"
  | "entertainment"
  | "utilities"
  | "healthcare"
  | "other";

export const CATEGORIES: Record<
  Category,
  { label: string; icon: string; color: string; bg: string }
> = {
  food: { label: "Food & Dining", icon: "coffee", color: "#EF4444", bg: "#FEF2F2" },
  shopping: { label: "Shopping", icon: "shopping-bag", color: "#8B5CF6", bg: "#EDE9FE" },
  transport: { label: "Transport", icon: "navigation", color: "#3B82F6", bg: "#EFF6FF" },
  entertainment: { label: "Entertainment", icon: "play-circle", color: "#F59E0B", bg: "#FFFBEB" },
  utilities: { label: "Utilities", icon: "smartphone", color: "#10B981", bg: "#ECFDF5" },
  healthcare: { label: "Healthcare", icon: "heart", color: "#EC4899", bg: "#FCE7F3" },
  other: { label: "Other", icon: "more-horizontal", color: "#6B7280", bg: "#F3F4F6" },
};

export function categorizeTransaction(merchant: string): Category {
  const lower = merchant.toLowerCase();
  if (
    lower.includes("swiggy") ||
    lower.includes("zomato") ||
    lower.includes("restaurant") ||
    lower.includes("food") ||
    lower.includes("cafe") ||
    lower.includes("dhaba") ||
    lower.includes("biryani") ||
    lower.includes("pizza") ||
    lower.includes("dominos") ||
    lower.includes("kfc") ||
    lower.includes("mcdonalds") ||
    lower.includes("dunzo")
  )
    return "food";

  if (
    lower.includes("amazon") ||
    lower.includes("flipkart") ||
    lower.includes("myntra") ||
    lower.includes("nykaa") ||
    lower.includes("shopping") ||
    lower.includes("mall") ||
    lower.includes("meesho") ||
    lower.includes("ajio") ||
    lower.includes("bigbasket") ||
    lower.includes("blinkit") ||
    lower.includes("zepto") ||
    lower.includes("grofer") ||
    lower.includes("instamart")
  )
    return "shopping";

  if (
    lower.includes("ola") ||
    lower.includes("uber") ||
    lower.includes("rapido") ||
    lower.includes("irctc") ||
    lower.includes("redbus") ||
    lower.includes("train") ||
    lower.includes("metro") ||
    lower.includes("makemytrip") ||
    lower.includes("goibibo") ||
    lower.includes("flight") ||
    lower.includes("airline") ||
    lower.includes("indigo")
  )
    return "transport";

  if (
    lower.includes("netflix") ||
    lower.includes("hotstar") ||
    lower.includes("spotify") ||
    lower.includes("prime") ||
    lower.includes("youtube") ||
    lower.includes("bookmyshow") ||
    lower.includes("pvr") ||
    lower.includes("inox") ||
    lower.includes("zee5") ||
    lower.includes("sonyliv") ||
    lower.includes("apple music")
  )
    return "entertainment";

  if (
    lower.includes("jio") ||
    lower.includes("airtel") ||
    lower.includes("bsnl") ||
    lower.includes("electricity") ||
    lower.includes("bescom") ||
    lower.includes("gas") ||
    lower.includes("water") ||
    lower.includes("broadband") ||
    lower.includes("recharge") ||
    lower.includes("tata sky") ||
    lower.includes("dth") ||
    lower.includes("paytm postpaid") ||
    lower.includes("vi ")
  )
    return "utilities";

  if (
    lower.includes("hospital") ||
    lower.includes("pharmacy") ||
    lower.includes("medic") ||
    lower.includes("clinic") ||
    lower.includes("doctor") ||
    lower.includes("health") ||
    lower.includes("apollo") ||
    lower.includes("1mg") ||
    lower.includes("netmeds") ||
    lower.includes("pharmeasy") ||
    lower.includes("practo")
  )
    return "healthcare";

  return "other";
}
