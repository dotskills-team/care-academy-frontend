// Data for the Destinations and Services dropdowns in the public navbar.

export interface MenuCountry {
  name: string;
  slug: string;
  code: string;
  continent: string;
}

export interface MenuService {
  title: string;
}

/** Countries of this continent are listed under their own heading in the menu. */
export const GROUPED_CONTINENT = "europe";

// "Study in the UK", but "Study in Canada"
const NEEDS_THE = ["uk", "united kingdom", "netherlands"];

export const studyInLabel = (name: string) =>
  `Study in ${NEEDS_THE.includes(name.toLowerCase()) ? "the " : ""}${name}`;

/** The id of a service's card on /services, so the menu can link to it. */
export const serviceAnchor = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
