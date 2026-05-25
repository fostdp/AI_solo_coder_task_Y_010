class EventBus {
    constructor() {
        this.events = {};
        this.debug = false;
    }

    subscribe(eventName, callback) {
        if (!this.events[eventName]) {
            this.events[eventName] = [];
        }
        this.events[eventName].push(callback);
        
        if (this.debug) {
            console.log(`[EventBus] Subscribed to: ${eventName}`);
        }
        
        return () => this.unsubscribe(eventName, callback);
    }

    unsubscribe(eventName, callback) {
        if (this.events[eventName]) {
            this.events[eventName] = this.events[eventName].filter(cb => cb !== callback);
        }
    }

    publish(eventName, data = null) {
        if (this.debug && this.events[eventName]) {
            console.log(`[EventBus] Publishing: ${eventName}`, data);
        }
        
        if (this.events[eventName]) {
            this.events[eventName].forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`[EventBus] Error in ${eventName}:`, error);
                }
            });
        }
    }

    once(eventName, callback) {
        const unsubscribe = this.subscribe(eventName, (data) => {
            callback(data);
            unsubscribe();
        });
        return unsubscribe;
    }

    clear() {
        this.events = {};
    }

    enableDebug() {
        this.debug = true;
    }

    disableDebug() {
        this.debug = false;
    }
}

const eventBus = new EventBus();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { EventBus, eventBus };
}
