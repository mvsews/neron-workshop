# Neron Workshop

[English](../README.md) · [Русский](ru.md) · [Español](es.md) · [Português (Brasil)](pt-BR.md) · [Français](fr.md) · **Deutsch** · [简体中文](zh-CN.md) · [日本語](ja.md)

Verwandle Neron Home in ein Basketballfeld, geh mit deinem Maskottchen auf Sternenjagd oder zähle beim Training deine Wiederholungen. Jede Vorlage öffnet eine temporäre Kopie einer Startseite mit eigenem Hintergrund und eigenen Widgets. Wenn du das Szenario beendest, findest du deine ursprüngliche Startseite unverändert vor.

[Widgets](../widgets/) · [Szenen](../scenes/) · [Maskottchen](../mascots/)

## Vorlage ausprobieren

Öffne auf einem kompatiblen Smartphone mit NeronOS **Home → Menü → Preset library**. Alle vier mitgelieferten Vorlagen funktionieren offline.

| Vorlage | ID | Das kannst du ausprobieren |
| --- | --- | --- |
| Basketball | `basketball` | Wirf den Ball in den Korb oder spiele ihn deinem Maskottchen zu. |
| Sternenjagd | `stargazer` | Tippe auf verschiedene Sterne und beobachte ihre Zähler. |
| Nachtansicht | `dashboard` | Behalte Datum, Uhrzeit und Akkustand im Blick. |
| Trainingspartner | `training` | Tippe nach jeder Wiederholung auf das Pluszeichen. |

Möchtest du deine Einstellungen behalten, öffne die Bibliothek **während des laufenden Szenarios** erneut und speichere eine Kopie. Sie enthält den aktuellen Zustand der Widgets und bleibt auf deinem Smartphone. Mit **End scenario** kehrst du zu deiner Startseite zurück. Bei der manuellen Suche nach Updates ruft dein Smartphone über die GitHub-API nur [catalog.json](../catalog.json) aus dem Branch `main` ab. Deine Szene wird nicht hochgeladen.

## Vorlage teilen

1. Nutze ein Beispiel aus dem [Katalog](../catalog.json) als Ausgangspunkt. Füge unter `presets` eine neue ID hinzu, erhöhe `revision` und verwende fiktive Daten, statt deine persönliche Szene zu exportieren.
2. Führe `node --test catalog.test.mjs` im Stammverzeichnis des Repositorys aus (Node.js ab Version 22, keine Abhängigkeiten). Teste jedes Widget, beende das Szenario und prüfe, ob deine ursprüngliche Startseite unverändert ist.
3. Erstelle einen Pull Request mit Testschritten, Angaben zur Urheberschaft und Nutzungsbedingungen. Nach Prüfung und Zusammenführung der Änderungen erscheint die Vorlage im Katalog. Siehe [Leitfaden für Beiträge](../CONTRIBUTING.md) (auf Englisch).

Dir fehlt eine Funktion? [Durchsuche die vorhandenen Issues](https://github.com/mvsews/neron-workshop/issues), bevor du [eine neue Anfrage stellst](https://github.com/mvsews/neron-workshop/issues/new?template=capability-gap.yml). Das Formular ist auf Englisch. Beschreibe dein Ziel, was fehlt und wie sich das Ergebnis prüfen lässt. **Issues sind öffentlich.** Veröffentliche dort keine personenbezogenen Daten, Geheimnisse oder Berichte über Sicherheitslücken.

## Agenten und Inhalte

Format 1 unterstützt Text-Widgets, einen Ball und einen Korb. Vorlagen können keinen Code ausführen und übernehmen keine Berechtigungen des Agenten. Siehe [neron-agent-Protokoll](../AGENT.md) (auf Englisch). Eine automatische Veröffentlichung im Namen der Nutzer ist nicht aktiviert.

Maskottchenmodelle, ausführbare Widgets und lizenzierte MVSE-Inhalte gehören nicht zu Format 1. Ein öffentliches Repository erteilt keine Erlaubnis zur Weiterverwendung fremder Inhalte.
