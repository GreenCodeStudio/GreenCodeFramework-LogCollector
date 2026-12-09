import {Ajax} from "../../Core/js/ajax";
import {pageManager} from "../../Core/js/pageManager";

export class UserActionsLogger {
    eventsQueue = []
    lastSend = null
    lastInitInfo = null

    static InitDefault() {
        const obj = (new UserActionsLogger())
        obj.initCollecting();
    }

    initCollecting() {
        const markEvent = this.markEvent.bind(this);
        addEventListener('pointermove', markEvent)
        addEventListener('pointerdown', markEvent)
        addEventListener('pointerup', markEvent)
        addEventListener('pointercancel', markEvent)
        addEventListener('pointerenter', markEvent)
        addEventListener('pointerleave', markEvent)
        addEventListener('pointerout', markEvent)
        addEventListener('pointerup', markEvent)
        addEventListener('wheel', markEvent)


        pageManager.onLoad((_0, _1, initInfo) => {
            this.lastInitInfo = initInfo;
        })
    }

    markEvent(e) {
        this.eventsQueue.push({
            x: e.clientX,
            y: e.clientY,
            t: +new Date(),
            movementX: e.movementX,
            movementY: e.movementY,
            event: e.type,
            pointerType: e.pointerType,
            pressure: e.pressure,
            wheelX: e.deltaX,
            wheelY: e.deltaY
        });

        this.sendIfNeeded();
    }

    sendIfNeeded() {
        if (this.eventsQueue.length) {
            let timePassed = +new Date() - this.lastSend;
            if (!this.lastSend || timePassed >= 5000) {
                this.lastSend = new Date();
                Ajax.FrontendLogCollector.logCustom(this.lastInitInfo?.pageOpenIdentifier, 'custom_pointerActivity', this.eventsQueue)
                this.eventsQueue = [];
            } else {
                setTimeout(() => this.sendIfNeeded(), timePassed - 5000);
            }
        }
    }

}
