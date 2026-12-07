import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Met à jour les modèles de message de prospection (e-mail / WhatsApp) avec le
 * positionnement « solution locale Afrique de l'Ouest », l'offre « Clients Fondateurs »
 * (démo gratuite + mise en place offerte, 10 premières entreprises), le lien de la
 * Page Facebook (facebook.com/performx.ci) et la signature « L'équipe PerformX ».
 * Variables disponibles : {{entreprise}}, {{contact}}. Un modèle par canal.
 */
export class ProspectsTemplatesUpdate1765600000006
  implements MigrationInterface
{
  name = 'ProspectsTemplatesUpdate1765600000006';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(
      `UPDATE prospect_templates SET objet = $1, corps = $2, updated_at = now() WHERE canal = 'email'`,
      [
        '{{entreprise}} — suivez vos équipes terrain en temps réel',
        `Bonjour {{contact}},

Je me permets de vous contacter car PerformX aide les entreprises à forte présence terrain (distribution, agro, télécoms, services…) à reprendre le contrôle de leur force de vente.

Concrètement, avec PerformX vous :
• suivez vos commerciaux/agents en temps réel sur une carte ;
• obtenez une preuve de chaque visite (photo + position GPS + heure) ;
• centralisez la prise de commande et vos tableaux de bord.

C'est une solution locale, pensée pour le contexte ivoirien (y compris les zones à connexion faible), avec un support de proximité.

Nous lançons une offre Clients Fondateurs : pour les 10 premières entreprises, la démo est gratuite et la mise en place est offerte.

Seriez-vous disponible pour une démo de 15 à 20 minutes cette semaine ou la semaine prochaine ?

Bien à vous,
L'équipe PerformX
+225 01 50 03 09 25 · performx.online · facebook.com/performx.ci`,
      ],
    );

    await q.query(
      `UPDATE prospect_templates SET corps = $1, updated_at = now() WHERE canal = 'whatsapp'`,
      [
        `Bonjour {{contact}}, ici l'équipe PerformX 👋
Nous avons développé une solution ivoirienne pour suivre les équipes terrain en temps réel : géolocalisation, visites prouvées (photo + GPS), prise de commande et tableaux de bord — pensée pour nos réalités.
Nous pensons que cela peut aider {{entreprise}} à mieux piloter sa force de vente.
Pouvons-nous vous offrir une démo gratuite de 15 min cette semaine ? (Nos 10 premiers clients ont en plus la mise en place offerte.)
Aperçu : facebook.com/performx.ci`,
      ],
    );
  }

  public async down(q: QueryRunner): Promise<void> {
    // Restaure les modèles par défaut d'origine (migration Prospects1765500000000).
    await q.query(
      `UPDATE prospect_templates SET objet = $1, corps = $2, updated_at = now() WHERE canal = 'email'`,
      [
        'PerformX — suivi de vos équipes de terrain en temps réel',
        `Bonjour {{contact}},

Je me permets de vous contacter au sujet de {{entreprise}}. PerformX est une solution de suivi des équipes de terrain en temps réel : géolocalisation des agents, planification des visites, missions avec preuves (photos, position), et tableaux de bord pour les responsables.

Pour une structure comme la vôtre, cela permet de savoir où sont les agents, de fiabiliser les tournées et de suivre le travail terrain depuis un simple téléphone.

Une courte vidéo de présentation (1 min) : https://performx.online/video

Seriez-vous disponible 15 minutes cette semaine ou la semaine prochaine pour une démonstration ?

Bien cordialement,`,
      ],
    );

    await q.query(
      `UPDATE prospect_templates SET corps = $1, updated_at = now() WHERE canal = 'whatsapp'`,
      [
        `Bonjour {{contact}}, ici [Votre nom] de PerformX. Nous aidons les structures comme {{entreprise}} à suivre leurs équipes de terrain en temps réel (géolocalisation, visites, missions avec preuves). Courte vidéo : https://performx.online/video — auriez-vous 15 min pour une démo ?`,
      ],
    );
  }
}
