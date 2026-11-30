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
    docked = false; 
    reputation = 0.4;


    // Check if challenge completed.
    // Normally part of animate loop.
    isComplete() {
        let dockedWith =  Game.getGame().getShip().getDockedWith();
        if ((undefined != dockedWith) && ("Endor" != dockedWith.location.system.spec.name)) {
            return(true);
        }
        return (false);
    }
}

export default SolChal;