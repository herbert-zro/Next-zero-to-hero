import type { Company } from "../../domain/company.entity";
import type { JsonPlaceholderUserDto } from "../dto/json-placeholder-user.dto";

export function mapJsonPlaceholderUserToCompany(
  user: JsonPlaceholderUserDto,
): Company {
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    email: user.email,
    address: {
      street: user.address.street,
      suite: user.address.suite,
      city: user.address.city,
      zipcode: user.address.zipcode,
      geo: {
        lat: user.address.geo.lat,
        lng: user.address.geo.lng,
      },
    },
    phone: user.phone,
    website: user.website,
    company: {
      name: user.company.name,
      catchPhrase: user.company.catchPhrase,
      bs: user.company.bs,
    },
  };
}
