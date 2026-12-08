import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Remplace les liens de RECHERCHE LinkedIn par les PROFILS DIRECTS des décideurs, vérifiés
 * un par un sur LinkedIn le 2026-12-08 (profil ouvert, titre + entreprise confirmés). Corrige
 * aussi l'interlocuteur quand la vérif l'a montré (Orange CI). Pour deux prospects, le décideur
 * noté a quitté l'entreprise : on NE met PAS de profil (risque de mauvaise personne), on ajoute
 * seulement un avertissement « à revérifier ». Rien d'inventé.
 */
const DIRECT: {
  entreprise: string;
  linkedin: string;
  contact?: string;
  note: string;
}[] = [
  {
    entreprise: 'MTN MoMo CI',
    linkedin: 'https://www.linkedin.com/in/abbadreda/',
    note: ' · LinkedIn DIRECT vérifié (2026-12-08) : Abbad Reda, CEO MTN Côte d’Ivoire (~14 k abonnés).',
  },
  {
    entreprise: 'Orange Money CI',
    contact: 'Rosemonde Bile-Kouadio (Directrice du réseau de Distribution, Orange CI)',
    linkedin: 'https://www.linkedin.com/in/rosemonde-bile-kouadio-0a06661a4/',
    note: ' · LinkedIn DIRECT vérifié (2026-12-08). Correction : interlocutrice = Rosemonde Bile-Kouadio, Directrice du RÉSEAU DE DISTRIBUTION Orange CI (très pertinent : pilote les équipes terrain), et non « DG Orange Money p.i. ».',
  },
  {
    entreprise: 'Advans Côte d’Ivoire',
    linkedin: 'https://www.linkedin.com/in/bamisso-lanta-diabate-8466a4133/',
    note: ' · LinkedIn DIRECT vérifié (2026-12-08) : Bamisso Lanta Diabaté, Directrice Commerciale Advans CI.',
  },
  {
    entreprise: 'SOLIBRA (Castel)',
    linkedin: 'https://www.linkedin.com/in/julien-zayro-9007339b/',
    note: ' · LinkedIn DIRECT vérifié (2026-12-08) : Julien Zayro, Directeur Commercial & Marketing SOLIBRA / Groupe Castel.',
  },
  {
    entreprise: 'UNACOOPEC-CI',
    linkedin: 'https://www.linkedin.com/in/issiaka-savane-332943a/',
    note: ' · LinkedIn DIRECT vérifié (2026-12-08) : Issiaka Savane, Director UNACOOPEC.CI.',
  },
  {
    entreprise: 'Baobab Côte d’Ivoire',
    linkedin: 'https://www.linkedin.com/in/ruben-dieudonne-04305495/',
    note: ' · LinkedIn DIRECT vérifié (2026-12-08) : Ruben Dieudonne, Directeur Général Baobab CI.',
  },
];

// Décideurs qui ont QUITTÉ l'entreprise (vérif 2026-12-08) : on garde le lien existant mais on alerte.
const OUTDATED: { entreprise: string; note: string }[] = [
  {
    entreprise: 'Glovo Côte d’Ivoire',
    note: ' · ⚠️ 2026-12-08 : Sarah Jaziri a QUITTÉ Glovo (désormais chez Flouci). Décideur Glovo CI à revérifier avant tout contact.',
  },
  {
    entreprise: 'COFINA Côte d’Ivoire',
    note: ' · ⚠️ 2026-12-08 : Didier Logon a QUITTÉ Cofina (désormais Président du Groupe Abedua). Décideur Cofina CI à revérifier avant tout contact.',
  },
];

export class ProspectsLinkedInDirect1765600000008 implements MigrationInterface {
  name = 'ProspectsLinkedInDirect1765600000008';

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
    for (const o of OUTDATED) {
      await q.query(
        `UPDATE prospects
            SET notes = COALESCE(notes, '') || $2, updated_at = now()
          WHERE entreprise = $1`,
        [o.entreprise, o.note],
      );
    }
  }

  public async down(): Promise<void> {
    // Données éditoriales : pas de retour arrière.
  }
}
