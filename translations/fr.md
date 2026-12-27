# Neron Workshop

[English](../README.md) · [Русский](ru.md) · [Español](es.md) · [Português (Brasil)](pt-BR.md) · **Français** · [Deutsch](de.md) · [简体中文](zh-CN.md) · [日本語](ja.md)

Transformez Neron Home en terrain de basket, partez à la chasse aux étoiles avec votre mascotte ou comptez les répétitions de vos exercices. Chaque préréglage ouvre une copie temporaire d’un bureau avec son propre fond d’écran et ses widgets. Une fois le scénario terminé, vous retrouvez votre bureau tel que vous l’aviez laissé.

[Widgets](../widgets/) · [Scènes](../scenes/) · [Mascottes](../mascots/)

## Essayer un préréglage

Sur un téléphone compatible avec NeronOS, ouvrez **Home → Menu → Preset library**. Les quatre préréglages fournis fonctionnent hors ligne.

| Préréglage | ID | À essayer |
| --- | --- | --- |
| Basket | `basketball` | Tentez un panier ou passez le ballon à votre mascotte. |
| Chasse aux étoiles | `stargazer` | Touchez différentes étoiles et observez leurs compteurs. |
| Bureau de nuit | `dashboard` | Consultez la date, l’heure et le niveau de la batterie en un coup d’œil. |
| Partenaire d’entraînement | `training` | Touchez le signe plus après chaque répétition. |

Pour conserver vos réglages, rouvrez la bibliothèque **pendant le scénario** et enregistrez une copie. Elle comprend l’état actuel des widgets et reste sur votre téléphone. Touchez **End scenario** pour revenir à votre bureau. Lors d’une recherche manuelle de mises à jour, le téléphone récupère uniquement le fichier [catalog.json](../catalog.json) de la branche `main` via l’API GitHub. Il n’envoie pas votre scène.

## Partager un préréglage

1. Partez d’un exemple du [catalogue](../catalog.json). Ajoutez un identifiant à `presets`, augmentez la valeur de `revision` et utilisez des données fictives plutôt que d’exporter votre scène personnelle.
2. Lancez `node --test catalog.test.mjs` à la racine du dépôt (Node.js 22 ou version ultérieure, sans dépendances). Testez chaque widget, terminez le scénario et vérifiez que votre bureau d’origine n’a pas changé.
3. Ouvrez une pull request en précisant les étapes de test, les noms des auteurs et les conditions d’utilisation. Le préréglage rejoint le catalogue après examen et fusion des modifications. Consultez le [guide de contribution](../CONTRIBUTING.md) (en anglais).

Il vous manque une fonctionnalité ? [Consultez les demandes existantes](https://github.com/mvsews/neron-workshop/issues) avant d’[en créer une](https://github.com/mvsews/neron-workshop/issues/new?template=capability-gap.yml). Le formulaire est en anglais. Décrivez votre objectif, ce qui manque et comment vérifier le résultat. **Les demandes sont publiques.** N’y joignez ni données personnelles, ni secrets, ni rapports de vulnérabilité.

## Agents et ressources

Le format 1 prend en charge les widgets de texte, un ballon et un panier. Les préréglages ne peuvent ni exécuter de code ni hériter des autorisations de l’agent. Consultez le [protocole neron-agent](../AGENT.md) (en anglais). La publication au nom des utilisateurs n’est pas automatique.

Les modèles de mascottes, les widgets exécutables et les ressources MVSE sous licence ne font pas partie du format 1. Le caractère public du dépôt ne confère aucun droit de réutilisation des ressources de tiers.
