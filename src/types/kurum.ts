export interface KurumSection {
  title: string;
  content: string;
}

export interface KurumLocation {
  city: string;
  district: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  coordinateSource: "wikipedia" | "wikidata" | "nominatim" | null;
  googleMapsUrl: string;
  openStreetMapUrl: string | null;
}

export interface Kurum {
  id: number;
  wikidataId: string | null;
  slug: string;
  name: string;
  shortName: string | null;
  category: string;
  sourceCategory: string;
  status: string;
  summary: string;
  fullText: string;
  sections: KurumSection[];
  logoUrl: string | null;
  images: string[];
  wikipediaUrl: string;
  website: string | null;
  founded: string | null;
  dissolved: string | null;
  leader: string | null;
  parentInstitution: string | null;
  budget: string | null;
  employees: string | null;
  motto: string | null;
  phone: string | null;
  email: string | null;
  location: KurumLocation;
  wikipediaCategories: string[];
  infoboxRaw: Record<string, string>;
}

export type CityFilter = "ankara" | "adiyaman" | "all";

export interface KurumDataset {
  meta: {
    sourceUrl: string;
    sourceUrls?: string[];
    generatedAt: string;
    totalCount: number;
    categoryCount: number;
  };
  kurumlar: Kurum[];
}
