import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * 3ᵉ passe de profils LinkedIn DIRECTS (vérifiés sur LinkedIn le 2026-12-08) pour les décideurs
 * qui restaient « non public » : Groupe Prosuma et G4S CI. Glovo CI : toujours aucun décideur
 * ACTUEL trouvé (activité fortement réduite en CI) → note seulement. Rien d'inventé.
 */
const DIRECT: {
  entreprise: string;
  linkedin: string;
  contact?: string;
  note: string;
}[] = [
  {
    entreprise: 'Groupe Prosuma',
    contact: 'Myriam-Emmanuella Kouao (Secrétaire Général, Groupe Prosuma)',
    linkedin: 'https://www.linkedin.com/in/myriam-emmanuella-kouao-epse-kouakou-7302803/',
    note: ' · ✅ 2026-12-08 : contact Prosuma identifié = Myriam-Emmanuella Kouao, Secrétaire Général Groupe Prosuma (LinkedIn direct vérifié). Alt. opérationnelle : Moussa El Hage, Directeur logistique adjoint (supply chain) — à chercher sur LinkedIn.',
  },
  {
    entreprise: 'Continental Security / G4S CI',
    contact: 'Aime N’Goroma (Directeur Marketing, G4S Secure Solutions Africa)',
    linkedin: 'https://www.linkedin.com/in/aime-n-goroma-621aab6a/',
    note: ' · ✅ 2026-12-08 : contact commercial G4S identifié = Aime N’Goroma, Directeur Marketing G4S Secure Solutions (Africa), basé à Abidjan (LinkedIn direct vérifié). Le tél +225 27 22 48 01 00 reste un canal direct.',
  },
];

const NOT_FOUND: { entreprise: string; note: string }[] = [
  {
    entreprise: 'Glovo Côte d’Ivoire',
    note: ' · 2026-12-08 (2e recherche) : toujours aucun responsable Glovo CI ACTUEL sur LinkedIn (tous les profils Glovo CI trouvés sont des ex-salariés partis ailleurs). Glovo a fortement réduit son activité en CI → à déprioriser ou passer par le formulaire pro / la page Glovo.',
  },
];

export class ProspectsLinkedInDirect31765600000010 implements MigrationInterface {
  name = 'ProspectsLinkedInDirect31765600000010';

  public async up(q: QueryRunner): Promise<void> {
    for (const d of DIRECT) {
      await q.query(
        `UPDATE prospects
            SET linkedin = $2,
                contact_nom = COALESCE($3, contact_nom),
                notes = COALESCE(notes, '') || $4,
                updated_at = now()
          WHERE entreprise = $1`,
        [d.entreprise, d.linkedin, d.contact ?? null, d.note],
      );
    }
    for (const n of NOT_FOUND) {
      await q.query(
        `UPDATE prospects
            SET notes = COALESCE(notes, '') || $2, updated_at = now()
          WHERE entreprise = $1`,
        [n.entreprise, n.note],
      );
    }
  }

  public async down(): Promise<void> {
    // Données éditoriales : pas de retour arrière.
  }
}
