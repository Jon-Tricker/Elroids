// Stuff that's common to the entire game.

// Copyright (C) Jon Tricker 2023 - 2026.
// Released under the terms of the GNU Public licence (GPL)
//      https://www.gnu.org/licenses/gpl-3.0.en.html

import * as THREE from 'three';
import Universe from '../GameItems/universe.js';
import GameError from "./gameError.js"
import { ComponentsList } from '../Trade/purchaseLists.js';
import { GoodsList } from '../Trade/goodsTypes.js';
import MyScene from './Scenery/myScene.js';
import MyCamera from './Scenery/myCamera.js';
import Keyboard from "./Utils/keyboard.js";
import Player from './player.js';
import Displays from '../Displays/displays.js';
import Utils from './Utils/utilities.js';
import EndorChal from './Challenges/Endor/endorChal.js';
import FlightChal from './Challenges/Flight/flightChal.js';
import Dock1Chal from './Challenges/Dock1/dock1Chal.js';
import Dock2Chal from './Challenges/Dock2/dock2Chal.js';
import BugError from './bugError.js';

const MAX_ROCK_VELOCITY = 25;       // m/s
const MAX_ROCK_SIZE = 40;           // m
const VERSION = "15.12";

const ANIMATE_RATE = 25;            // Target rate, frames/second

// Load textures once.
const craterTexture = new THREE.TextureLoader().load("./Game/Scenery/CraterTexture.gif");
craterTexture.wrapS = THREE.RepeatWrapping;
craterTexture.wrapT = THREE.RepeatWrapping;
craterTexture.repeat.set(4, 4);

class Game {
    // Single game object for easy access.
    static game;

    // The one and only Universe object
    universe;

    // Objets related to game play.
    scene;
    displays;
    player;

    // Config attributes.
    safe = false;
    soundOn = false;
    testMode = false;
    startDocked = false;

    // Start location. JSON format.
    startLocation = {
        x: -200,
        y: 100,
        z: 0,
        system: "Sol"
    }

    preDamage = undefined;

    // How often (average) are NPShips spawned.
    // 0 = never.
    npShipFrequency = 60000     // ms

    // Current challenge
    challenge;

    // Gradually increasing saucer number limit.
    maxSaucerCount = 5;

    paused = false;
    stop = false;

    // Shopping catalogs.
    componentsList;
    goodsList;

    // Audio plumbing.
    static audioLoader = new THREE.AudioLoader();
    static listener;


    // Sounds buffer bank. Sounds written in once they are loaded.
    static sounds = new Map([
        ["zap", undefined],
        ["pew", undefined],
        ["explosion", undefined],
        ["clang", undefined],
        ["coin", undefined],
        ["till", undefined],
        ["click", undefined],
        ["anvil", undefined],
        ["roar", undefined],
        ["poweron", undefined],
        ["poweroff", undefined],
        ["scream", undefined],
        ["thud", undefined],
        ["saw", undefined],
        ["tada", undefined],
        ["police", undefined]
    ]);

    // List of challenges
    static challenges = {
        EndorChal,
        FlightChal,
        Dock1Chal,
        Dock2Chal
    };

    constructor(uniSize, systemSize, maxRockCount, safeMode, soundOn, startDocked, chalName) {

        // Set the static
        Game.game = this;

        this.player = new Player(undefined);

        if ((safeMode != undefined) && (safeMode.toLowerCase() == "true")) {
            this.safe = true;
        }

        if ((soundOn != undefined) && (soundOn.toLowerCase() == "true")) {
            this.soundOn = true;
        }

        if ((startDocked != undefined) && (startDocked.toLowerCase() == "true")) {
            this.startDocked = true;
        }

        if (0 == maxRockCount) {
            this.testMode = true;

            // Give us some cash
            this.player.addCredits(12345);
        }

        // Create shopping list.
        this.componentsList = new ComponentsList();
        this.goodsList = new GoodsList();

        this.setup(undefined, uniSize, systemSize, maxRockCount, chalName);

        // Start loading sound buffers.
        this.displays.terminal.playSound('coin', 0);
    }

    setup(json, uniSize, systemSize, maxRockCount, chalName) {
        // Create challenge
        if (undefined != json) {
            if (undefined != json.challenge) {
                chalName = json.challenge.name;
            }
        }

        if ((undefined != chalName) && ("" != chalName)) {
            let constructor = Game.challenges[chalName];

            if (undefined == constructor) {
                throw new BugError("Unknown challenge name \"" + chalName + "\".");
            }

            this.challenge = new constructor(json);

            // If loading from JSON challenge is already set up.
            if (undefined == json) {
                this.challenge.setupGame(this);
            }
        }

        // Create universe
        if (undefined == json) {
            this.universe = new Universe(undefined, uniSize, systemSize, maxRockCount);
        } else {
            this.universe = new Universe(json.universe);
        }

        // Create the scene
        if (undefined == json) {
            this.scene = new MyScene(0 == this.universe.getMaxRockCount());
        }

        // Now there is something to display it popuate the universe,
        if (undefined == json) {
            this.universe.populate(undefined);
        } else {
            this.universe.populate(json.universe);
        }

        // Create displays
        this.displays = new Displays(this);
        this.displays.resize();

        // Now we have a ship. Switch to it's camera
        this.scene.setCamera(MyCamera.PILOT);

        // Make current system graphics active.
        this.universe.system.setActive(true);

        // First call of animation loop.
        this.stop = false;
        this.loop();
    }

    static getGame() {
        return (Game.game);
    }

    static getCraterTexture() {
        return (craterTexture);
    }

    save() {
        // Make JSON save image.
        let json = this.toJSON();
        let fileContent = JSON.stringify(json);

        // Make a Blob.
        let blob = new Blob([fileContent], { type: 'application/json' });

        // Create a download element.
        let doc = document.createElement('a');
        doc.download = 'ElroidSav.txt';
        doc.href = window.URL.createObjectURL(blob);

        // Invoke download to local file space.
        doc.click();

        return;
    }

    toJSON() {
        let challenge;
        if (undefined != this.challenge) {
            challenge = this.challenge.toJSON();
        }

        return {
            version: VERSION,
            cameraType: this.scene.camera.type,
            paused: this.paused,
            testMode: this.testMode,
            soundOn: this.soundOn,
            maxSaucerCount: this.maxSaucerCount,
            safe: this.safe,
            npShipFrequency: this.npShipFrequency,
            player: this.player.toJSON(),
            universe: this.universe.toJSON(),
            challenge: challenge
        }
    }

    load() {
        // Create a file selector.
        let input = document.createElement('input');
        input.type = 'file';

        // Create a listener. Triggered after file loads.
        input.onchange = e => {
            let file = e.target.files[0];

            // setting up the reader
            let reader = new FileReader();
            reader.readAsText(file, 'UTF-8');

            // Cretae a listener. Triggered once file is loaded.
            reader.onload = readerEvent => {
                let fileContent = readerEvent.target.result;
                let json = JSON.parse(fileContent);
                this.fromJSON(json)

                if (this.paused) {
                    // Animate one frame to updatde graphics.
                    this.togglePaused();
                    this.animate(Date.now());
                    this.togglePaused();
                }
            }
        }

        // Invoke file selector.
        input.click();
    }

    // Since we are the top level object, uniquely, this is not a static.
    fromJSON(json) {
        // Deactivate old sustem.
        this.universe.system.setActive(false);

        // Destroy old universe.
        this.universe.destruct();
        this.universe = undefined;

        // this.scene = undefined;

        this.testMode = json.testMode;
        this.soundOn = json.soundOn;
        this.maxSaucerCount = json.maxSaucerCount;
        this.safe = json.safe;
        this.npShipFrequency = json.npShipFrequency;

        this.player = new Player(json.player);

        this.setup(json);
    }

    getSounds() {
        return (Game.sounds);
    }

    getAnimateRate() {
        // Return the achieved frame rate.
        return (ANIMATE_RATE);
    }

    setListener(listener) {
        Game.listener = listener;
    }

    loadSoundBuffers() {
        for (let [key, value] of Game.sounds) {
            let path = "./Sounds/" + key + ".ogg";
            Game.audioLoader.load(path, function (buffer) {
                // Callback after loading.
                Game.sounds.set(key, buffer);
            });
        }
    }

    getListener() {
        return (Game.listener);
    }

    getUniverse() {
        return (this.universe);
    }

    getMaxRockVelocity() {
        return (MAX_ROCK_VELOCITY);
    }

    getMaxRockSize() {
        return (MAX_ROCK_SIZE);
    }

    shipDestroyed() {
        if (this.player.killed()) {
            this.displays.addMessage("Ship destroyed! ... restarting", 3000);

            this.clearRespawnArea();

            this.getShip().respawn();
        } else {
            this.getShip().destruct(false);
            this.displays.addMessage("Game Over! ... Final score: " + this.player.getScore(), 0);
            this.displays.addMessage("Refresh page to play again.", 0);
        }
    }

    getVersion() {
        return (VERSION);
    }

    getScene() {
        return (this.scene);
    }

    getPlayer() {
        return (this.player);
    }

    // Get a random location far away from ship. 
    //Let wrap calculation take care if too big.
    getFarAway(location) {
        let sz = location.system.systemSize;
        let loc = location.clone();

        let delta = Utils.createRandomVector(sz);

        // Move it to one edge of the universe.
        switch (Math.floor(Math.random()) * 3) {
            case 0:
                delta.x += sz;
                break;

            case 1:
                delta.y += sz;
                break;

            case 2:
            default:
                delta.z += sz;
                break;
        }

        loc.add(delta);

        return (loc);
    }

    getShip() {
        return (this.universe.ship);
    }

    togglePaused() {
        this.paused = !this.paused;
        if (undefined == this.getShip().dockedWith) {
            this.displays.terminalEnable(this.paused);
        }
    }

    getSystem() {
        return (this.universe.system);
    }

    isSafe() {
        return (this.safe);
    }

    setSafe(safe) {
        this.safe = safe;
        if (!safe) {
            this.universe.removeLabels();
        }
    }

    animate(date) {
        if (Keyboard.getClearState("P") || Keyboard.getClearState("p")) {
            this.togglePaused();
        }

        if (!this.paused) {
            this.player.animate();
            this.universe.animate(date, Keyboard);
            this.scene.animate();
        }
        this.displays.animate(this.universe.getTime(), Keyboard);

        // Check for challenge completion.
        if (undefined != this.challenge) {
            if (this.challenge.isDone()) {
                this.displays.addMessage(this.challenge.getDoneMsg(), 10000);
                this.displays.terminal.playSound('tada', 0.5);
                this.challenge = undefined;
            }
        }
    }

    // Add animation loop to handle re-rendering.
    // If this is not done when window re-sizes old render will get 'squashed'
    // and loose aspect ratio.
    loop = () => {
        let date = Date.now();

        try {
            // Update displays
            this.animate(date);
        }
        catch (e) {
            if (e instanceof GameError) {
                this.displays.addMessage(e.message);
            } else {
                throw (e);
            }
        }

        if (!this.stop) {
            // Re-request self
            window.requestAnimationFrame(this.loop);
        }
    }
}

export default Game;