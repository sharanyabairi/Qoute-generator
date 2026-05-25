import { QuoteGenerator } from "@/components/quote-generator";
import { getRecentQuotes } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const history = getRecentQuotes(20);

  return <QuoteGenerator initialHistory={history} />;
}