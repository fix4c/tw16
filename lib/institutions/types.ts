export type Institution = {
  name: string;
  address: string;
  phone?: string;
  city: string;
  district?: string;
  extra?: Record<string, string>;
  source?: string;
};

export type InstitutionFile = {
  category: string;
  updatedAt?: string;
  count?: number;
  institutions: Institution[];
};
