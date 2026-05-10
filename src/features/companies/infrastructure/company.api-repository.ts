import type { Company } from "../domain/company.entity";
import type { CompanyRepository } from "../domain/company.repository";

import { COMPANIES_REVALIDATE_SECONDS } from "./constants/company-api.constants";
import { JsonPlaceholderUserDto } from "./dto/json-placeholder-user.dto";
import { mapJsonPlaceholderUserToCompany } from "./mapper/json-placeholder.mapper";

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class CompanyApiRepository implements CompanyRepository {
  async findAll(): Promise<Company[]> {
    await delay(2000);

    const response = await fetch("https://jsonplaceholder.typicode.com/users", {
      next: {
        revalidate: COMPANIES_REVALIDATE_SECONDS,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch companies");
    }

    const users = (await response.json()) as JsonPlaceholderUserDto[];

    return users.map(mapJsonPlaceholderUserToCompany);
  }

  async findById(id: number): Promise<Company | null> {
    const response = await fetch(
      `https://jsonplaceholder.typicode.com/users/${id}`,
      {
        next: {
          revalidate: COMPANIES_REVALIDATE_SECONDS,
        },
      },
    );

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      throw new Error("Failed to fetch company");
    }

    const user = (await response.json()) as JsonPlaceholderUserDto;

    return mapJsonPlaceholderUserToCompany(user);
  }
}
