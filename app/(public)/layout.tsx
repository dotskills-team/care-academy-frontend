import Script from "next/script";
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

// Google Tag Manager, on the public site only so it never runs on the admin or login pages.
const GTM_ID = "GTM-58VVVPTP";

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
      <Script id="gtm" strategy="afterInteractive">
        {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
      </Script>
      <Navbar continents={continents} />
      <main>{children}</main>
      <Footer />
      <WhatsAppButton />
      <ChatWidget />
    </>
  );
}
