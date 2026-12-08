import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import ChatWidget from "@/components/chat/ChatWidget";
import { getCountries } from "@/lib/api/countries";
import { getContinents } from "@/lib/api/continents";
import { continentsWithCountries, type ContinentCount } from "@/lib/continents";

// Every public page is rendered on the server for each request, so changes made in the
// admin panel show on the next load. This also keeps `next build` independent of the API.
export const dynamic = "force-dynamic";

// For the Destinations mega menu. An error here would not reach (public)/error.tsx
// (it sits inside this layout), so a failed request only leaves the menu out.
async function getDestinationMenu(): Promise<ContinentCount[]> {
  try {
    const [continents, countries] = await Promise.all([getContinents(), getCountries()]);
    return continentsWithCountries(continents, countries);
  } catch {
    return [];
  }
}

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const continents = await getDestinationMenu();
  return (
    <>
      <Navbar continents={continents} />
      <main>{children}</main>
      <Footer />
      <WhatsAppButton />
      <ChatWidget />
    </>
  );
}
