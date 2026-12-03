// Game and ship display overlays.
//
// Copyright (C) Jon Tricker 2023, 2025, 2026.
// Released under the terms of the GNU Public licence (GPL)
//      https://www.gnu.org/licenses/gpl-3.0.en.html
import Game from "../Game/game.js";
import isplay from "./Components/Avionics/radarDisplay.js";
import CompassDisplay from "./Components/Avionics/compassDisplay.js";
import ComponentDisplays from "./Components/componentDisplays.js";
import Terminal from './terminal.js'
import MenuSystem from './menuSystem.js'
import Reputation from "../Game/reputation.js";

const PAD_LENGTH = 5;
const DEFAULT_DURATION = 2000;

const DEFAULT_COLOUR = "red";
const DEFAULT_TERM_COLOUR = "lightgreen";

class Message {
    text;

    // Expiry time 
    // 0 if never;
    expiry;

    constructor(text, expiry) {
        this.text = text;
        this.expiry = expiry;
    }
}

class Displays {
    controlsCtx;
    hudCtx;
    statusCtx
    msgCtx;
    terminalCtx;

    // Text sizes. Everything else will be scaled relative to this.
    textHeight;
    pt;

    status;
    hudIsOn = false;
    terminalIsOn = false;
    controls;
    msg;

    // Messasge queue
    msgs;

    terminal;
    menuSystem;

    // Sub displays.
    radar;
    compass;
    compDisplays;

    // Game control variables.

    constructor() {
        this.msgs = new Array();

        // Get and scale page elements.
        this.controls = document.querySelector('.controlsclass');
        this.controlsCtx = this.controls.getContext("2d");

        this.hud = document.querySelector('.hudclass');
        this.hudCtx = this.hud.getContext("2d");

        this.status = document.querySelector('.statusclass');
        this.statusCtx = this.status.getContext("2d");

        this.msg = document.querySelector('.messagesclass');
        this.msgCtx = this.msg.getContext("2d");

        let terminalDoc = document.querySelector('.terminalclass');
        let terminalCtx = terminalDoc.getContext("2d");
        this.terminal = new Terminal(terminalCtx, terminalDoc, DEFAULT_TERM_COLOUR);

        this.radar = Game.getGame().getShip().compSets.avionicsSet.getRadar().getPanel(this.statusCtx, DEFAULT_COLOUR);
        this.compass = Game.getGame().getShip().compSets.avionicsSet.getCompass().getPanel(this.statusCtx, DEFAULT_COLOUR);
        this.compDisplays = new ComponentDisplays(this.statusCtx, this.hudCtx, DEFAULT_COLOUR, this);

        // this.resize();
    }

    getShip() {
        return (Game.getGame().getShip());
    }

    resize() {
        this.textHeight = window.innerHeight * 0.05;
        if (this.textHeight < 10) {
            this.textHeight = 10;
        }
        this.pt = this.textHeight * 0.8;

        this.controls.width = window.innerWidth;
        this.controls.height = this.textHeight;

        this.hud.width = window.innerWidth;
        this.hud.height = window.innerHeight;

        this.status.width = window.innerWidth;
        this.status.height = this.textHeight * 5;

        this.msg.width = window.innerWidth;
        this.msg.height = window.innerHeight;

        this.terminal.resize(window.innerWidth, window.innerHeight);

        this.radar.resize(this.status.width, this.status.height);
        this.compass.resize(this.status.width, this.status.height);
        this.compDisplays.resize(this.status.width, this.status.height);

        this.controlsCtx.strokeStyle = "yellow";
        this.controlsCtx.font = this.pt + "px serif";

        // Create head up display. 
        this.hudCtx.strokeStyle = "red";
        this.hudCtx.font = this.pt + "px serif";

        // Create ship status  display
        this.statusCtx.strokeStyle = "red";
        this.statusCtx.font = this.pt + "px serif";

        // Create game messages display.
        this.msgCtx.strokeStyle = "yellow";
        this.msgCtx.font = this.pt + "px serif";
    }

    // Set terminal state.
    // Optional pass a non defalt menu.
    terminalEnable(state, menu) {
        this.terminalIsOn = state;
        if (state) {
            this.menuSystem = new MenuSystem(this, menu);
        } else {
            // Clear up old terminal
            this.terminal.clearBox();
            this.meunSystem = undefined;
        }
    }

    animate(date, keyboard) {
        this.animateControls();

        if (this.msgs.length > 0) {
            this.animateMsg(date);
        }

        this.animateStatus();

        if (this.terminalIsOn) {
            this.terminal.animate(date, keyboard);
            this.menuSystem.animate(date, keyboard);
        }
    }

    animateControls() {
        this.controlsCtx.clearRect(0, 0, this.controls.width, this.controls.height);

        // Dim transparent background
        this.controlsCtx.globalAlpha = 0.5;
        this.controlsCtx.fillStyle = "#000000";
        this.controlsCtx.fillRect(0, 0, this.controls.width, this.controls.height);
        this.controlsCtx.globalAlpha = 1;
        this.controlsCtx.fillStyle = this.defaultColour;

        let game = Game.getGame();
        let text = "V" + game.getVersion() + "    Credits:" + this.printNum(game.player.getCredits()) +
            "    Reputation: " + Reputation.getRepInSystem(game.player, game.getSystem()).getText() + " (" + Number(game.player.getReputation()).toFixed(2).padStart(0) + ")" +
            "    Score: " + game.player.getScore() +
            "    Frame rate:" + this.printNum(game.universe.getActualAnimateRate()) + "/s";
        if (game.isSafe()) {
            text += "     Safe Mode: On";
        }

        this.controlsCtx.strokeText(text, 20, this.textHeight * 0.9);
    }

    hudEnable(state) {
        this.hudIsOn = state;

        if (!state) {
            // Delete hud grapics.
            this.hudCtx.clearRect(0, 0, this.hudCtx.canvas.width, this.hudCtx.canvas.height);
        }
    }

    addMessage(message, duration) {

        if (duration === undefined) {
            duration = DEFAULT_DURATION;
        }

        let expiry;
        if (0 != duration) {
            expiry = Game.getGame().universe.getTime() + duration;
        } else {
            expiry = 0;
        }

        let msg = new Message(message, expiry);

        this.msgs.push(msg);

        // Suspend terminal while messages displated.
        if (this.terminalIsOn) {
            this.terminal.setSuspended(true);
        }
    }

    animateStatus() {
        this.statusCtx.clearRect(0, 0, this.status.width, this.status.height);

        if (this.hudIsOn) {
            this.radar.animate();
            this.compass.animate();
            this.compDisplays.animate();
        }
    }

    animateMsg(date) {
        this.msgCtx.clearRect(0, 0, this.msg.width, this.msg.height);

        let lineNo = 0;
        for (let i = 0; i < this.msgs.length; i++) {

            let msg = this.msgs[i];

            if ((0 != msg.expiry) && (date >= msg.expiry)) {
                // Remove it.
                this.msgs.splice(i, 1); 
                
                // If no messages left resume terminal.
                if ((this.terminalIsOn) && (0 == this.msgs.length)) {
                    this.terminal.setSuspended(false);
                }
            } else {
                // Display it
                this.msgCtx.strokeText(msg.text, this.msg.width / 2 - (this.pt / 2 * msg.text.length) / 2, this.msg.height / 2 - this.pt * (this.msgs.length / 2 - lineNo - 1));
                lineNo++;
            }
        }
    }

    printNum(num) {
        return (Math.floor(num).toString().padStart(PAD_LENGTH));
    }
}

export default Displays;