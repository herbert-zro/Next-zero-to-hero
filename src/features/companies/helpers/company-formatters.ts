// src/features/companies/helpers/company-formatters.ts

export function getCompanyInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function normalizeCompanyWebsiteUrl(website: string): string {
  return website.startsWith("http") ? website : `https://${website}`;
}
