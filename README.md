# Long Rest · Lange Rast

A Foundry VTT 14 module with 20 campsites, animated weather, firelight and a GM-controlled eight-hour rest. Works across game systems. The interface follows the Foundry client language, with German and English available.

![Camp setup](preview.jpg)

## Install

In Foundry Setup, open **Add-on Modules → Install Module**, paste the manifest URL and click **Install**.

```
https://github.com/ragnaykja/foundry-long-rest/releases/latest/download/module.json
```

Enable **Long Rest** in your world. For manual installation, extract the release asset `lange-rast.zip` into `Data/modules/lange-rast/`. The manifest must be at `Data/modules/lange-rast/module.json`. Keep the module installed while using its scene images.

## Run a camp

1. As GM, open the tent in Token Controls or choose **Long Rest** in the Scenes directory.
2. Select a camp. Adjust the cell size against the one-cell sample token. Each cell represents 5 ft. The token is only a scale reference. The module uses a player character's token image when available.
3. Choose weather, lighting and visibility. Global vision starts on, fog of war and the square grid start off. Fog switches to token vision with individual exploration. Players then need their own sight-enabled tokens. Scenes have no prebuilt walls.
4. Create the scene in the **Long Rest** folder. Select immediate activation to bring everyone along, or prepare tokens before activating the scene yourself. Reopen an existing camp to edit it.
5. The GM widget controls the atmosphere. Drag the title to reposition the widget or click to collapse it. It fades to 20% opacity when the pointer leaves. Each map has a matching background color. Weather changes crossfade over 1.6 seconds. The time and brightness sliders change the visual overlay only. **Match world time** copies the current clock into the scene.

**Start rest** changes Foundry world time for everyone. Only the active GM can start it on the active scene. Enter a duration in whole seconds (default 30). Moving effects speed up to three times their usual speed during a rest. Lightning keeps its normal cadence. The clock advances towards the starting world time plus 28,800 seconds. Time-based effects can expire. Stop preserves elapsed time. Changing the active scene stops the rest. The timer uses real time even during a game pause and can catch up when the GM reconnects. Avoid running another clock automation simultaneously. Character sheets, HP and spell slots are untouched.

Open `Vorschau.html` in a browser to try the controls offline. The offline clock is simulated.

## Deutsch

Unter **Zusatzmodule → Modul installieren** die Manifest-URL von oben einfügen. Dann das Modul in der Welt aktivieren.

Über das Zelt in den Token-Werkzeugen oder **Lange Rast** im Szenenverzeichnis wählst du ein Lager aus. Der Beispiel-Token zeigt den Maßstab und wird nicht auf der Szene abgelegt. Ein Feld entspricht 5 Fuß. Die Szenen landen im Ordner **Lange Rast**. Du kannst sie direkt aktivieren oder zuerst Tokens platzieren.

Globale Sicht ist voreingestellt. Raster und Kriegsnebel sind aus. Kriegsnebel schaltet auf individuelle Erkundung mit Tokensicht um. Dann braucht jeder Spieler einen eigenen Token mit Sicht. Die Karten enthalten keine Wände.

Ziehe das GM-Widget an der Titelleiste oder klicke darauf, um es einzuklappen. Außerhalb des Mauszeigers bleibt es mit 20 % Deckkraft sichtbar. Jede Karte erhält eine passende Hintergrundfarbe. Wetterwechsel blenden über 1,6 Sekunden ineinander. Die Regler verändern nur die Darstellung. **Weltzeit übernehmen** kopiert die aktuelle Uhrzeit in die Szene.

**Rast starten** bewegt die Weltzeit für alle um acht Stunden vor. Die aktive Spielleitung kann auf der aktiven Szene die Dauer in ganzen Sekunden einstellen. Voreingestellt sind 30 Sekunden. Während der Rast laufen die Bewegungen dreimal so schnell. Blitze behalten ihren normalen Rhythmus. Zeitgebundene Effekte können ablaufen. Beim Anhalten oder Szenenwechsel bleibt die verstrichene Zeit erhalten. Die Zeit läuft auch bei Spielpause weiter und kann beim Wiederverbinden nachgeholt werden. Andere Zeitautomationen währenddessen pausieren. Trefferpunkte und Zauberplätze bleiben unverändert.

Mit `Vorschau.html` kannst du die Bedienung offline ausprobieren. Die Weltzeit wird dabei simuliert.
