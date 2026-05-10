// src/app/api/companies/[id]/route.ts

import { NextResponse } from "next/server";
import { getCompanyByIdUseCase } from "@/features/companies/application/get-company-by-id.use-case";
import { CompanyApiRepository } from "@/features/companies/infrastructure/company.api-repository";
import { parsePositiveIntParam } from "@/lib/routing/parse-positive-int-param";

type CompanyRouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: Request, context: CompanyRouteContext) {
  try {
    const { id } = await context.params;

    const companyId = parsePositiveIntParam(id);

    if (!companyId) {
      return NextResponse.json(
        {
          error: {
            message: "Invalid company id",
          },
        },
        {
          status: 400,
        },
      );
    }

    const companyRepository = new CompanyApiRepository();

    const company = await getCompanyByIdUseCase(companyRepository, companyId);

    if (!company) {
      return NextResponse.json(
        {
          error: {
            message: "Company not found",
          },
        },
        {
          status: 404,
        },
      );
    }

    return NextResponse.json(
      {
        data: company,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("GET /api/companies/[id] failed:", error);

    return NextResponse.json(
      {
        error: {
          message: "Failed to fetch company",
        },
      },
      {
        status: 500,
      },
    );
  }
}
