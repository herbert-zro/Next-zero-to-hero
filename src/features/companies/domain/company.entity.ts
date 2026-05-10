// src/features/companies/domain/company.entity.ts

export type CompanyAddressGeo = {
  lat: string;
  lng: string;
};

export type CompanyAddress = {
  street: string;
  suite: string;
  city: string;
  zipcode: string;
  geo: CompanyAddressGeo;
};

export type CompanyBusinessInfo = {
  name: string;
  catchPhrase: string;
  bs: string;
};

export type Company = {
  id: number;
  name: string;
  username: string;
  email: string;
  address: CompanyAddress;
  phone: string;
  website: string;
  company: CompanyBusinessInfo;
};
