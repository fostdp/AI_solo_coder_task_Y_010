class WindSimulator {
    constructor() {
        this.strength = 0;
        this.time = 0;
        this.offset = 0;
        this.frequency = 2;
        this.amplitude = 1;
        this.noiseOffset = 0;
        this.isRunning = true;

        if (typeof eventBus !== 'undefined') {
            this.setupEventListeners();
        }
    }

    setupEventListeners() {
        eventBus.subscribe('wind:strength', (strength) => {
            this.setStrength(strength);
        });

        eventBus.subscribe('wind:frequency', (frequency) => {
            this.setFrequency(frequency);
        });

        eventBus.subscribe('wind:pause', () => {
            this.pause();
        });

        eventBus.subscribe('wind:resume', () => {
            this.resume();
        });

        eventBus.subscribe('simulation:tick', (deltaTime) => {
            this.update(deltaTime);
        });
    }

    setStrength(strength) {
        this.strength = strength;
        eventBus.publish('wind:strengthUpdated', this.strength);
    }

    setFrequency(frequency) {
        this.frequency = frequency;
    }

    update(deltaTime = 16) {
        if (!this.isRunning) return;

        this.time += deltaTime / 1000;
        this.noiseOffset += deltaTime / 5000;

        const wave1 = Math.sin(this.time * this.frequency) * this.strength * 0.02;
        const wave2 = Math.sin(this.time * this.frequency * 1.85 + this.noiseOffset) * this.strength * 0.01;
        const wave3 = Math.sin(this.time * this.frequency * 0.7) * this.strength * 0.005;

        this.offset = wave1 + wave2 + wave3;

        eventBus.publish('wind:updated', {
            offset: this.offset,
            strength: this.strength,
            time: this.time,
            forceX: this.offset * 0.5
        });
    }

    pause() {
        this.isRunning = false;
        eventBus.publish('wind:paused');
    }

    resume() {
        this.isRunning = true;
        eventBus.publish('wind:resumed');
    }

    getWindForce() {
        return {
            x: this.offset * 0.5,
            y: Math.sin(this.time * 0.5) * 0.1
        };
    }

    getStats() {
        return {
            strength: this.strength,
            offset: this.offset,
            frequency: this.frequency,
            isRunning: this.isRunning
        };
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = WindSimulator;
}
