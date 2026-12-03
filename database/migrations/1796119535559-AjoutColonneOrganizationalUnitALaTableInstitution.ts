import { MigrationInterface, QueryRunner } from "typeorm";

export class AjoutColonneOrganizationalUnitALaTableInstitution1796119535559 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE institution
            ADD COLUMN organizational_unit VARCHAR(25);
        `);
        await queryRunner.query(`
            UPDATE institution SET organizational_unit='ARS-ARA' WHERE inst_code='ARS_84';
            UPDATE institution SET organizational_unit='ARS-BFC' WHERE inst_code='ARS_27';
            UPDATE institution SET organizational_unit='ARS-BRETAGNE' WHERE inst_code='ARS_53';
            UPDATE institution SET organizational_unit='ARS-CVL' WHERE inst_code='ARS_24';
            UPDATE institution SET organizational_unit='ARS-CORSE' WHERE inst_code='ARS_94';
            UPDATE institution SET organizational_unit='ARS-GE/ARS-GRANDEST' WHERE inst_code='ARS_44';
            UPDATE institution SET organizational_unit='ARS-GUADELOUPE' WHERE inst_code='ARS_01';
            UPDATE institution SET organizational_unit='ARS-GUYANE' WHERE inst_code='ARS_03';
            UPDATE institution SET organizational_unit='ARS-HDF' WHERE inst_code='ARS_32';
            UPDATE institution SET organizational_unit='ARS-IDF' WHERE inst_code='ARS_11';
            UPDATE institution SET organizational_unit='ARS-REUNION' WHERE inst_code='ARS_04';
            UPDATE institution SET organizational_unit='ARS-MARTINIQUE' WHERE inst_code='ARS_02';
            UPDATE institution SET organizational_unit='ARS-MAYOTTE' WHERE inst_code='ARS_06';
            UPDATE institution SET organizational_unit='ARS-NORMANDIE' WHERE inst_code='ARS_28';
            UPDATE institution SET organizational_unit='ARS-NA' WHERE inst_code='ARS_75';
            UPDATE institution SET organizational_unit='ARS-OC' WHERE inst_code='ARS_76';
            UPDATE institution SET organizational_unit='ARS-PDL' WHERE inst_code='ARS_52';
            UPDATE institution SET organizational_unit='ARS-PACA' WHERE inst_code='ARS_93';
            UPDATE institution SET organizational_unit='' WHERE inst_code='SCN';
            UPDATE institution SET organizational_unit='' WHERE inst_code='ADMIN_CENTR';
            UPDATE institution SET organizational_unit='' WHERE inst_code='NOUVEAU';
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE institution
            DROP COLUMN organizational_unit;
        `);
    }

}
