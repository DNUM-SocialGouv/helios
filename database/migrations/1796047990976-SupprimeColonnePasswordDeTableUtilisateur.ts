import { MigrationInterface, QueryRunner } from "typeorm";

export class SupprimeColonnePasswordDeTableUtilisateur1796047990976 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE utilisateur 
            DROP COLUMN ut_password,
            DROP COLUMN lock_until,
            DROP COLUMN failed_attempts,
            DROP COLUMN ut_last_pwd_change_date;
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE utilisateur ADD COLUMN ut_password VARCHAR(255);
            ALTER TABLE utilisateur ADD COLUMN lock_until TIMESTAMP;
            ALTER TABLE utilisateur ADD COLUMN failed_attempts INTEGER DEFAULT 0;
            ALTER TABLE utilisateur ADD COLUMN ut_last_pwd_change_date DATE;
        `);
    }

}
