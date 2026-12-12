(() => {
  const c=window.LangeRast;
  const lines={
    name:['Lange Rast','Long Rest'], close:['Schließen','Close'], preview:['Vorschau','Preview'],
    grid:['Raster','Grid'],fogWar:['Kriegsnebel','Fog of war'],global:['Globale Sicht','Global vision'],
    token:['Beispiel-Token','Sample token'],cell:['Feld','cell'],scale:['Maßstab','Scale'],
    prev:['Vorheriges Lager','Previous camp'],next:['Nächstes Lager','Next camp'],
    prompt:['Am Lagerfeuer','By the fire'],hour:['Uhrzeit','Time'],brightness:['Helligkeit','Brightness'],
    dawn:['Früh','Dawn'],day:['Tag','Day'],evening:['Abend','Dusk'],night:['Nacht','Night'],
    weather:['Wetter','Weather'],power:['Stärke','Intensity'],fx:['Atmosphäre','Atmosphere'],
    clear:['Klar','Clear'],rain:['Regen','Rain'],storm:['Gewitter mit Blitzen','Storm with lightning'],snow:['Schnee','Snow'],fog:['Nebel','Fog'],
    none:['Keine','None'],lights:['Glühwürmchen','Fireflies'],leaf:['Herbstlaub','Autumn leaves'],petal:['Blütenblätter','Petals'],ash:['Flugasche','Ash'],
    fire:['Feuerschein & Funken','Firelight & sparks'],reset:['Zurücksetzen','Reset'],
    create:['Szene anlegen & ansehen','Create & view scene'],activate:['Direkt für alle aktivieren','Activate for all players now'],
    save:['Für alle übernehmen','Apply for everyone'],local:['Lokale Vorschau · ohne Weltzeitänderung','Local preview · world time stays unchanged'],
    need:['Spieler brauchen eigene Tokens mit Sicht.','Players need their own tokens with vision.'],
    moved:['Szene gewechselt. Bitte erneut öffnen.','Scene changed. Please reopen.'],
    failed:['Szene konnte nicht angelegt werden.','Unable to create scene.'],
    world:['Weltzeit','World time'],start:['Rast starten · +8 Std.','Start rest · +8 hours'],stop:['Anhalten','Stop'],
    seconds:['Sek.','sec'],drag:['Ziehen zum Verschieben','Drag to move'],ready:['Aktiviere die Szene, um die Rast zu starten.','Activate the scene to start the rest.'],
    gm:['Die aktive Spielleitung steuert die Weltzeit.','The active GM controls world time.'],
    busy:['Eine Rast läuft bereits.','A rest is in progress.'],finished:['Rast beendet','Rest complete'],
    interrupted:['Rast angehalten. Weltzeit prüfen.','Rest stopped. Check world time.'],
    warning:['Die Weltzeit läuft für alle um 8 Stunden vor. Laufende Effekte können enden.','World time will advance 8 hours for everyone. Timed effects may expire.'],
    running:['Die Uhr folgt der laufenden Rast.','The clock follows the current rest.'],
    sync:['Weltzeit übernehmen','Match world time'],more:['Lager bearbeiten','Edit camp'],
    collapsed:['Raststeuerung','Rest controls'],demo:['Widget testen','Try widget'],
    folder:['Lange Rast','Long Rest'],steps:['Stunden','hours']
  };
  const names={
    Wald:['Forest clearing','Fireflies blink in a familiar rhythm on the bridge. Who taught you that signal?'],
    Pass:['Frost pass','Footprints end in the snow. Who from your past would you like to see by the fire?'],
    Oase:['Desert oasis','For a moment the pool reflects your home. What has changed there?'],
    Ruine:['Sun abbey','Two names are scratched on a mosaic tile. Whose name would you write beside yours?'],
    Bucht:['Shell cove','An empty boat drifts ashore. Where would you sail tomorrow and who would you take?'],
    Moor:['Wisp marsh','A voice in the fog calls your old nickname. Who gets to hear the story behind it?'],
    Pilzgrotte:['Mushroom cave','The mushrooms glow brighter when you sing. Which long-forgotten song comes to mind?'],
    Heide:['Stone circle','Every promise echoes once here. What would you only dare whisper?'],
    Schlucht:['Red rock arch','Dust spills from an old pouch. What keepsake lies at the bottom?'],
    Bambus:['Bamboo grove','Wishes hang from the gate. What do you write on the last blank strip?'],
    Eisgrotte:['Ice cavern','A lone glove lies frozen in the ice. What did you lose on the road and never forget?'],
    Weinberg:['Vineyard','You find a sealed bottle among the vines. Which shared victory deserves a toast?'],
    Lavafeld:['Lava field','Which letter would you burn here, and why are you still carrying it?'],
    Wasserfall:['Summer falls','Only one person can hear you over the waterfall. Who do you call over and what do you confide?'],
    Sternwarte:['Observatory','A star falls. What wish would you make for someone else in the party?'],
    Kirschhain:['Cherry grove','A blossom lands in your cup. What childhood festival does its scent bring back?'],
    Handelsweg:['Trade road','A wagon leaves for your home tomorrow. Who gets your message, and what is its first line?'],
    Mangrove:['Mangrove pier','Three knocks sound under the planks. Who gets up first and who keeps watch?'],
    Friedhof:['Graveyard','Only a profession is legible on a headstone. What do you hope to be remembered for?'],
    Bibliothek:['Library','A portrait falls from a book. Who looks just like you, and what has the party yet to learn about you both?']
  };
  c.de=()=>/^de\b/i.test(window.game?.i18n?.lang||navigator.language);
  c.t=k=>lines[k][c.de()?0:1];
  c.title=id=>c.de()?c.maps[id].title:names[id][0];
  c.question=id=>c.de()?c.fragen[id]:names[id][1];
  c.format=h=>[Math.floor(h)%24,Math.floor(h*60+1e-6)%60].map(n=>String(n).padStart(2,'0')).join(':');
  c.worldHour=()=>{
    const time=window.game?.time,a=time?.components;
    if(a)return (a.hour%24)+a.minute/60+(a.second||0)/3600;
    return time?((time.worldTime/3600)%24+24)%24:12;
  };
})();
