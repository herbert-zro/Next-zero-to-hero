// src/app/api/companies/route.ts

import { NextResponse } from "next/server";
import { getCompaniesUseCase } from "@/features/companies/application/get-companies.use-case";
import { CompanyApiRepository } from "@/features/companies/infrastructure/company.api-repository";

export async function GET() {
  try {
    const companyRepository = new CompanyApiRepository();

    const companies = await getCompaniesUseCase(companyRepository);

    return NextResponse.json(
      {
        data: companies,
        meta: {
          total: companies.length,
        },
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("GET /api/companies failed:", error);

    return NextResponse.json(
      {
        error: {
          message: "Failed to fetch companies",
        },
      },
      {
        status: 500,
      },
    );
  }
}
