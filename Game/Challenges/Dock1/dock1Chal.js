// First docking challenge.

// Copyright (C) Jon Tricker 2026.
// Released under the terms of the GNU Public licence (GPL)
//      https://www.gnu.org/licenses/gpl-3.0.en.html
import Game from "../../game.js";
import Challenge from "../challenge.js";

class Dock1Chal extends Challenge {
    name = "Docking 1";

    // Can't set location until after universe created. Do it on 1st animate.
    setUp = false;

    // Starting conditions
    docked = false; 
    npShipFrequency = 0;
    
    isDone() {
        let ship = Game.getGame().getShip();

        if (!this.setup) {
            ship.setLocation(ship.location.system.stations.values().next().value.getApproachPoint());
            this.setup = true;
        }

        return (ship.getDockedWith());
    }
}

export default Dock1Chal;