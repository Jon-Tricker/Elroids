// Compass screen just one for the ship
import * as THREE from 'three';
import Game from '../../../Game/game.js';
import DarkPanel from '../../Utils/darkPanel.js';

const SCALE = 0.05;

// Distance till blob at edge of circle.
const RANGE = 2000;   // m 

// Dot colours
const STA_FRONT_COL = "white";
const STA_REAR_COL = "red";
const WH_FRONT_COL = "cyan";
const WH_REAR_COL = "yellow";

class CompassDisplay extends DarkPanel {
    radius;

    constructor(ctx, defaultColour) {
        super(ctx, defaultColour, true);
    }

    animate() {
        super.animate();

        this.ctx.beginPath();

        // Circle
        this.ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.radius, 0, 2 * Math.PI);
        this.ctx.stroke();

        let thisship = this.getShip();

        if (undefined != thisship.dockedWith) {
            return;
        }

        // Check we have a working compass component.
        let compass = thisship.compSets.avionicsSet.getCompass();
        if ((undefined == compass) || (!compass.isWorking())) {
            return;
        }

        // List of dots
        let dots = new Array();

        let universe = Game.getGame().universe;

        // Populate dots. 
        if (typeof universe.system.getStations === "function") {
            // We may have stations.
            this.addDots(dots, universe.system.getStations(), STA_FRONT_COL, STA_REAR_COL);
        }
        this.addDots(dots, universe.system.getWormholeEnds(), WH_FRONT_COL, WH_REAR_COL);

        // Sort dots into size order. Largest first so large, close dots don't cover small, distant dots.
        dots.sort(function (a, b) { return b.size - a.size });

        // Plot dots.
        for (let dot of dots) {

            // Draw fill.
            this.ctx.beginPath();
            this.ctx.fillStyle = dot.colour;
            this.ctx.arc(dot.x + this.x + this.width / 2, dot.y + this.y + this.height / 2, dot.size, 0, 2 * Math.PI);
            this.ctx.fill();

            // Draw outline 
            this.ctx.strokeStyle = "black";
            this.ctx.arc(dot.x + this.x + this.width / 2, dot.y + this.y + this.height / 2, dot.size, 0, 2 * Math.PI);
            this.ctx.stroke();
        }
    }

    // Make dots for a class of Items. For now just does the closest Item.
    addDots(dots, items, frontColour, rearColour) {
        let thisship = this.getShip();

        // Find closest object in set.
        let closest;
        let closestRp;

        for (let item of items) {
            let relPos = thisship.location.getRelative(item.getLocation());

            // For now show them all.    
            closest = item;
            closestRp = relPos;

            /*    
                if ((undefined == closest) || (relPos.length() < closestRp.length())) {
                    closest = item;
                    closestRp = relPos;
                }
            }
            */

            if (undefined == closest) {
                return;
            }

            // Make it back relative to world and then Rotate to same angle as ship.
            closestRp.add(thisship.location, false);
            thisship.worldToLocal(closestRp);

            let closestRpLen = closestRp.length();

            // Check if behind
            let colour = frontColour;
            if (0 > closestRp.x) {
                colour = rearColour;
            }

            // Work out dot size
            let size = this.radius / 10;
            if (RANGE > closestRpLen) {
                size = (this.radius / 2) * (RANGE - closestRpLen) / RANGE;
                if (size < this.radius / 10) {
                    size = this.radius / 10;
                }
            }

            // Plot at edge
            let pos = new THREE.Vector2(-closestRp.y, -closestRp.z);
            let posLen = pos.length();
            pos.normalize();

            // Move towards centre
            if (posLen < Math.abs(closestRp.x)) {
                if (0 != Math.abs(closestRp.x)) {
                    pos.divideScalar(Math.abs(closestRp.x) / posLen);
                } else {
                    pos = new THREE.Vector2()
                }
            }

            pos.multiplyScalar(this.radius - size);

            // Make dot.
            let dot = new Dot(pos.x, pos.y, size, colour);
            dots.push(dot);

        }

        return;
    }

    getShip() {
        return (Game.getGame().universe.ship);
    }

    resize(parentWidth, parentHeight) {

        let width = parentWidth * SCALE;
        if (width > parentHeight / 4) {
            width = parentHeight / 4;
        }

        // It's square
        if (width > parentHeight) {
            width = parentHeight;
        }

        let game = Game.getGame();
        let x = game.displays.radar.x + game.displays.radar.width - width;
        let y = 0;

        super.resize(width, width, x, y);

        this.radius = (width - 2) / 2;
    }

}

// A single compass dot.
class Dot {
    x;
    y;
    size;
    colour;

    constructor(x, y, size, colour) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.colour = colour;
    }
}

export default CompassDisplay;