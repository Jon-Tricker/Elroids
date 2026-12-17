// Second docking challenge.

// Copyright (C) Jon Tricker 2026.
// Released under the terms of the GNU Public licence (GPL)
//      https://www.gnu.org/licenses/gpl-3.0.en.html
import Game from "../../game.js";
import Challenge from "../challenge.js";

class Dock2Chal extends Challenge {
    name = "Docking 2";

    // Starting conditions  
    location = {
            x: 1500,
            y: -1000,
            z: 500,
            system: "Sol"
        }
    docked = false; 
    npShipFrequency = 0;
    
    isDone() {
        let ship = Game.getGame().getShip();

        return (ship.getDockedWith());
    }
}

export default Dock2Chal;