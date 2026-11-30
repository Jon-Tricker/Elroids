// Escape from Endor challenge.

// Copyright (C) Jon Tricker 2026.
// Released under the terms of the GNU Public licence (GPL)
//      https://www.gnu.org/licenses/gpl-3.0.en.html
import Game from "../../game.js";
import Challenge from "../challenge.js";

class EndorChal extends Challenge {
    name = "Escape from Endor";

    // Starting conditions.
    location = {
        x: 100,
        y: 100,
        z: 100,
        system: "Endor"
    }
    damage = 60;
    docked = true;
    reputation = 0.2;

    // Check if challenge completed.
    // Normally part of animate loop.
    isComplete() {
        /*
        let dockedWith =  Game.getGame().getShip().getDockedWith();
        if ((undefined != dockedWith) && ("Endor" != dockedWith.location.system.spec.name)) {
            return(true);
        }
        */
        if (90 < Game.getGame().getShip().compSets.getStatus()) {
            return (true)
        }
        return (false);
    }
}

export default EndorChal;