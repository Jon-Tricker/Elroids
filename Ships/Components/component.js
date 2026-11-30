// Base class for the components that make up a ship.
//
// Components can be damaged/repaired. So:
//  Extends Goods with a 'status' member.
//  Always has a Goods.number of '1'. Can't bulk individually damagable objects. 

// Copyright (C) Jon Tricker 2023, 2024, 2025, 2026.
// Released under the terms of the GNU Public licence (GPL)
//      https://www.gnu.org/licenses/gpl-3.0.en.html
import Game from "../../Game/game.js";
import ComponentDisplay from "../../Displays/Components/componentDisplay.js";
import BugError from "../../Game/bugError.js";
import Goods from "../../Trade/goods.js";
import { GoodsType } from "../../Trade/goodsTypes.js";
import GameError from "../../Game/gameError.js";

class ComponentType extends GoodsType {
    maxHp;

    constructor(name, techLevel, mass, cost, maxHp) {
        // For now Components are non magical and legal everywhere.
        super(name, name, techLevel, 0, undefined, mass, cost)
        this.maxHp = maxHp;
    }
}

class Component extends Goods {
    status;     // % of maxHp. May result in non integer number of HPs.

    // Set if componentDisplay to be shown.
    displayPanel = false;

    constructor(set) {
        super(set, 1);
        this.status = 100;
    }

    getMaxHp() {
        return (this.type.maxHp);
    }

    getStatus() {
        return(this.status);
    }

    toJSON() {
        let json = super.toJSON();
        json.status = this.status;
        json.displayPanel = this.displayPanel;
        return (json);
    }

    // Buy from list.
    buy(ship, isFree) {
        let res = super.buy(ship, 1, isFree)
        return (res);
    }

    sell() {
        super.sell(1);

        // Remove display (if present).
        this.displayPanel = false;
        Game.getGame().displays.compDisplays.recalc(true);

        // Allow to go out of scope and GC
    }

    // Check if component is mounted.
    // If it's mounted it will be in one of the ship's component sets. If not it will be in a bays componets set.
    isMounted() {
        for (let set of this.set.sets.ship.compSets) {
            if (this.set == set) {
                return (true);
            }
        }
        return (false);
    }

    unloadFromShip(number) {
        if (1 != number) {
            throw (new BugError("Trying to unload multiple components."));
        }

        if (this.isMounted()) {
            this.set.delete(this);
            this.getShip().recalc();
        } else {
            this.set.sets.baySet.unloadGoods(this, number);
        }
    }

    // Get value of the whole thing.
    getValueInSystem(system) {
        let value = super.getValueInSystem(system);

        // Modify depending how damaged it is.
        value *= this.status / 100;
        return (Math.ceil(value));
    }

    getHeadings() {
        let heads = super.getHeadings();
        heads.push("Max HP");
        heads.push("Status(%)");
        return (heads);
    }

    getValues() {
        let vals = super.getValues();
        vals.push(this.getMaxHp());
        vals.push(this.status);
        return (vals);
    }

    getCurrentHp() {
        return (this.getMaxHp() * this.status / 100);
    }

    // Get the target set in a specific ship for this compoent.
    // Over ridden in component classes.
    getTargetSet(ship) {
        throw (new BugError("Unknown component type."));
    }

    // Return the display panel for this component.
    getDisplay(ctx, defaultColour) {
        return (new ComponentDisplay(ctx, defaultColour, this));
    }

    mount(ship, alsoBuy) {
        // Check that we can we afford it.
        if (alsoBuy) {
            if (this.getValueInSystem(ship.getSystem()) > ship.getCredits()) {
                throw (new GameError("Not enough credits."));
            }
        }

        // Work out which set this comp goes into.
        let set = this.getTargetSet(ship);

        // Temporarily add to set. Will throw if no free slots.
        set.add(this);
        set.delete(this);

        // Now we have added complete financial transaction. 
        if (alsoBuy) {
            ship.getPlayer().addCredits(-this.getValueInSystem(ship.getSystem()));
        }

        // If it is in a bay remove it.
        let comp;
        if (!alsoBuy) {
            if (ship.getBays().components.has(this)) {
                ship.getBays().components.delete(this);
            }
            comp = this;

            set.add(comp);
            comp.setSet(set);
        } else {
            // Make copy of purchace menu item.
            comp = new this.constructor(this.getSet());
        }

        if (undefined != Game.getGame().displays) {
            ship.getTerminal().playSound("anvil", 0.5);
        }

        ship.recalc();

        return (comp);
    }

    unmount() {
        if (undefined == this.set) {
            throw (new GameError("Component not mounted"));
        }

        // Remove from current mount point/set.
        let ship = this.getShip();
        this.set.delete(this);
        this.setSet(undefined);
        ship.getTerminal().playSound("saw");

        // Remove display (if present).
        this.displayPanel = false;
        Game.getGame().displays.compDisplays.recalc(true);

        // Put in ships bay
        ship.getBays().components.add(this);

        ship.recalc();
    }

    // Determine if working.
    isWorking() {
        return ((Math.random() * 50) <= this.status);
    }

    // Inflict a percentage of damage.
    // Used to simulate starting with damaged components.
    preDamage(percent) { 
        this.status = (100 - percent) + (Math.floor(Math.random() * percent));
    }

    // Take damage 
    // Return the amount taken.
    takeDamage(hits) {
        let dam = Math.floor(hits / this.getMaxHp() * 100);

        if (this.status < dam) {
            // Cant take full damage
            hits = this.getCurrentHp();
            dam = this.status;
        }

        this.status -= dam;

        this.getShip().recalc();

        return (hits)
    }

    repair(percent, ship, silent) {
        percent = this.getMaxRepair(percent, ship);
        let cost = this.getRepairCost(percent, ship);

        if (0 < percent) {
            // Do the repair
            this.status += percent;

            // Pay for it.
            ship.getPlayer().addCredits(-cost);

            if (!silent) {
                ship.getTerminal().playSound("anvil", 0.5);
            }

            ship.recalc();
        }
    }

    // Get the repair cost.
    // This will be influenced by the ships docking status and system.
    getRepairCost(percent, ship) {
        percent = this.getMaxRepair(percent, ship);

        let cost = this.getCompleteRepairCost(ship);
        cost *= percent / 100;

        if (0 > cost) {
            cost = 0;
        }

        return (Math.floor(cost));
    }

    // Get current cost to repair 100%
    getCompleteRepairCost(ship) {
        let cost = 0;

        if (undefined == ship.dockedWith) {
            // Doubled if not docked.
            cost = this.type.cost * 2;
        } else {
            // if (this.isAvailableInSystem(ship.getSystem())) {
                // Cost in this system
                cost = this.getUnitCostInSystem(ship.getSystem());
            // }
        }
        return (cost);
    }

    // Get the amount to repair based on the ship's situation.
    getMaxRepair(percent, ship) {
        let maxRepair = 100;

        // No more than asked
        if (percent < maxRepair) {
            maxRepair = percent;
        }

        // No more than we can afford.
        let cost = this.getCompleteRepairCost(ship);
        cost *= percent / 100;
        if (ship.getCredits() < cost) {
            maxRepair = Math.floor(percent * (ship.getCredits() / cost));
        }

        // Only upto half when undocked.
        let maxRepairable = 100;
        if (undefined == ship.dockedWith) {
            maxRepairable = 50;
        } else {
            // Only upto half in low tech systems.
            if (ship.getSystem().spec.techLevel < this.getTechLevel()) {
                maxRepairable = 50;
            }
        }

        // No more than can be done.
        if (maxRepair > (maxRepairable - this.status)) {
            maxRepair = maxRepairable - this.status;
        }

        if (0 > maxRepair) {
            maxRepair = 0;
        }

        return (maxRepair)
    }
}

// Superclass of component that can be deactivated.
class ComponentAct extends Component {
    on;     // Is it switched on.

    constructor(set) {
        super(set);
        this.setOn(true);
    }

    toJSON() {
        let json = super.toJSON();
        json.on = this.on;
        return (json);
    }

    isOn() {
        return (this.on);
    }

    setOn(on) {
        // get ship ... if any.
        let ship;
        if (undefined != this.set) {
            ship = this.set.getShip();
        }   
  
        if ((undefined != ship) && on && (!this.set.isMultiOn())) {
            // If switch off others in set
            this.set.allOff();
        }

        this.on = on;

        if (undefined != ship) {
            ship.recalc();
        }
    }

    isWorking() {
        if (!this.isOn()) {
            return (false);
        }
        return (super.isWorking());
    }
}

export { ComponentType, Component, ComponentAct };