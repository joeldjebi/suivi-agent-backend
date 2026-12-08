import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Ajoute un nouveau prospect fourni par l'éditeur : Potentia Africa (agence conseil Afrique,
 * bureaux Paris + Abidjan — RH, marketing opérationnel & digital, événementiel). Fit PerformX =
 * le marketing opérationnel/événementiel déploie des équipes terrain (promoteurs, animateurs,
 * activations), comme ATOM BTL / Djembey. Coordonnées publiques relevées sur potentiafrica.net.
 * Décideur/fondateur non identifié publiquement (petite structure : contact@ + tél = accès direct).
 * Insertion idempotente (pas de doublon si le nom existe déjà).
 */
export class ProspectPotentiaAfrica1765600000011 implements MigrationInterface {
  name = 'ProspectPotentiaAfrica1765600000011';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(
      `INSERT INTO prospects
         (entreprise, pays, secteur, ville, contact_nom, telephone, email, canal,
          site, linkedin, facebook, instagram, prioritaire, notes)
       SELECT $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14
        WHERE NOT EXISTS (SELECT 1 FROM prospects WHERE entreprise = $1)`,
      [
        'Potentia Africa',
        'Côte d’Ivoire',
        'Conseil — RH, marketing opérationnel & digital, événementiel',
        'Abidjan',
        'Direction / fondateur·rice (à identifier)',
        '+225 07 03 13 84 08',
        'contact@potentiafrica.net',
        'Téléphone / e-mail / LinkedIn',
        'https://www.potentiafrica.net',
        'https://www.linkedin.com/company/potentiafrica/',
        'https://www.facebook.com/potentiafrica',
        'https://www.instagram.com/potentiafrica_stories',
        true,
        "Agence conseil dédiée à l'Afrique (bureaux Paris + Abidjan), 2-10 personnes, ~6k abonnés LinkedIn. " +
          'Services : RH (chasse de tête, marque employeur), marketing opérationnel & digital, événementiel & RP. ' +
          'Fit PerformX = marketing opérationnel/événementiel → équipes terrain (promoteurs, animateurs, activations), comme ATOM BTL / Djembey. ' +
          'Ajouté le 2026-12-08 (prospect fourni par l’utilisateur). Décideur/fondateur non identifié publiquement (recherche LinkedIn + web infructueuse) ; ' +
          'petite structure → contact@potentiafrica.net + tél Abidjan +225 07 03 13 84 08 = accès direct, sinon se connecter au fondateur via la page LinkedIn. ' +
          'Siège Abidjan : 11 BP 853, Abidjan 11. Bureau Paris : 231 Rue St Honoré, 75001 (+33 1 56 88 29 87).',
      ],
    );
  }

  public async down(q: QueryRunner): Promise<void> {
    await q.query(`DELETE FROM prospects WHERE entreprise = $1`, [
      'Potentia Africa',
    ]);
  }
}
