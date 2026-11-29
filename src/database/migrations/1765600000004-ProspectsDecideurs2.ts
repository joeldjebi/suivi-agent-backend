import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * 2ᵉ passe décideurs : complète l'interlocuteur (directeur commercial / DG) et un accès LinkedIn
 * pour le reste des prospects (Côte d'Ivoire hors 1er lot + sous-région). LinkedIn direct quand
 * le profil est confirmé (Yango, Yobante), sinon lien de recherche. Infos publiques, « à vérifier »
 * quand la source est unique/ancienne ; rien d'inventé ; les non identifiés ne sont pas modifiés.
 */
const recherche = (q: string) =>
  `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(q)}`;

const D: { entreprise: string; contact: string; linkedin: string; note: string }[] = [
  // Côte d'Ivoire
  { entreprise: 'Baobab Côte d’Ivoire', contact: 'Ruben Dieudonné (Directeur Général CI)', linkedin: recherche('Ruben Dieudonné Baobab Côte d’Ivoire'), note: ' · Décideur : Ruben Dieudonné, DG Baobab CI (à vérifier, presse 2022–2025). À joindre via LinkedIn.' },
  { entreprise: 'COFINA Côte d’Ivoire', contact: 'Didier Logon (Directeur Général CI)', linkedin: recherche('Didier Logon COFINA Côte d’Ivoire'), note: ' · Décideur : Didier Logon, DG Cofina CI (à vérifier, source 2020 ; ≠ Cofina Togo). À joindre via LinkedIn.' },
  { entreprise: 'NSIA Assurances CI', contact: 'Magloire Dochamou (Directeur Général)', linkedin: recherche('Magloire Dochamou NSIA Assurances'), note: ' · Décideur : Magloire Dochamou, DG NSIA Assurances CI (nomination 2023, à revérifier). À joindre via LinkedIn.' },
  { entreprise: 'Sunu Assurances CI', contact: 'Gildas N’Zouba (DG & Directeur de zone CI)', linkedin: recherche('Gildas N’Zouba Sunu Assurances'), note: ' · Décideur : Gildas N’Zouba, DG Sunu Vie & IARD CI (2024–2026 ; un autre nom, Landry Angoua, circule — à vérifier). À joindre via LinkedIn.' },
  { entreprise: 'Ubipharm / Laborex CI', contact: 'Dr Pétanguy Isaak Coulibaly (Directeur Général CI)', linkedin: recherche('Pétanguy Isaak Coulibaly Ubipharm'), note: ' · Décideur : Dr Pétanguy Isaak Coulibaly, DG Ubipharm CI (fiable, site officiel mai 2026 ; CEO groupe Gérard Mangoua). À joindre via LinkedIn.' },
  { entreprise: 'Brassivoire (Heineken/CFAO)', contact: 'Victor Madiela (Directeur Général)', linkedin: recherche('Victor Madiela Brassivoire'), note: ' · Décideur : Victor Madiela, DG Brassivoire (nommé par Heineken, date imprécise — à vérifier). À joindre via LinkedIn.' },
  { entreprise: 'Yango Delivery CI', contact: 'Kadotien Alassane Soro (Country Head Yango CI)', linkedin: 'https://ci.linkedin.com/in/kadotien-alassane-soro-elric', note: ' · Décideur : Kadotien Alassane Soro, Country Head Yango CI (fiable, LinkedIn vérifié). Profil LinkedIn direct ci-contre.' },
  // Sous-région
  { entreprise: 'ACEP Sénégal', contact: 'Souleymane Sarr (Directeur Général)', linkedin: recherche('Souleymane Sarr ACEP Sénégal'), note: ' · Décideur : Souleymane Sarr, DG ACEP Sénégal (à vérifier). À joindre via LinkedIn.' },
  { entreprise: 'Baobab Sénégal', contact: 'Mamadou Cissé (Directeur Général)', linkedin: recherche('Mamadou Cissé Baobab Sénégal'), note: ' · Décideur : Mamadou Cissé, DG Baobab Sénégal (à vérifier, source unique). À joindre via LinkedIn.' },
  { entreprise: 'PAMECAS', contact: 'Malick Diop (Directeur Général)', linkedin: recherche('Malick Diop PAMECAS'), note: ' · Décideur : Malick Diop, DG PAMECAS (faible, source 2020 — à reconfirmer). À joindre via LinkedIn.' },
  { entreprise: 'U-IMCEC', contact: 'Ousmane Thiongane (Directeur Général)', linkedin: recherche('Ousmane Thiongane U-IMCEC'), note: ' · Décideur : Ousmane Thiongane, DG U-IMCEC (à vérifier — donné « sortant » en 2026, transition). À joindre via LinkedIn.' },
  { entreprise: 'Paps', contact: 'Bamba Lo (Co-fondateur & Directeur Général)', linkedin: recherche('Bamba Lo Paps Sénégal'), note: ' · Décideur : Bamba Lo, co-fondateur & CEO Paps (fiable). À joindre via LinkedIn.' },
  { entreprise: 'Yobante Express', contact: 'Oumar Basse (Fondateur & CEO)', linkedin: 'https://sn.linkedin.com/in/oumar-basse', note: ' · Décideur : Oumar Basse, fondateur & CEO Yobante (fiable, LinkedIn vérifié). Profil LinkedIn direct ci-contre.' },
  { entreprise: 'Kafo Jiginew', contact: 'Alou Sidibé (Directeur Général)', linkedin: recherche('Alou Sidibé Kafo Jiginew'), note: ' · Décideur : Alou Sidibé, DG Kafo Jiginew (à vérifier, source ancienne). À joindre via LinkedIn.' },
  { entreprise: 'Nyèsigiso', contact: 'Modibo Coulibaly (Directeur Général)', linkedin: recherche('Modibo Coulibaly Nyèsigiso'), note: ' · Décideur : Modibo Coulibaly, DG Nyèsigiso (faible, source non datée). À joindre via LinkedIn.' },
  { entreprise: 'RCPB', contact: 'Azaratou Sondo (Directrice Générale, FCPB)', linkedin: recherche('Azaratou Sondo FCPB caisses populaires Burkina'), note: ' · Décideur : Azaratou Sondo, DG de la Faîtière (FCPB/RCPB), sources 2025–2026. À joindre via LinkedIn.' },
  { entreprise: 'PADME', contact: 'Désiré Dossou Gogan (Directeur Général)', linkedin: recherche('Désiré Dossou Gogan PADME Bénin'), note: ' · Décideur : Désiré Dossou Gogan, DG PADME (faible, nommé 2015 — à reconfirmer). À joindre via LinkedIn.' },
  { entreprise: 'FUCEC-Togo', contact: 'Fédy Kokoumey (Directeur Général)', linkedin: recherche('Fédy Kokoumey FUCEC Togo'), note: ' · Décideur : Fédy Kokoumey, DG FUCEC-Togo (à vérifier, sources anciennes). À joindre via LinkedIn.' },
  { entreprise: 'Crédit Rural de Guinée', contact: 'Amara Kourouma (Directeur Général)', linkedin: recherche('Amara Kourouma Crédit Rural de Guinée'), note: ' · Décideur : Amara Kourouma, DG Crédit Rural de Guinée (sources 2018–2022, à reconfirmer). À joindre via LinkedIn.' },
  { entreprise: 'Groupe NSIA (régional)', contact: 'Jean Kacou Diagou (PDG du Groupe)', linkedin: recherche('Jean Kacou Diagou NSIA'), note: ' · Décideur : Jean Kacou Diagou, PDG Groupe NSIA (Léonce Yacé = DG Holding Financière NSIA). À joindre via LinkedIn.' },
  { entreprise: 'Groupe Sunu', contact: 'Mohamed Bah (Directeur Général du Groupe)', linkedin: recherche('Mohamed Bah Sunu Group'), note: ' · Décideur : Mohamed Bah, DG Groupe Sunu (source 2024). À joindre via LinkedIn.' },
  { entreprise: 'Gozem', contact: 'Gregory Costamagna (Co-fondateur & Co-CEO)', linkedin: recherche('Gregory Costamagna Gozem'), note: ' · Décideur : Gregory Costamagna, co-fondateur & co-CEO Gozem (avec Raphaël Dana). À joindre via LinkedIn.' },
  { entreprise: 'Orange Money Sénégal', contact: 'Youssoupha Sall (DG, Orange Finances Mobiles)', linkedin: recherche('Youssoupha Sall Orange Finances Mobiles Sénégal'), note: ' · Décideur : Youssoupha Sall, DG Orange Finances Mobiles Sénégal (à vérifier, successeur récent). À joindre via LinkedIn.' },
];

export class ProspectsDecideurs21765600000004 implements MigrationInterface {
  name = 'ProspectsDecideurs21765600000004';

  public async up(q: QueryRunner): Promise<void> {
    for (const d of D) {
      await q.query(
        `UPDATE prospects
            SET contact_nom = $2,
                linkedin = $3,
                notes = COALESCE(notes, '') || $4,
                updated_at = now()
          WHERE entreprise = $1`,
        [d.entreprise, d.contact, d.linkedin, d.note],
      );
    }
  }

  public async down(): Promise<void> {
    // Données éditoriales : pas de retour arrière.
  }
}
