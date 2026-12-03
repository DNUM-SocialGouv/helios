import { format } from "date-fns";
import fs from "fs";
import path from "path";
import { ArrayContains, DataSource, ILike, IsNull, LessThan, MoreThan, Not } from "typeorm";

import { FavorisModel } from "../../../../../database/models/FavorisModel";
import { InstitutionModel } from "../../../../../database/models/InstitutionModel";
import { ProfilModel } from "../../../../../database/models/ProfilModel";
import { RoleModel } from "../../../../../database/models/RoleModel";
import { SearchHistoryModel } from "../../../../../database/models/SearchHistoryModel";
import { UserListModel } from "../../../../../database/models/UserListModel";
import { UtilisateurModel } from "../../../../../database/models/UtilisateurModel";
import { ResultatRechercheUtilisateur } from "../../../métier/entities/ResultatRechercheUtilisateur";
import { Institution } from "../../../métier/entities/Utilisateur/Institution";
import { UtilisateurLoader } from "../../../métier/gateways/UtilisateurLoader";
import { sendEmail } from "../../../sendEmail";

export class TypeOrmUtilisateurLoader implements UtilisateurLoader {
  constructor(private readonly orm: Promise<DataSource>) { }
  async getUserByCode(code: string): Promise<UtilisateurModel | null> {
    const user = await (await this.orm).getRepository(UtilisateurModel).findOne({ where: { code: code }, relations: ["institution"] });
    if (!user) return null;
    return user;
  }

  async getUserByEmail(email: string): Promise<UtilisateurModel | null> {
    const user = await (await this.orm).getRepository(UtilisateurModel).findOne({ where: { email: email }, relations: ["institution"] });
    if (!user) return null;
    return user;
  }

  async updateLastConnectionDate(email: string): Promise<boolean> {
    const user = await (await this.orm).getRepository(UtilisateurModel).findOneBy({ email: email.trim().toLowerCase() });
    if (user) {
      user.lastConnectionDate = new Date();
      return (await this.orm)
        .getRepository(UtilisateurModel)
        .save(user)
        .then(async () => {
          return true;
        })
        .catch((error) => {
          // eslint-disable-next-line no-console
          console.log("error", error);
          return false;
        });
    }
    return false;
  }

  async checkUserIsNotAdminAndInactif(email: string): Promise<boolean> {
    const user = await (await this.orm).getRepository(UtilisateurModel).findOneBy({ email: email.trim().toLowerCase() });

    // if user is not addmin
    if (user && ![1, 2].includes(Number.parseInt(user.roleId))) {
      const NMonthsAgo = new Date();
      NMonthsAgo.setMonth(new Date().getMonth() - 6);
      //if lastConnectionDate More than 6 months
      if (format(user.lastConnectionDate, "yyyy-MM-dd HH:MM:ss") < format(NMonthsAgo, "yyyy-MM-dd HH:MM:ss")) {
        //login failed && user have to change password
        return false;
      }
    }
    return true;
  }

  async checkIfEmailExists(email: string): Promise<boolean> {
    const user = await (await this.orm).getRepository(UtilisateurModel).findOneBy({ email: email.trim().toLowerCase() });
    if (user) {
      return true;
    } else return false;
  }

  async getInstitutions(): Promise<Institution[]> {
    const institutions = await (await this.orm).getRepository(InstitutionModel).find();
    return institutions;
  }

  async createAccount(firstName: string, lastName: string, email: string, institution: string): Promise<UtilisateurModel | null> {
    try {
      const account = new UtilisateurModel();
      let roleToSave;
      let profileToSave;
      const profileAdminCentral = await (await this.orm).getRepository(ProfilModel).findOneBy({
        label: ILike("%central%"),
      })
      const profileUser = await (await this.orm).getRepository(ProfilModel).findOneBy({ id: 1 }) as ProfilModel;
      const institutionToSave = await (await this.orm).getRepository(InstitutionModel).findOneBy({ code: institution });

      if (institution === 'ADMIN_CENTR') {
        roleToSave = await (await this.orm).getRepository(RoleModel).findOneBy({ code: "ADMIN_CENTR" });
        profileToSave = profileAdminCentral ? profileAdminCentral : profileUser;
      } else {
        roleToSave = await (await this.orm).getRepository(RoleModel).findOneBy({ code: "USER" });
        profileToSave = profileUser;
      }

      if (institutionToSave && roleToSave && profileToSave) {
        account.nom = lastName;
        account.prenom = firstName;
        account.email = email;
        account.institution = institutionToSave;
        account.role = roleToSave;
        account.profils = [profileToSave.code];
        account.actif = true;
        account.dateCreation = new Date();
        account.lastConnectionDate = new Date();
      }

      await (await this.orm)
        .getRepository(UtilisateurModel)
        .save(account)
        .then(async() => {
          const absolutePath = path.resolve(process.cwd(), "./public/logo-helios.png");
          const imageContent = fs.readFileSync(absolutePath, "base64");
            
          const images = [
            {
              contentType: "image/png",
              filename: "logo-helios",
              content: imageContent,
              contentId: "logo",
            },
          ];

          const date = new Date().toLocaleString('fr-FR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        }).replace(',', ' à ').replace(':', 'h');

          if (institution === 'NOUVEAU') {

            const bodyHorsARS = `
                <img src="cid:logo" alt="helios" height="auto" width="200">
                <p>Bonjour,</p>
                <p>Un nouvel utilisateur hors ARS vient de se connecter pour la première fois à Helios, le ${date}, via ProConnect</p>
                <p>Son compte a été automatiquement créé avec l'institution « Nouveau» et le rôle « Utilisateur ».</p>
                <p><b>Une action de votre part est nécessaire : </b> merci de lui attribuer l'institution et le rôle adaptés depuis la rubrique « Console d'administration ».</p>
                <p>Bien cordialement,</p>
                <p>L'équipe Helios.</p>`;
          
          // Récupérer les admins nationaux (role_id = 1)
          const nationalAdmins = await (await this.orm)
            .getRepository(UtilisateurModel)
            .find({ where: { roleId: "1" } });
          
          // Construire la liste des receveurs
          const receivers = [
            ...nationalAdmins.map(admin => admin.email),
            process.env['SUPPORT_EMAIL'] || '',
          ].filter(email => email); // Filtrer les emails vides
          
          if (receivers.length > 0) {
            await sendEmail(receivers, "[Helios]-Un nouvel utilisateur hors ARS", bodyHorsARS, images);
          }
          } else if (institutionToSave) {
             const bodyARS = `
                <img src="cid:logo" alt="helios" height="auto" width="200">
                <p>Bonjour,</p>
                <p>Un nouvel utilisateur de votre ARS vient de se connecter pour la première fois à Helios, le ${date}, via ProConnect</p>
                <p>Son compte a été automatiquement créé avec l'institution « ${institutionToSave.libelle} » et le rôle « Utilisateur ».</p>
                <p><b>Une action de votre part est nécessaire : </b> merci de lui attribuer l'institution et le rôle adaptés depuis la rubrique « Console d'administration ».</p>
                <p>Bien cordialement,</p>
                <p>L'équipe Helios.</p>`;

            // Récupérer les admins régionaux actifs (role_id = 2) de l'institution du nouveau compte
            const regionalAdmins = await (await this.orm)
              .getRepository(UtilisateurModel)
              .find({ where: { roleId: "2", institutionId: institutionToSave.id, actif: true } });

            const receivers = regionalAdmins.map(admin => admin.email).filter(email => email);

            if (receivers.length > 0) {
              await sendEmail(receivers, "[Helios]-Un Nouvel utilisateur de votre ARS", bodyARS, images);
            }
          }
        })
        .catch((error) => {
          // eslint-disable-next-line no-console
          console.log("error", error);
        });

      const user = await (await this.orm)
        .getRepository(UtilisateurModel)
        .findOne({ where: { email: account.email }, relations: ["institution"] });

      const userListModel = new UserListModel();
      userListModel.nom = 'Favoris';
      userListModel.userId = user?.code || '';
      userListModel.isFavoris = true;
      if (user) await (await this.orm).getRepository(UserListModel).createQueryBuilder().insert().values(userListModel).execute();
      
      return user;
      
    } catch (error) {
      // eslint-disable-next-line no-console
      console.log("error", error);
      return null;
    }
  }

  async getUserProfiles(codes: string[]): Promise<ProfilModel[] | null> {
    const profiles = await (await this.orm)
      .getRepository(ProfilModel)
      .createQueryBuilder("profiles")
      .where("profiles.profil_code IN (:...codes)", { codes })
      .getMany();
    return profiles;
  }

  async getUsersListPaginated(
    key = "",
    currentPage: number,
    institutionId: number,
    roleId: number,
    profilId: string,
    etatId: string,
    itemsPerPage: number,
    orderBy: string = "nom",
    sortDir: string = "DESC"
  ): Promise<ResultatRechercheUtilisateur> {
    const utilisateurRepo = (await this.orm).getRepository(UtilisateurModel);

    const NMonthsAgo = new Date();
    NMonthsAgo.setMonth(new Date().getMonth() - 6);

    const MoreThanDate = (date: Date) => MoreThan(format(date, "yyyy-MM-dd HH:MM:ss"));
    const LessThanDate = (date: Date) => LessThan(format(date, "yyyy-MM-dd HH:MM:ss"));

    let institutionCondition = {};
    if (institutionId > 0) {
      institutionCondition = { institution: { id: institutionId } };
    }

    let roleCondition = {};
    if (roleId > 0) {
      roleCondition = { role: { id: roleId } };
    }

    let profilCondition = {};
    if (profilId && profilId.length > 0) {
      profilCondition = { profils: ArrayContains([profilId]) };
    }

    let EtatCondition = {};

    switch (etatId) {
      case "actif":
        EtatCondition = { lastConnectionDate: MoreThanDate(NMonthsAgo) };
        break;
      case "inactif":
        EtatCondition = { lastConnectionDate: LessThanDate(NMonthsAgo) };
        break;
      default:
        EtatCondition = { lastConnectionDate: Not(IsNull()) };
    }

    const selectConditions = { ...institutionCondition, ...roleCondition, ...profilCondition, ...EtatCondition };

    const conditions = [
      { nom: ILike("%" + key.toString() + "%"), ...selectConditions },
      { prenom: ILike("%" + key.toString() + "%"), ...selectConditions },
      { email: ILike("%" + key.toString() + "%"), ...selectConditions },
    ];

    const currentPageA: number = Number.parseInt(currentPage as any) || 1;

    const take = itemsPerPage || 10;

    const total = await utilisateurRepo.countBy(conditions);

    let orders = {};

    switch (orderBy) {
      case "nom":
        orders = { nom: sortDir };
        break;
      case "prenom":
        orders = { prenom: sortDir };
        break;
      case "email":
        orders = { email: sortDir };
        break;
      case "institution.libelle":
        orders = { institution: { libelle: sortDir } };
        break;
      case "role.libelle":
        orders = { role: { libelle: sortDir } };
        break;
      case "lastConnectionDate":
        orders = { lastConnectionDate: sortDir };
        break;
      case "dateCreation":
        orders = { dateCreation: sortDir };
        break;
      case "etat":
        orders = { lastConnectionDate: sortDir };

        break;
      default:
        orders = { nom: "ASC" };
    }

    const data = await utilisateurRepo.find({
      where: conditions,
      order: orders,
      take,
      skip: (currentPageA - 1) * take,
      relations: {
        role: true,
        institution: true,
      },
    });


    return {
      data,
      total,
      keyWord: key,
      currentPage: currentPageA,
      lastPage: Math.ceil(total / take),
      itemsPerPage: itemsPerPage,
    };
  }

  async updateUser(userCode: string, roleCode: string, institutionCode: string, profilsCode: string[], firstname: string, lastname: string): Promise<void> {
    try {
      const user = await (await this.orm).getRepository(UtilisateurModel).findOne({ where: { code: userCode } });

      const institutionToSave = await (await this.orm).getRepository(InstitutionModel).findOneBy({ code: institutionCode });
      const roleToSave = await (await this.orm).getRepository(RoleModel).findOneBy({ code: roleCode });

      if (user && institutionToSave && roleToSave && profilsCode && profilsCode.length > 0) {
        user.institution = institutionToSave;
        user.institutionId = institutionToSave.id;
        user.role = roleToSave;
        user.roleId = roleToSave.id.toString();
        user.profils = profilsCode;
        user.prenom = firstname;
        user.nom = lastname;
        user.dateModification = new Date();
      }

      (await this.orm)
        .getRepository(UtilisateurModel)
        .save(user as UtilisateurModel)
        .then(async () => {
          return user;
        })
        .catch((error) => {
          // eslint-disable-next-line no-console
          console.log("error", error);
        });
    } catch (error) {
      // eslint-disable-next-line no-console
      console.log("error", error);
    }
  }

  async updateCgu(userCode: string, cguAccepted: boolean): Promise<void> {
    const user = await (await this.orm).getRepository(UtilisateurModel).findOne({ where: { code: userCode } });
    if (!user) {
      throw new Error("User not found");
    }

    user.cgu = cguAccepted;
    await (await this.orm).getRepository(UtilisateurModel).save(user);
  }

  async deleteUser(userCode: string): Promise<string | void> {
    try {
      const user = await (await this.orm).getRepository(UtilisateurModel).findOne({ where: { code: userCode } });

      if (user && user.id) {
        await (await this.orm).getRepository(FavorisModel).delete({ userId: user?.code as unknown as string });
        await (await this.orm).getRepository(SearchHistoryModel).delete({ userId: user?.code as unknown as string });
        await (await this.orm).getRepository(UtilisateurModel).remove(user);

        return "User deleted successfully";
      } else {
        return "User not found";
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.log("error", error);
    }
  }

  async reactivateUser(_userCode: string): Promise<string | void> {
    return "reactivateUser";
  }
}
