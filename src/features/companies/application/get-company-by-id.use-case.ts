import { findCompanyById } from "../infrastructure/company.mock-repository";

type GetCompanyByIdInput = {
  id: number;
};

export async function getCompanyByIdUseCase({ id }: GetCompanyByIdInput) {
  return findCompanyById(id);
}
