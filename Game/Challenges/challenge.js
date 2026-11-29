// Defines the conditions of a 'challenge' game.

// Copyright (C) Jon Tricker 2026.
// Released under the terms of the GNU Public licence (GPL)
//      https://www.gnu.org/licenses/gpl-3.0.en.html

class Challenge {

    name;           // Challenge name.

    // Default starting conditions
    system = "Sol";        // Staring start system
    damage = 0;            // Starting ship damage (%)
    docked = false;        // Start docked?
    reputation = 0.4;      // Starting rep.
    credits = 0;           // Starting credits.

    getName() {
        return (this.name)
    }

    getSystem() {
        return (this.system)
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
        game.startSystem = this.getSystem();
        game.preDamage = this.getDamage();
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