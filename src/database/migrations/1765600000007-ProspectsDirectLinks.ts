import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Ajoute des LIENS DIRECTS cliquables au niveau des prospects prioritaires pour la console :
 * - `site` : site officiel (apex https://) de l'entreprise, repris des sources déjà vérifiées
 *   dans les notes des passes précédentes (Contacts / Decideurs). Aucun lien inventé.
 * - `linkedin` : quand un PROFIL direct a été confirmé, on remplace le lien de RECHERCHE par
 *   l'URL du profil (gain de temps dans la console).
 * Les prospects déjà pourvus d'un `site` (Prosuma, G4S, SDTM, ATOM, Djembey, ALIDé via la
 * 3e passe) ne sont pas réécrits (garde `AND (site IS NULL OR site = '')`).
 */
const SITES: { entreprise: string; site: string }[] = [
  { entreprise: 'Advans Côte d’Ivoire', site: 'https://advanscotedivoire.com' },
  { entreprise: 'Baobab Côte d’Ivoire', site: 'https://baobab.com' },
  { entreprise: 'COFINA Côte d’Ivoire', site: 'https://cofinacotedivoire.com' },
  { entreprise: 'UNACOOPEC-CI', site: 'https://unacoopec.com' },
  { entreprise: 'Orange Money CI', site: 'https://orange.ci' },
  { entreprise: 'MTN MoMo CI', site: 'https://mtn.ci' },
  { entreprise: 'Jumia Côte d’Ivoire', site: 'https://jumia.ci' },
  { entreprise: 'Glovo Côte d’Ivoire', site: 'https://glovoapp.com' },
  { entreprise: 'SOLIBRA (Castel)', site: 'https://solibra.ci' },
  { entreprise: 'Wave Sénégal', site: 'https://wave.com' },
];

// Profils LinkedIn DIRECTS confirmés (remplacent le lien de recherche existant).
const LINKEDIN_DIRECT: { entreprise: string; linkedin: string; note: string }[] = [
  {
    entreprise: 'Jumia Côte d’Ivoire',
    linkedin: 'https://ci.linkedin.com/in/caroline-petit-0753ba27',
    note: ' · Profil LinkedIn DIRECT de Caroline Petit (CEO) trouvé via recherche — à confirmer d’un coup d’œil avant le 1er contact.',
  },
];

export class ProspectsDirectLinks1765600000007 implements MigrationInterface {
  name = 'ProspectsDirectLinks1765600000007';

  public async up(q: QueryRunner): Promise<void> {
    for (const s of SITES) {
      await q.query(
        `UPDATE prospects
            SET site = $2, updated_at = now()
          WHERE entreprise = $1 AND (site IS NULL OR site = '')`,
        [s.entreprise, s.site],
      );
    }
    for (const d of LINKEDIN_DIRECT) {
      await q.query(
        `UPDATE prospects
            SET linkedin = $2,
                notes = COALESCE(notes, '') || $3,
                updated_at = now()
          WHERE entreprise = $1`,
        [d.entreprise, d.linkedin, d.note],
      );
    }
  }

  public async down(): Promise<void> {
    // Données éditoriales : pas de retour arrière.
  }
}
