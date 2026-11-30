import { MigrationInterface, QueryRunner } from "typeorm";

export class AjoutInstitutionNouveau1796036693342 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            INSERT INTO institution(
            inst_code_geo, inst_libelle, inst_code)
            VALUES ('00', 'Nouveau', 'NOUVEAU');
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            delete from institution where inst_code = 'NOUVEAU';
        `);
    }

}
