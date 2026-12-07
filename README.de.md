# Thunderbird: Lesebereich automatisch ausblenden

[English](README.md)

Die Erweiterung klappt den integrierten Lesebereich zu, wenn keine Nachricht ausgewählt ist. Ein Einfachklick öffnet ihn im selben Mail-Tab. Bei Mehrfachauswahl verwendet Thunderbird seine normale Zusammenfassung. Beim Ordner- und Tabwechsel folgt der Lesebereich der tatsächlichen Auswahl, einschließlich einer von Thunderbird wiederhergestellten Auswahl.

## Installation

1. In Thunderbird 161.0 **☰ → Add-ons und Themes → Erweiterungen** öffnen.
2. Im Zahnrad-Menü **Add-on aus Datei installieren…** wählen.
3. `thunderbird-message-pane-auto-hide.xpi` aus dem GitHub-Release `v1.0.0` herunterladen, die Datei auswählen und die Installation bestätigen. Falls „Toggle Message Pane“ noch aktiv ist, kann es deaktiviert werden, damit nur diese Erweiterung den Lesebereich steuert.

## Quellcode

`src/manifest.json` und `src/background.js` bilden die vollständige Manifest-V3-WebExtension. `messagesRead` erlaubt das Abfragen und Beobachten der Nachrichtenauswahl. `accountsRead` erlaubt das Beobachten von Ordnerwechseln, auch wenn dabei kein Auswahlereignis eintrifft. Die Erweiterung wertet nur aus, ob die Ergebnisliste leer ist. Sie liest keine Nachrichtentexte und speichert oder überträgt keine Daten.

Das XPI lässt sich aus dem Projektordner mit Python neu packen:

```sh
python3 -m zipfile -c thunderbird-message-pane-auto-hide.xpi src/manifest.json src/background.js LICENSE
```

[Thunderbird-Dokumentation zu mailTabs](https://webextension-api.thunderbird.net/en/mv3/mailTabs.html)

## In Thunderbird 161.0 getestet

Die gepackte XPI war in Thunderbird 161.0 für Linux x86-64 aktiv. Der automatisierte Test lief im Headless-Modus mit einem separaten Profil, zwei lokalen Nachrichten und einem leeren Ordner.

| Fall | Beobachtung |
| --- | --- |
| Start in einem Nachrichtenordner ohne Auswahl bei zuvor offen gespeichertem Lesebereich | Der Lesebereich klappt zu. |
| Erster simulierter Einfachklick bei geschlossenem Lesebereich | Das Auswahlereignis erreicht die Erweiterung. `mailTabs.update` öffnet den Bereich und der Text der ausgewählten Nachricht erscheint im selben Tab. |
| Strg-Klick auf die einzige ausgewählte Nachricht | Die Auswahl wird aufgehoben und der Bereich klappt zu. |
| Wechsel in einen leeren Ordner und zurück | Der Bereich klappt zu und öffnet sich wieder, sobald Thunderbird die frühere Auswahl wiederherstellt. |
| Zweiter Mail-Tab und Rückkehr zum ersten | Der zweite Tab startet ohne Auswahl eingeklappt. Der erste zeigt beim Rückwechsel weiterhin seine ausgewählte Nachricht. |
| Schnelle Auswahlwechsel mit abschließend leerer Auswahl | Der Lesebereich endet eingeklappt. |

Die Installation über das Zahnrad-Menü und die Darstellung auf einem sichtbaren Desktop wurden nicht manuell geprüft. Im Test wurde dieselbe XPI direkt im Erweiterungsverzeichnis des Testprofils geladen.

## Lizenz

Dieses Projekt steht unter der [MIT-Lizenz](LICENSE).
