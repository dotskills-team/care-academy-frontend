// =============================================================
// CARE Consultancy — site content.
// Items marked TBC are pending from the client (country details,
// partner universities, testimonials, team). Replace before launch.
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
  email: "", // TODO: create after careconsultancybd.com is activated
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
  { label: "Programs", href: "/programs" },
  { label: "Universities", href: "/universities" },
  { label: "Services", href: "/services" },
  { label: "Resources", href: "/resources" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

// Countries come from the API (lib/api/countries.ts). The destination count shown next
// to these stats is added by the pages.
export const stats = [
  { value: "1-to-1", label: "Personal counselling" },
  { value: "End-to-end", label: "Application to arrival" },
  { value: "Dhaka", label: "Based in Bangladesh" },
];

// Pending from client. Pages render an empty-state when these are [].
export type Scholarship = { name: string; country: string; amount: string; level: string };
export type Testimonial = { name: string; course: string; quote: string; image: string };
export type Intake = { month: string; countries: string; note: string };
export type Resource = { type: string; title: string; desc: string };

export const scholarships: Scholarship[] = [];
export const testimonials: Testimonial[] = [];
export const intakes: Intake[] = [];
export const resources: Resource[] = [];

export const faqs = [
  { q: "Which countries can you help me apply to?", a: "We are launching with Sweden, Spain, Malta, Finland, the Netherlands, Italy and Romania. Visit the Destinations page for details." },
  { q: "What services does CARE Consultancy provide?", a: "University and course selection, application, admission, documentation, visa and air ticket support, post-arrival support, scholarship opportunities and career & PR pathway guidance." },
  { q: "Do I need IELTS to apply?", a: "Requirements vary by university and country. Some accept alternatives or offer waivers; we advise based on your chosen programme." },
  { q: "Can you help with scholarships?", a: "Yes. We help you identify and apply for scholarships you may qualify for." },
  { q: "How do I get started?", a: "Fill in the inquiry form, call or WhatsApp us, and a counsellor will contact you with the next steps." },
];
