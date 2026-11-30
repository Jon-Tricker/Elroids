// Display for hull components.
import ComponentDisplay from './componentDisplay.js';
import BarPanel from '../Utils/barPanel.js';

class HullDisplay extends ComponentDisplay {

    // Ship status panel
    shipPanel;

    constructor(ctx, defaultColour, comp) {
        super(ctx, defaultColour, comp);

        this.shipPanel = new BarPanel(ctx, defaultColour, false, "Ship status", "(%)", 100 , true);
        this.add(this.shipPanel);
    }  
    

    animate() {
        this.shipPanel.setValue(this.comp.set.sets.getStatus());
        super.animate();
    }
}

export default HullDisplay;