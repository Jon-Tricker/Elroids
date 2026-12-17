// Non player smuggler. Picks up valuables and takes them to the station.

// Copyright (C) Jon Tricker 2023, 2025, 2026.
// Released under the terms of the GNU Public licence (GPL)
//      https://www.gnu.org/licenses/gpl-3.0.en.html

import NPShip from './nonPlayerShip.js';
import MediumHull from '../Components/Hulls/mediumHull.js';
import MediumEngine from '../Components/Engines/mediumEngine.js';
import DumbMissileWeapon from '../Components/Weapons/dumbMissileWeapon.js';
import MediumBay from '../Components/Bays/mediumBay.js';
import { BasicAI, OpFailed } from './basicAI.js';

class SmugglerAI extends BasicAI {

    // See extensive comment in parent class.
    program(date) {
        let done = false;

        switch (this.pc) {
            case 0:
                // Hunt cargo until have some.
                if (this.myShip.getCargoBay().getContentMass() < (this.myShip.getCargoBay().getCapacity() / 2)) {
                    done = this.navToCargo(date);
                } else {
                    // Go and unload it.
                    done = true;
                }
                break;

            case 1:
                done = this.navToApproachPoint(date);
                break;

            case 2:    
                try {
                    done = this.dock(date);
                }
                catch (e) { 
                    if (e instanceof OpFailed) {
                        this.pc = 6;
                    } else {
                        throw e;
                    }
                }
                break;

            case 3:
                // Unload cargo.
                this.myShip.getCargoBay().empty();
                done = true;
                break;

            case 4:
                // Wait a while
                done = this.wait(date, 2000 + Math.random() * 1000);
                break;

            case 5:
                // Undock.
                done = this.undock(date);
                break;

            case 6:
                // Decide what to do next.
                if (Math.random() < 0.5) {
                    // Warp out
                    done = true;
                } else {
                    // If there is some cargo loop back and pick it up.
                    if (undefined != this.myShip.location.system.getValuable(undefined, this.myShip.location)) {
                        // Loop.
                        this.pc = 0;
                    } else {
                        done = true;
                    }
                }
                break;

            case 7:
                done = this.navToWormhole(date);
                break;

            // Loop forever.
            default:
                this.pc = 0;
                break;
        }

        return (done);
    }
}

const HP = 3;
const INITIAL_CARGO_VALUE = 1000;

class Smuggler extends NPShip {
    constructor(location, speed) {
        super(5, 10, 20, location, speed, HP);

        this.ai = new SmugglerAI(this);

        this.compSets.baySet.loadRandomCargo(Math.random() * INITIAL_CARGO_VALUE);
    }   
    
    buildShip() { 
        this.hull = new MediumHull(this.compSets.hullSet); 
        this.hull.setSlots(this.compSets);
        
        // Do custom stuff for this hull
        new MediumEngine(this.compSets.engineSet);
        new DumbMissileWeapon(this.compSets.weaponSet);
        new MediumBay(this.compSets.baySet);

        this.recalc();

    }
}

export default Smuggler;