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

    constuctor(json) {

    }

    toJSON() {
        return(
            {
                name: this.getName()
            }
        );
    }

    getName() {
        return (this.constructor.name);
    }

    getLocation() {
        return (this.location)
    }

    getDamage() {
        return (this.damage);
    }

    getDocked() {
        return (this.docked);
    } 
    
    getReputation() {
        return (this.reputation);
    }

    getCredits() {
        return(this.credits);
    }

    // Configure game to match challenge.
    setupGame(game) {
        game.startDocked = this.getDocked();
        game.preDamage = this.getDamage();
        game.startLocation = this.getLocation();
        game.player.reputation = this.getReputation();
        game.player.credits = this.getCredits();
    }

    // Check if challenge completed.
    // Normally part of animate loop.
    isComplete() {
        return (false);
    }
}

export default Challenge;