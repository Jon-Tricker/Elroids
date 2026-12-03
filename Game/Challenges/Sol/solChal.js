// Sol challenge.

// Copyright (C) Jon Tricker 2026.
// Released under the terms of the GNU Public licence (GPL)
//      https://www.gnu.org/licenses/gpl-3.0.en.html
import Game from "../../game.js";
import Challenge from "../challenge.js";

class SolChal extends Challenge {
    name = "Sol Challenge";

    // Starting conditions
    location = {
            x: 100,
            y: 100,
            z: 100,
            system: "Sol"
        }
    docked = true; 
    reputation = 0.4;
    damage = 60;
    credits = 20000;


    // Check if challenge completed.
    // Normally part of animate loop.
    isComplete() {
        if (70 < Game.getGame().getShip().compSets.getStatus()) {
            return(true);
        }

        /*
        let dockedWith =  Game.getGame().getShip().getDockedWith();
        if (undefined != dockedWith) {
            return(true);
        }
         */

        return (false);
    }
}

export default SolChal;