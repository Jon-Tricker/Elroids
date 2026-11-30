// Base list class for the components that make up a ship.
// 
// Copyright (C) Jon Tricker 2023, 2025, 2026.
//
// Released under the terms of the GNU Public licence (GPL)
//      https://www.gnu.org/licenses/gpl-3.0.en.html

import GoodsSet from '../../Trade/goodsSet.js';

class ComponentSet extends GoodsSet {

    // Cached values
    hp;
    value;
    status;

    // Can >1 be active
    multiOn = true;

    // If slots is undefined can have an unlimited number of components.
    constructor(plural, singular, sets, slots, multiOn) {
        super(plural, singular, sets, slots);
        if (undefined != multiOn) {
            this.multiOn = multiOn;
        }
    }

    isMultiOn() {
        return (this.multiOn);
    }

    // Switch everything off.
    allOff() {
        for (let comp of this) {
            comp.setOn(false);
        }
    }

    recalc() {
        super.recalc();

        this.hp = 0;
        this.status = 0;
        this.value = 0;
        for (let comp of this) {
            this.hp += comp.getCurrentHp();
            this.status += comp.getStatus();

            // Don't know which system to cost in so get base.
            this.value += comp.getCost();
        }

        if (0 == this.size) {
            this.status = 100;
        } else {
            this.status = Math.ceil(this.status / this.size);
        }
    }

    getValue() {
        return (this.value);
    }

    getStatus() {
        return (this.status);
    }

    // Inflict a percentage of damage.
    // Used to simulate starting with damaged components.
    preDamage(percent) {
        for (let comp of this) {
            comp.preDamage(percent);
        }
        this.recalc();
    }

    takeDamage(hits) {
        // Damage a random comp.
        let comp = this.getRandomElement();
        if ((undefined != comp) && (comp.status > 0)) {
            let taken = comp.takeDamage(hits)
            this.recalc();
            return (taken);
        } else {
            return (0);
        }
    }

    getRepairCost(percent, ship) {
        let cost = 0;

        for (let comp of this) {
            cost += comp.getRepairCost(percent, ship);
        }

        return (Math.floor(cost));
    }

    // Repair a given amount.
    repair(percent, ship) {
        let allDone = true;
        let someDone = false;

        // Do repair
        for (let comp of this) {
            comp.repair(percent, ship, true);

            if (0 >= ship.getCredits()) {
                allDone = false;
                break;
            }

            someDone = true;
        }

        if (someDone) {
            ship.getTerminal().playSound("anvil", 0.5);
        }

        this.recalc();

        return (allDone);
    }

    getCurrentHp() {
        return (this.hp);
    }
}

export default ComponentSet;