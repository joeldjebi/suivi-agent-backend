import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * 3ᵉ passe (11 prospects restants, PME/distributeurs) : un seul décideur public trouvé
 * (SDTM-CI / Carré d'Or), plus quelques sites officiels. Pour les autres, rien de fiable :
 * on note seulement « décideur non public » pour tracer la recherche. Rien d'inventé.
 */
const recherche = (q: string) =>
  `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(q)}`;

const OPS: { entreprise: string; contact?: string; linkedin?: string; site?: string; note: string }[] = [
  { entreprise: 'SDTM-CI / Carré d’Or', contact: 'Ezzedine Mohamed (Directeur Général)', linkedin: recherche('Ezzedine Mohamed SDTM-CI Carré d’Or'), note: ' · Décideur : Ezzedine Mohamed, DG SDTM-CI (moyenne — source conditions officielles Coca-Cola 2026). À joindre via LinkedIn.' },
  { entreprise: 'Groupe Prosuma', site: 'groupeprosuma.com', note: ' · Décideur non public (3e passe). Site officiel ; page LinkedIn entreprise à chercher manuellement.' },
  { entreprise: 'Continental Security / G4S CI', site: 'https://www.g4s.com/en-ci', note: ' · DG actuel non public (ancien DG parti fin 2019). Site officiel ; pas de page LinkedIn CI dédiée.' },
  { entreprise: 'ATOM BTL', site: 'atom-btl.com', note: ' · Décideur non public (3e passe). Site officiel ; LinkedIn à chercher manuellement.' },
  { entreprise: 'Djembey', site: 'djembey.ci', note: ' · Décideur non public (3e passe). Site officiel (déduit des e-mails @djembey.ci).' },
  { entreprise: 'ALIDé', site: 'alide-bj.org', note: ' · Décideur non public. Site officiel (à vérifier).' },
  { entreprise: 'DPCI (Distribution Pharmaceutique de CI)', note: ' · Décideur non trouvé publiquement (3e passe ; pistes faibles non datées). RCCM / LinkedIn manuel conseillé.' },
  { entreprise: 'CDCI', note: ' · Décideur CDCI non confirmé (maison-mère Retail Holding : Riyad Laissaoui, DG groupe). À vérifier via LinkedIn.' },
  { entreprise: 'ALL’Marketing', note: ' · Décideur non trouvé publiquement (3e passe).' },
  { entreprise: 'Soro Yiriwaso', note: ' · Décideur non trouvé publiquement (3e passe ; IMF de Sikasso).' },
  { entreprise: 'Laly Express', note: ' · Décideur non trouvé publiquement (3e passe).' },
];

export class ProspectsDecideurs31765600000005 implements MigrationInterface {
  name = 'ProspectsDecideurs31765600000005';

  public async up(q: QueryRunner): Promise<void> {
    for (const op of OPS) {
      const sets: string[] = [];
      const vals: unknown[] = [op.entreprise];
      let i = 2;
      if (op.contact !== undefined) { sets.push(`contact_nom = $${i++}`); vals.push(op.contact); }
      if (op.linkedin !== undefined) { sets.push(`linkedin = $${i++}`); vals.push(op.linkedin); }
      if (op.site !== undefined) { sets.push(`site = $${i++}`); vals.push(op.site); }
      sets.push(`notes = COALESCE(notes, '') || $${i++}`);
      vals.push(op.note);
      sets.push(`updated_at = now()`);
      await q.query(`UPDATE prospects SET ${sets.join(', ')} WHERE entreprise = $1`, vals);
    }
  }

  public async down(): Promise<void> {
    // Données éditoriales : pas de retour arrière.
  }
}
