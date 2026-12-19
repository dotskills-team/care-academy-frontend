// =============================================================
// CARE Consultancy — site content.
// Items marked TBC are pending from the client (country details,
// partner universities). Replace before launch.
// In production this data should come from the Express API.
// =============================================================

export const site = {
  name: "CARE Consultancy",
  fullName: "CARE – Consultancy for Academic Research & Education",
  tagline:
    "Global Education. Greater Opportunities — university selection, applications, scholarships and visa guidance for Bangladeshi students.",
  domain: "careconsultancybd.com",
  phone: "+8801356908585",
  whatsapp: "8801356908585", // digits only, no + or spaces
  email: "info@careacademic.com",
  address: "El Dorado (MIA Tower), 59 West Agargaon, Sher-E-Bangla Nagar, Dhaka, Bangladesh",
  mapEmbed:
    "https://www.google.com/maps?q=59+West+Agargaon+Sher-E-Bangla+Nagar+Dhaka&output=embed",
  // Empty string = not created yet; the footer hides it.
  socials: {
    facebook: "", // TODO: paste the CARE Facebook page URL
    instagram: "",
    linkedin: "",
    youtube: "",
  },
};

export const nav = [
  { label: "Home", href: "/" },
  { label: "Destinations", href: "/destinations" },
  { label: "Scholarships", href: "/#scholarships" },
  { label: "Universities", href: "/universities" },
  { label: "Services", href: "/services" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

export const footerNav = [
  { label: "Home", href: "/" },
  { label: "Destinations", href: "/destinations" },
  { label: "Scholarships", href: "/#scholarships" },
  { label: "Universities", href: "/universities" },
  { label: "Services", href: "/services" },
  { label: "About Us", href: "/about" },
  { label: "Resources", href: "/resources" },
  { label: "Contact Us", href: "/contact" },
];

// Countries come from the API (lib/api/countries.ts). The destination count shown next
// to these stats is added by the pages.
export const stats = [
  { value: "1-to-1", label: "Personal counselling" },
  { value: "End-to-end", label: "Application to arrival" },
  { value: "Dhaka", label: "Based in Bangladesh" },
];

