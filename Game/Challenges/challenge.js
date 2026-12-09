// Defines the conditions of a 'challenge' game.

// Copyright (C) Jon Tricker 2026.
// Released under the terms of the GNU Public licence (GPL)
//      https://www.gnu.org/licenses/gpl-3.0.en.html

class Challenge {
    // Default starting condition.

    // Location. JSON format.
    location = {
            x: 500,
            y: 500,
            z: 500,
            system: "Sol"
        }
    damage = 0;            // Starting ship damage (%)
    docked = false;        // Start docked?
    reputation = 0.4;      // Starting rep.
    credits = 0;           // Starting credits.
    npShipFrequency = 60000     // Non player ship frequency (ms)

    constuctor(json) {

    }

    toJSON() {
        return(
            {
                name: this.constructor.name
            }
        );
    }

    getName() {
        return (this.name);
    }

    // Configure game to match challenge.
    setupGame(game) {
        game.startDocked = this.docked;
        game.preDamage = this.damage;
        game.startLocation = this.location;
        game.npShipFrequency = this.npShipFrequency;
        game.player.reputation = this.reputation;
        game.player.credits = this.credits;
    }

    // Check if challenge completed.
    // Normally part of animate loop.
    isDone() {
        return (false);
    }

    getDoneMsg() {
        return("Great! Challenge '" + this.getName() + "' complete.");
    }
}

export default Challenge;