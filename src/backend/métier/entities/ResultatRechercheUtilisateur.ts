import { UtilisateurModel } from '../../../../database/models/UtilisateurModel';

export type ResultatRechercheUtilisateur = {
  data: UtilisateurModel[];
  total: number;
  keyWord: string;
  currentPage: number;
  lastPage: number;
  itemsPerPage: number;
};
