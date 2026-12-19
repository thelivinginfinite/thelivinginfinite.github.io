(function() {
    'use strict';

    // Two source pixels per display pixel on the map and in side view.
    var setBitmap = Sprite_Character.prototype.setCharacterBitmap;
    Sprite_Character.prototype.setCharacterBitmap = function() {
        setBitmap.call(this);
        var scale = /^\$Knight[1-4]$/.test(this._characterName) ? 0.5 : 1;
        this.scale.set(scale, scale);
    };

    var updateBitmap = Sprite_Actor.prototype.updateBitmap;
    Sprite_Actor.prototype.updateBitmap = function() {
        updateBitmap.call(this);
        var scale = /^Knight[1-4]$/.test(this._battlerName) ? 0.5 : 1;
        this._mainSprite.scale.set(scale, scale);
    };

    // Fit the idle frame into the save list's 48px slots.
    var drawCharacter = Window_Base.prototype.drawCharacter;
    Window_Base.prototype.drawCharacter = function(name, index, x, y) {
        if (/^\$Knight[1-4]$/.test(name)) {
            this.contents.blt(ImageManager.loadCharacter(name), 112, 0, 112, 160,
                              x - 21, y - 60, 42, 60);
        } else {
            drawCharacter.call(this, name, index, x, y);
        }
    };

    // Line up the party on the open grass only on the initial transfer.
    var setup = DataManager.setupNewGame;
    DataManager.setupNewGame = function() {
        setup.call(this);
        $gamePlayer._formKnights = true;
    };
    var transfer = Game_Player.prototype.performTransfer;
    Game_Player.prototype.performTransfer = function() {
        var opening = this._formKnights && this.isTransferring();
        transfer.call(this);
        if (opening) {
            delete this._formKnights;
            var followers = this.followers();
            for (var i = 0; i < 3; i++) {
                followers.follower(i).locate(this.x - i - 1, this.y);
            }
        }
    };

    // MV saves actor graphics separately from the database. Only replace
    // original defaults, keeping any player names or custom graphics.
    var extract = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(contents) {
        extract.call(this, contents);
        function migrate(id, name, sheet, index) {
            var actor = $gameActors._data[id];
            if (!actor) return;
            var current = $dataActors[id];
            if (actor.name() === name) actor.setName(current.name);
            if (actor.characterName() === sheet && actor.characterIndex() === index) {
                actor.setCharacterImage(current.characterName, current.characterIndex);
            }
            if (actor.faceName() === sheet && actor.faceIndex() === index) {
                actor.setFaceImage(current.faceName, current.faceIndex);
            }
            if (actor.battlerName() === sheet + '_' + (index + 1)) {
                actor.setBattlerImage(current.battlerName);
            }
        }
        migrate(1, 'Harold', 'Actor1', 0);
        migrate(4, 'Lucius', 'Actor2', 6);
        migrate(1, "Harold", "Actor1", 1);
        migrate(2, "Therese", "Actor1", 7);
        migrate(3, "Marsha", "Actor3", 7);
        migrate(4, "Lucius", "Actor2", 2);
        $gamePlayer.refresh();
    };
})();
