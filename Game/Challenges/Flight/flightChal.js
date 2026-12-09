// Learning to fly ship challenge.

// Copyright (C) Jon Tricker 2026.
// Released under the terms of the GNU Public licence (GPL)
//      https://www.gnu.org/licenses/gpl-3.0.en.html
import Game from "../../game.js";
import Challenge from "../challenge.js";

class FlightChal extends Challenge {
    name = "Learning to fly";

    // Starting conditions
    location = {
            x: 500,
            y: -1400,
            z: 300,
            system: "Sol"
        }
    docked = false; 
    npShipFrequency = 0;


    // Check if challenge completed.
    // Normally part of animate loop.
    isDone() {
        let ship = Game.getGame().getShip();
        let loc=ship.location;

        if ((250 > Math.abs(loc.x)) && (250 > Math.abs(loc.y)) && (250 > Math.abs(loc.z)) && (10 > ship.getSpeed())) {
            return(true);
        }

        return (false);
    }
}

export default FlightChal;