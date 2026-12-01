# Propager les données d'un groupe de zones réglementaires vers ses zones

Date : 19/11/2026, révisée le 30/11/2026

## Statut

En cours

## Contexte

Les groupes de zones réglementaires (ZR) et les ZR simples sont stockés dans la même table `regulatory_areas`, distingués par la colonne `area_type` (`GROUP` ou `ZONE`). Le lien entre un groupe et ses zones est porté par la table `regulatory_areas_group`.

On veut pouvoir saisir des données au niveau du groupe pour qu'elles s'appliquent aux zones du groupe :

- thématiques et sous-thématiques ;
- tags et sous-tags ;
- résumé ;
- période d'autorisation ;
- période d'interdiction.

Pour chacun de ces champs, une zone affiche **la valeur du groupe et, en plus, sa propre valeur**. Dans le formulaire d'une zone, ce sont deux champs séparés :

- la valeur du groupe, en lecture seule ;
- un bouton « Ajouter » qui ouvre un second champ pour la valeur propre à la zone, avec une poubelle pour le supprimer. On ne peut ajouter qu'un seul bloc.

Une zone peut aussi décocher un champ du groupe : la valeur du groupe devient alors éditable dans la zone. **C'est le choix fait sur la zone qui prend le dessus** : le groupe ne modifie jamais une zone qui a décoché un champ.

Les textes réglementaires (`refReg`, `type`, `url`, `date`, `dateFin`, `additionalRefReg`) sont déjà **hérités à la lecture** : la valeur du groupe remplace celle de la zone dans `RegulatoryAreaModel.toRegulatoryArea(mapper, group)`. Ils ne sont pas concernés par cet ADR.

## Options envisagées

1. **Copie simple** : la valeur du groupe est copiée dans les zones. Une fois copiée, elle ne se distingue plus d'une valeur propre à la zone.
2. **Héritage logique, stockage dénormalisé** (première version de cet ADR) : la zone indique quels champs elle hérite, et la valeur du groupe est écrite dans ses colonnes. Comme la colonne de la zone contient la valeur du groupe, elle ne peut pas contenir en plus une valeur propre : on ne saurait plus séparer les deux au rechargement du formulaire. Cette option ne permet donc pas d'afficher la valeur du groupe et une valeur propre.
3. **Héritage à la lecture (retenue)** : la zone ne stocke que sa propre valeur. La valeur du groupe est lue avec le groupe et ajoutée à la valeur propre au moment de l'affichage.

## Décision

### Héritage à la lecture

- **La zone ne stocke que sa propre valeur** dans ses colonnes (`resume`, `authorization_periods`, `prohibition_periods`) et dans ses tables de thématiques et de tags. Cette valeur peut être vide.
- **Colonne `regulatory_areas.inherited_fields text[]`** (migration `V0.239`), utilisée sur les zones : la liste des champs pour lesquels la valeur du groupe est affichée en plus de la valeur propre.
- **Colonne `regulatory_areas.propagated_fields text[]`** (migration `V0.239`), utilisée sur les groupes : la liste des champs que le groupe propose par défaut à ses zones.
- **Le groupe stocke ses propres valeurs** de thématiques, tags, résumé et périodes.
- Comme rien n'est copié, **modifier la valeur du groupe ne demande aucune écriture dans les zones**.

### Valeur affichée

Pour un champ de `inherited_fields`, la valeur affichée est :

- **résumé et périodes** : le texte du groupe, puis le texte de la zone, séparés par une ligne vide (deux paragraphes). Un texte vide est ignoré.
- **thématiques et tags** : l'union de ceux du groupe et de ceux de la zone. Les sous-thématiques et sous-tags d'une même thématique ou d'un même tag sont fusionnés.

Pour un champ absent de `inherited_fields`, seule la valeur propre est affichée.

Ces règles sont implémentées à trois endroits, qui doivent rester alignés :

| Où | Pour quoi |
|---|---|
| `PropagatedFieldEnum.combine` et `RegulatoryAreaEntity.displayedValues` (back) | API : liste, fiche, tableaux de bord, recherche et filtres par thématiques et tags de la liste |
| Vues SQL `regulatory_areas_with_group_values`, `themes_regulatory_areas_with_group_values`, `tags_regulatory_areas_with_group_values` (migration `V0.240`) | Tuiles vectorielles, pipeline (synchro CACEM, open data) |
| `features/RegulatoryArea/propagatedValues.ts` (front) | Formulaire de zone : validation, et valeur enregistrée quand un champ est décoché |

Les vues SQL contiennent seulement les données qui dépendent de l'héritage. Les requêtes les joignent à `regulatory_areas` par l'identifiant de la zone, au lieu de recopier la jointure vers le groupe dans chaque requête.

### Règles

**Sur la zone, par champ**

- **Case cochée** : la valeur du groupe est affichée en lecture seule. La zone peut ajouter sa propre valeur avec le bouton « Ajouter ».
- **Case décochée** : la valeur du groupe devient éditable dans la zone. À l'enregistrement, le front ajoute cette valeur, éventuellement modifiée, à la valeur propre (même règle que l'affichage), et envoie le résultat comme valeur propre. Le champ sort de `inherited_fields` : le groupe ne modifiera plus la zone.
- **Case recochée** avant d'enregistrer : les modifications faites sur la valeur du groupe sont abandonnées.

**Sur le groupe**

| Action sur le groupe | Effet sur les zones | Affichage |
|---|---|---|
| Cocher un champ, réponse **Oui** | Toutes les zones héritent du champ et affichent la valeur du groupe en plus de leur valeur propre | Encart Oui/Non, avec un lien « Voir les … » vers les valeurs propres des zones |
| Cocher un champ, réponse **Non** | Aucune zone n'hérite du champ : elles gardent seulement leur valeur propre. Pour un champ décoché puis recoché, les zones qui en héritaient arrêtent d'hériter | Encart Oui/Non, avec un lien « Voir les … » vers les valeurs propres des zones |
| Modifier la valeur d'un champ déjà coché | Aucune écriture : les zones qui héritent du champ affichent la nouvelle valeur | Si des zones n'héritent pas : encart bleu « Les modifications impacteront uniquement les réglementations qui utilisent la valeur du groupe » |
| Décocher un champ | Les zones qui en héritaient arrêtent d'hériter. **La valeur du groupe est ajoutée à leur valeur propre**, pour qu'elles continuent d'afficher la même chose | Rien |

La question Oui/Non est posée **dès qu'un champ est coché** sur un groupe qui a des zones. Elle est posée à chaque fois que le champ est coché : cocher, décocher puis recocher un champ la fait réapparaître. Elle n'est pas posée pour les champs déjà enregistrés comme propagés au chargement du groupe. L'infobulle « Voir les … » liste les valeurs propres des zones du groupe (`ownValues`), calculées par le front à partir des zones déjà chargées par `GET /groups/{id}`. Elle affiche « Aucune donnée renseignée » s'il n'y en a pas.

**Zone qui rejoint un groupe** : elle hérite de tous les champs cochés sur le groupe. Elle garde ses valeurs propres.

**Zone déjà dans le groupe** : le formulaire de la zone envoie ses `inheritedFields`. Ils sont limités aux champs propagés par le groupe. S'il n'envoie rien (`null`), la zone garde ses `inheritedFields` actuels.

### Logique côté back

- `CreateOrUpdateRegulatoryAreaGroup` calcule, zone par zone, les nouveaux `inheritedFields`. Il ne modifie les valeurs propres que pour un champ décoché sur le groupe. Le repository enregistre ensuite le groupe et les zones modifiées dans **une seule transaction**.
- `CreateOrUpdateRegulatoryArea` enregistre les valeurs propres reçues et calcule les `inheritedFields`.
- Chaque champ sait dire si des valeurs en contiennent une, et comment ajouter la valeur du groupe à la valeur propre : `PropagatedFieldEnum` (`hasData`, `combine`).
- Une zone lue avec son groupe porte les valeurs du groupe (`RegulatoryAreaEntity.groupValues`). Elle expose ses valeurs propres (`ownValues`) et ses valeurs affichées (`displayedValues`).
- Le filtre par thématiques et tags de la liste est appliqué en Kotlin, après la requête, pour tenir compte des thématiques et tags hérités.

Le back relit l'état réel des zones au moment de l'enregistrement du groupe, au lieu de faire confiance à ce que le front a affiché.

### API

| Endpoint | Rôle |
|---|---|
| `GET /bff/v1/regulatory-areas/groups/{id}` | Renvoie le groupe (avec `propagatedFields`) et ses zones (avec `inheritedFields` et `ownValues`) |
| `PUT /bff/v1/regulatory-areas/groups` | Enregistre le groupe et met à jour les `inheritedFields` de ses zones |
| `PUT /bff/v1/regulatory-areas` | Enregistre les valeurs propres d'une zone, avec un `inheritedFields` optionnel |

Dans les zones renvoyées par l'API, `resume`, `authorizationPeriods`, `prohibitionPeriods`, `themes` et `tags` sont les **valeurs affichées**. Les consommateurs (carte, fiche, liste, tableaux de bord) n'ont donc rien à calculer. Les valeurs propres sont dans `ownValues`, utilisé seulement par les formulaires :

```json
{
  "id": 17,
  "inheritedFields": ["RESUME"],
  "resume": "Résumé du groupe\n\nRésumé de la zone",
  "ownValues": { "resume": "Résumé de la zone", "themes": [], "tags": [] }
}
```

En écriture (`PUT /regulatory-areas`), ces mêmes champs sont les **valeurs propres**.

Options de propagation envoyées avec le groupe :

```json
{
  "propagation": {
    "THEMES": { "enabled": true, "applyToExistingAreas": true },
    "RESUME": { "enabled": true }
  }
}
```

- `enabled` : la case « associer par défaut » est cochée sur le groupe.
- `applyToExistingAreas` : la réponse à la question « ajouter la valeur du groupe aux réglementations actuelles ? ». Elle est absente quand la question n'a pas été posée (champ non recoché, ou groupe sans zone). Sans réponse :
  - pour un champ nouvellement propagé, seules les zones sans valeur propre en héritent ;
  - pour un champ déjà propagé, rien ne change.

### Création d'un groupe

Un groupe en création n'a pas encore de zones : aucune question n'est posée et aucune zone n'est mise à jour. On enregistre seulement la configuration, qui sert ensuite aux zones ajoutées au groupe.

```mermaid
sequenceDiagram
    actor U as Utilisateur
    participant F as Front
    participant B as Back
    participant DB as Base

    U->>F: Saisit type, lieu, textes
    U->>F: Coche « Thématiques », « Résumé » et saisit les valeurs
    Note over F: Groupe sans zone, donc pas de question Oui/Non

    F->>B: PUT /groups { themes, resume, regulatoryAreaIds: [],<br/>propagation: { THEMES: {enabled: true}, RESUME: {enabled: true} } }
    B->>DB: INSERT groupe (resume, thèmes, propagated_fields = {THEMES, RESUME})
    B-->>F: { group: {..., propagatedFields}, regulatoryAreas: [] }

    Note over U,DB: Plus tard : ajout d'une zone au groupe
    U->>F: « Ajouter une réglementation »
    Note over F: Résumé et thématiques du groupe en lecture seule
    U->>F: « Ajouter un résumé », saisit le résumé de la zone
    F->>B: PUT /regulatory-areas { layerName, location, resume: "Résumé de la zone", ... }
    Note over B: CreateOrUpdateRegulatoryArea<br/>la zone rejoint le groupe : inheritedFields = {THEMES, RESUME}<br/>seules les valeurs propres sont enregistrées
    B->>DB: Enregistre la zone et son appartenance au groupe
    B-->>F: Zone avec resume = "Résumé du groupe\n\nRésumé de la zone"<br/>et ownValues.resume = "Résumé de la zone"
```

### Modification d'un groupe

```mermaid
sequenceDiagram
    actor U as Utilisateur
    participant F as Front
    participant B as Back
    participant DB as Base

    F->>B: GET /groups/{id}
    B-->>F: { group: {..., propagatedFields: [THEMES]},<br/>regulatoryAreas: [{..., inheritedFields, ownValues}] }

    U->>F: Modifie les thématiques du groupe (champ déjà coché)
    Note over F: Des zones n'héritent pas de THEMES :<br/>encart bleu « Les modifications impacteront uniquement<br/>les réglementations qui utilisent la valeur du groupe »

    U->>F: Coche « Résumé » (nouveau champ)
    Note over F: Encart Oui/Non pour RESUME
    U->>F: Répond Oui
    Note over F: « Enregistrer » bloqué tant qu'un encart<br/>Oui/Non n'a pas de réponse

    F->>B: PUT /groups { themes, resume, regulatoryAreaIds,<br/>propagation: { THEMES: {enabled: true},<br/>RESUME: {enabled: true, applyToExistingAreas: true} } }
    Note over B: CreateOrUpdateRegulatoryAreaGroup<br/>THEMES déjà coché, sans réponse : aucune zone modifiée<br/>RESUME nouveau, réponse Oui : RESUME ajouté aux inheritedFields de toutes les zones
    rect rgb(235, 242, 250)
    Note over B,DB: Une seule transaction
    B->>DB: UPDATE groupe (valeurs, propagated_fields)
    B->>DB: Remplace les thèmes et tags du groupe
    B->>DB: Met à jour les zones concernées (inherited_fields)
    B->>DB: Met à jour layerName et location, puis l'appartenance au groupe
    end
    B-->>F: Groupe relu en base, avec ses zones
```

## Conséquences

- **Plus de copie à maintenir** : une modification du groupe est visible immédiatement dans toutes les zones qui en héritent, y compris si la base est modifiée directement.
- **Toute lecture qui affiche ces champs doit tenir compte du groupe.** Une nouvelle requête SQL doit lire les vues `*_with_group_values` plutôt que les colonnes et les tables de thématiques et tags de `regulatory_areas`. Une lecture par le back doit charger la zone avec son groupe et utiliser `displayedValues`.
- **Une zone peut avoir explicitement une valeur vide** : il suffit qu'elle n'hérite pas du champ.
- **Ajouter un nouveau champ propageable demande :**
  - une entrée dans `PropagatedFieldEnum` et dans `PropagatedValuesEntity` (back) ;
  - son ajout dans les vues `*_with_group_values` ;
  - son ajout dans `RegulatoryAreaGroupFields`, `PROPAGATED_FIELD_TO_FORM_KEY` et `propagatedValues.ts` (front) ;
  - son affichage dans `ConflictingRegulatoryAreas` et dans le formulaire de zone (`InheritableFields`).
- La migration `V0.240` retire des zones les valeurs qui avaient été copiées depuis le groupe par la première version de cet ADR, pour qu'elles ne soient pas affichées deux fois.
