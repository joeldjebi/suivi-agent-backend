import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Renseigne, pour les prospects prioritaires, le DÉCIDEUR à contacter (directeur commercial /
 * des ventes, à défaut DG) : nom + fonction dans « contact », et un lien de RECHERCHE LinkedIn
 * (nom + entreprise) sur l'icône LinkedIn — le canal réaliste pour joindre ces personnes.
 * Infos publiques issues de presse / pages officielles ; les postes changent vite → « à vérifier »
 * quand la source est unique. Rien n'est inventé ; les non identifiés ne sont pas modifiés.
 */
const linkedin = (q: string) =>
  `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(q)}`;

const DECIDEURS: {
  entreprise: string;
  contact: string;
  rechercheLinkedIn: string;
  note: string;
}[] = [
  { entreprise: 'MTN MoMo CI', contact: 'Abbad Reda (Directeur Général)', rechercheLinkedIn: 'Abbad Reda MTN Côte d’Ivoire', note: ' · Décideur : Abbad Reda, DG MTN CI (fiable, prise de fonction sept. 2026, source AIP). À joindre via LinkedIn.' },
  { entreprise: 'Jumia Côte d’Ivoire', contact: 'Caroline Petit (CEO Jumia CI)', rechercheLinkedIn: 'Caroline Petit Jumia', note: ' · Décideur : Caroline Petit, CEO Jumia CI (fiable, page dirigeants Jumia Group). À joindre via LinkedIn.' },
  { entreprise: 'Wave Sénégal', contact: 'El Hadji Malick Guèye (Directeur Général)', rechercheLinkedIn: 'El Hadji Malick Guèye Wave', note: ' · Décideur : El Hadji Malick Guèye, DG Wave Digital Finance (fiable, presse 2026). À joindre via LinkedIn.' },
  { entreprise: 'Advans Côte d’Ivoire', contact: 'Bamisso Lanta Diabaté (Directrice Commerciale)', rechercheLinkedIn: 'Bamisso Lanta Diabaté Advans', note: ' · Décideur : Bamisso Lanta Diabaté, Dir. Commerciale (à vérifier, source LinkedIn 2026). Alt. DG Mariam Djibo (départ possible). À joindre via LinkedIn.' },
  { entreprise: 'SOLIBRA (Castel)', contact: 'Julien Zayro (Dir. Commercial & Marketing)', rechercheLinkedIn: 'Julien Zayro SOLIBRA', note: ' · Décideur : Julien Zayro, Dir. Commercial & Marketing (à vérifier). Alt. DG Marc Pozmentier. À joindre via LinkedIn.' },
  { entreprise: 'Orange Money CI', contact: 'Rosemonde Kouadio (DG par intérim)', rechercheLinkedIn: 'Rosemonde Kouadio Orange Money Côte d’Ivoire', note: ' · Décideur : Rosemonde Kouadio, DG p.i. Orange Money CI (à vérifier, intérim — source Sika Finance fév. 2026). À joindre via LinkedIn.' },
  { entreprise: 'UNACOOPEC-CI', contact: 'Issiaka Savane (Directeur Général)', rechercheLinkedIn: 'Issiaka Savane UNACOOPEC', note: ' · Décideur : Issiaka Savane, DG (à vérifier, annuaire sans date). À joindre via LinkedIn.' },
  { entreprise: 'Glovo Côte d’Ivoire', contact: 'Sarah Jaziri (General Manager / CEO)', rechercheLinkedIn: 'Sarah Jaziri Glovo', note: ' · Décideur : Sarah Jaziri, GM/CEO Glovo CI (à vérifier, presse). À joindre via LinkedIn.' },
];

export class ProspectsDecideurs1765600000003 implements MigrationInterface {
  name = 'ProspectsDecideurs1765600000003';

  public async up(q: QueryRunner): Promise<void> {
    for (const d of DECIDEURS) {
      await q.query(
        `UPDATE prospects
            SET contact_nom = $2,
                linkedin = $3,
                notes = COALESCE(notes, '') || $4,
                updated_at = now()
          WHERE entreprise = $1`,
        [d.entreprise, d.contact, linkedin(d.rechercheLinkedIn), d.note],
      );
    }
  }

  public async down(): Promise<void> {
    // Données éditoriales : pas de retour arrière.
  }
}
