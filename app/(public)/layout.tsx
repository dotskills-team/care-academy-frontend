import Script from "next/script";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import ChatWidget from "@/components/chat/ChatWidget";
import CampaignPopup from "@/components/CampaignPopup";
import { getActiveCampaign } from "@/lib/api/campaigns";
import { getCountries } from "@/lib/api/countries";
import { getServices } from "@/lib/api/services";
import type { MenuCountry, MenuService } from "@/lib/menu";

// Every public page is rendered on the server for each request, so changes made in the
// admin panel show on the next load. This also keeps `next build` independent of the API.
export const dynamic = "force-dynamic";

// Google Tag Manager, on the public site only so it never runs on the admin or login pages.
const GTM_ID = "GTM-WC8DP4LZ";

// For the navbar dropdowns. An error here would not reach (public)/error.tsx (it sits
// inside this layout), so a failed request only leaves that dropdown out.
async function getCountryMenu(): Promise<MenuCountry[]> {
  try {
    const countries = await getCountries();
    return countries.map(({ name, slug, code, continent }) => ({ name, slug, code, continent }));
  } catch {
    return [];
  }
}

async function getServiceMenu(): Promise<MenuService[]> {
  try {
    const services = await getServices();
    return services.map(({ title }) => ({ title }));
  } catch {
    return [];
  }
}

// Like the menus, a failed request only leaves the popup out
async function getPopupCampaign() {
  try {
    return await getActiveCampaign();
  } catch {
    return null;
  }
}

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [countries, services, campaign] = await Promise.all([getCountryMenu(), getServiceMenu(), getPopupCampaign()]);
  return (
    <>
      <Script id="gtm" strategy="afterInteractive">
        {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
      </Script>
      <Navbar countries={countries} services={services} />
      <main>{children}</main>
      <Footer />
      <WhatsAppButton />
      <ChatWidget />
      {campaign && <CampaignPopup campaign={campaign} />}
    </>
  );
}
