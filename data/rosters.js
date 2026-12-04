/* Current Legion rosters. */
(function () {
  'use strict';

  var ROSTERS = {
    legion1: {
      tactician: 'Peck',
      squads: {
        A: { commander: 'XXMAXIMUSSXX', fighters: ['أبو إلياس', 'Roronoa Zoro', 'EnoKez971', 'Konan'] },
        B: { commander: 'Natalia', fighters: ['Susbko', 'RoxiEeh', 'Zeyna', 'kopek1998'] },
        C: { commander: 'Chalot ชาลอต', fighters: ['Avl', 'Refy', 'Шымкент 17', 'PAPI SALTY'] },
        D: { commander: 'Moon', fighters: ['SlowEngine', 'Joi', 'Xanna', 'Traitor Lloyd'] },
        E: { commander: 'Martell', fighters: ['Monkey D Luffy', 'Маня', 'Benjamin', 'Sasha 972'] },
        F: { commander: 'Santa Cow', fighters: ['MiaHenry', 'Sparta', 'caiafaverde'] }
      },
      reserves: ['BoZo', '义7MO MAHER义', 'Florante', 'Alexis_Tan', 'Miss Alexa', 'Николай', '⚙ BTATS ⚙', 'Invictus', 'MommaBear', 'Naz05']
    },
    legion2: {
      tactician: 'Megumi Fushiguro',
      squads: {
        A: { commander: 'Inosuke 伊之助', fighters: ['Carl', 'FUNTIK', 'BUTTERFLY', 'Alpha Wolf'] },
        B: { commander: 'Kasliキャスリィ', fighters: ['MarvelL', 'Pollofrito', 'JustHereForXP', 'Sunflower'] },
        C: { commander: 'Peace', fighters: ['Morgana', 'kezza3', 'Banditka', 'Ahmed22'] },
        D: { commander: 'Chieftain', fighters: ['black widow', 'Live72rus', 'Maria13', 'Hotwheels'] },
        E: { commander: 'Drew', fighters: ['DoDzLegend WolF', 'Chaosqueen', 'Kucing Garong', 'Black Widow'] },
        F: { commander: 'Hantu Laut', fighters: ['XXMAXIXX', 'Tobery', 'Riddick'] }
      },
      reserves: ['Cgds', 'NoorofSteel', 'Анастасия_М', 'Esdeath', 'MiniLuna']
    }
  };

  var commandLabels = {
    en: 'Cmd', tr: 'Kmt', ru: 'Ком', ja: '指揮', de: 'Kmd', es: 'Cmt',
    ko: '지휘', fr: 'Cmd', ar: 'قائد', id: 'Cmd'
  };

  function fighterMarkup(squad, lang) {
    var label = commandLabels[lang] || commandLabels.en;
    return '<b>' + squad.commander + ' (' + label + ')</b>, ' + squad.fighters.join(', ');
  }

  function applySquadData() {
    if (typeof SQUADS === 'undefined') return;
    Object.keys(ROSTERS.legion1.squads).forEach(function (id) {
      var l1 = ROSTERS.legion1.squads[id];
      var l2 = ROSTERS.legion2.squads[id];
      Object.keys(commandLabels).forEach(function (lang) {
        SQUADS[id]['fighters_' + lang] = fighterMarkup(l1, lang);
        SQUADS[id]['fighters_l2_' + lang] = fighterMarkup(l2, lang);
      });
    });
  }

  function rosterListHtml(squad) {
    return '<li class="cmd">' + squad.commander + ' <span class="role-badge" data-i18n="ui_143">Cmd</span></li>' +
      squad.fighters.map(function (name) { return '<li>' + name + '</li>'; }).join('');
  }

  function applyPanel(panelName, roster) {
    var panel = document.querySelector('[data-panel="' + panelName + '"]');
    if (!panel) return;

    var tactician = panel.querySelector('.tact-name');
    if (tactician) {
      tactician.innerHTML = roster.tactician + ' <span class="role-badge" data-i18n="ui_142">Strategist</span>';
    }
    var assigned = panel.querySelector('.tactician-name');
    if (assigned) assigned.textContent = roster.tactician;

    Object.keys(roster.squads).forEach(function (id) {
      var list = panel.querySelector('.squad-' + id.toLowerCase() + ' ul');
      if (list) list.innerHTML = rosterListHtml(roster.squads[id]);
    });

    var reserves = panel.querySelector('.reserves-summary ul');
    if (reserves) {
      reserves.innerHTML = roster.reserves.map(function (name) { return '<li>' + name + '</li>'; }).join('');
    }
  }

  applySquadData();
  document.addEventListener('DOMContentLoaded', function () {
    applyPanel('squads', ROSTERS.legion1);
    applyPanel('legion2', ROSTERS.legion2);
  });
})();