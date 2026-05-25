class LeafParticle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 2;
        this.vy = Math.random() * 2 + 1;
        this.size = Math.random() * 5 + 3;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.1;
        this.color = this.getRandomGreen();
        this.alpha = 1;
        this.life = 1;
    }

    getRandomGreen() {
        const greens = ['#228B22', '#32CD32', '#90EE90', '#006400', '#2E8B57', '#3CB371'];
        return greens[Math.floor(Math.random() * greens.length)];
    }

    update(windForce, deltaTime = 16) {
        const dt = deltaTime / 16;
        
        this.vx += windForce.x * 0.1 * dt;
        this.vy += windForce.y * 0.1 * dt;
        this.vx *= 0.98;
        this.vy *= 0.98;
        
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.rotation += this.rotationSpeed * dt;
    }

    draw(ctx) {
        if (this.alpha <= 0) return;
        
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, this.size, this.size * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    isDead(canvas) {
        const margin = 50;
        return this.y > canvas.height + margin || 
               this.x < -margin || 
               this.x > canvas.width + margin ||
               this.y < -margin * 2;
    }
}

class ParticleSystem {
    constructor(ctx, canvas) {
        this.ctx = ctx;
        this.canvas = canvas;
        this.particles = [];
        this.maxParticles = 500;
        this.windForce = { x: 0, y: 0 };
        this.spawnRate = 0.3;
        this.leafPoints = [];

        if (typeof eventBus !== 'undefined') {
            this.setupEventListeners();
        }
    }

    setupEventListeners() {
        eventBus.subscribe('wind:updated', (data) => {
            this.windForce = {
                x: data.forceX || 0,
                y: 0.1
            };
        });

        eventBus.subscribe('tree:leavesReady', (leafPoints) => {
            this.leafPoints = leafPoints;
            if (this.leafPoints.length > 0 && this.particles.length < this.maxParticles) {
                this.spawnFromLeaves(3);
            }
        });

        eventBus.subscribe('particles:setMax', (max) => {
            this.maxParticles = max;
        });

        eventBus.subscribe('simulation:tick', (deltaTime) => {
            this.update(deltaTime);
        });
    }

    spawnFromLeaves(count) {
        if (this.particles.length >= this.maxParticles) return;
        if (this.leafPoints.length === 0) return;

        for (let i = 0; i < count; i++) {
            if (this.particles.length >= this.maxParticles) break;
            if (Math.random() < this.spawnRate) {
                const randomLeaf = this.leafPoints[Math.floor(Math.random() * this.leafPoints.length)];
                this.particles.push(new LeafParticle(
                    randomLeaf.x + (Math.random() - 0.5) * 20,
                    randomLeaf.y
                ));
            }
        }
    }

    spawn(x, y) {
        if (this.particles.length >= this.maxParticles) return;
        this.particles.push(new LeafParticle(x, y));
    }

    update(deltaTime = 16) {
        this.particles = this.particles.filter(p => !p.isDead(this.canvas));
        
        this.particles.forEach(particle => {
            particle.update(this.windForce, deltaTime);
        });

        eventBus.publish('particles:updated', {
            count: this.particles.length,
            max: this.maxParticles
        });
    }

    draw() {
        this.particles.forEach(particle => {
            particle.draw(this.ctx);
        });
    }

    clear() {
        this.particles = [];
        eventBus.publish('particles:cleared');
    }

    getStats() {
        return {
            count: this.particles.length,
            max: this.maxParticles,
            leafPoints: this.leafPoints.length
        };
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ParticleSystem, LeafParticle };
}
