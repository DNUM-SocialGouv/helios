import { DataSource } from "typeorm";

import { InstitutionModel } from "../../../../../database/models/InstitutionModel";
import { InstitutionLoader } from "../../../métier/gateways/InstitutionLoader";

export class TypeOrmInstitutionLoader implements InstitutionLoader {
  constructor(private readonly orm: Promise<DataSource>) {}

  async getInstitutionByCode(code: string): Promise<InstitutionModel | null> {
    return await (await this.orm).getRepository(InstitutionModel).findOne({ where: { codeGeo: code } });
  }

  async getInstitutionByOrganizationalUnit(organizationalUnit: string): Promise<InstitutionModel | null> {
    // organizational_unit peut contenir plusieurs valeurs séparées par "/" (ex : ARS-XXX/ARS-YYY)
    return await (await this.orm)
      .getRepository(InstitutionModel)
      .createQueryBuilder("institution")
      .where("TRIM(:organizationalUnit) = ANY(string_to_array(REPLACE(institution.organizational_unit, ' ', ''), '/'))", { organizationalUnit })
      .getOne();
  }
}
