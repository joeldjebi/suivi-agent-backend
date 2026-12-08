import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * 2ᵉ passe de profils LinkedIn DIRECTS (vérifiés un par un sur LinkedIn le 2026-12-08) :
 * - Wave Sénégal : profil direct du DG confirmé.
 * - COFINA CI : NOUVEAU DG identifié (l'ancien contact Didier Logon ayant quitté l'entreprise) —
 *   on corrige l'interlocuteur et on met son profil direct.
 * Traces de recherche pour les décideurs NON trouvés (Glovo, Prosuma, G4S) : note seulement.
 * Rien d'inventé.
 */
const DIRECT: {
  entreprise: string;
  linkedin: string;
  contact?: string;
  note: string;
}[] = [
  {
    entreprise: 'Wave Sénégal',
    linkedin: 'https://www.linkedin.com/in/emgueye/',
    note: ' · LinkedIn DIRECT vérifié (2026-12-08) : El Hadji Malick Guèye, Directeur Général Wave Digital Finance.',
  },
  {
    entreprise: 'COFINA Côte d’Ivoire',
    contact: 'Sié Amed Toure (Directeur Général COFINA Côte d’Ivoire)',
    linkedin: 'https://www.linkedin.com/in/si%C3%A9-amed-toure-2901a676/',
    note: ' · ✅ 2026-12-08 : NOUVEAU DG identifié = Sié Amed Toure, DG COFINA CI (remplace Didier Logon, parti). LinkedIn direct vérifié.',
  },
];

// Décideurs NON trouvés publiquement après recherche LinkedIn (trace, pas de lien ajouté).
const NOT_FOUND: { entreprise: string; note: string }[] = [
  {
    entreprise: 'Glovo Côte d’Ivoire',
    note: ' · 2026-12-08 : aucun GM Glovo CI ACTUEL trouvé sur LinkedIn (ex-GM Sarah Jaziri → Flouci, Maguelone Biau → Sikili ; Glovo a réduit sa voilure en CI). Passer par le formulaire pro / la page Glovo.',
  },
  {
    entreprise: 'Groupe Prosuma',
    note: ' · 2026-12-08 : directeur commercial/distribution Prosuma non identifié sur LinkedIn (résultats hors Prosuma). Décideur toujours non public.',
  },
  {
    entreprise: 'Continental Security / G4S CI',
    note: ' · 2026-12-08 : pas de DG/directeur commercial G4S CI sur LinkedIn (seul un « IT Manager chez G4S »). Le téléphone +225 27 22 48 01 00 reste le meilleur canal.',
  },
];

export class ProspectsLinkedInDirect21765600000009 implements MigrationInterface {
  name = 'ProspectsLinkedInDirect21765600000009';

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
