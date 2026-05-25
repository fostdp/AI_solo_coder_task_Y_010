class FractalTree {
    constructor(ctx, canvas) {
        this.ctx = ctx;
        this.canvas = canvas;
        
        this.params = {
            angle: 25,
            lengthRatio: 0.7,
            depth: 10,
            branchLength: 120,
            trunkX: canvas.width / 2,
            trunkY: canvas.height - 50
        };
        
        this.windOffset = 0;
        this.branchData = [];
        this.leafPoints = [];
        
        if (typeof eventBus !== 'undefined') {
            this.setupEventListeners();
        }
    }

    setupEventListeners() {
        eventBus.subscribe('wind:updated', (data) => {
            this.windOffset = data.offset || 0;
        });

        eventBus.subscribe('params:updated', (params) => {
            this.updateParams(params);
        });

        eventBus.subscribe('tree:regenerate', () => {
            this.regenerate();
        });
    }

    updateParams(params) {
        Object.assign(this.params, params);
        eventBus.publish('tree:paramsUpdated', this.params);
    }

    regenerate() {
        this.branchData = [];
        this.leafPoints = [];
        this.generateBranchData(
            this.params.trunkX, 
            this.params.trunkY, 
            this.params.branchLength, 
            0, 
            this.params.depth
        );
        eventBus.publish('tree:regenerated', { 
            branches: this.branchData.length,
            leaves: this.leafPoints.length
        });
    }

    generateBranchData(x, y, length, angleRad, currentDepth) {
        if (currentDepth === 0) {
            this.leafPoints.push({ x, y });
            return;
        }

        const angleRadVal = (this.params.angle * Math.PI) / 180;
        const newLength = length * this.params.lengthRatio;

        const endX = x + Math.sin(angleRad) * length;
        const endY = y - Math.cos(angleRad) * length;

        this.branchData.push({
            startX: x,
            startY: y,
            endX,
            endY,
            depth: currentDepth,
            thickness: (currentDepth / this.params.depth) * 8 + 1
        });

        this.generateBranchData(endX, endY, newLength, angleRad + angleRadVal, currentDepth - 1);
        this.generateBranchData(endX, endY, newLength, angleRad - angleRadVal, currentDepth - 1);
    }

    draw() {
        this.branchData.forEach(branch => {
            const windEffect = this.windOffset * (branch.depth / this.params.depth);
            const dx = branch.endX - branch.startX;
            const dy = branch.endY - branch.startY;
            
            const endX = branch.startX + dx + windEffect * branch.depth;
            const endY = branch.endY + dy * 0.1;

            this.ctx.beginPath();
            this.ctx.moveTo(branch.startX, branch.startY);
            this.ctx.lineTo(endX, endY);
            this.ctx.strokeStyle = branch.depth > 3 ? '#8B4513' : '#228B22';
            this.ctx.lineWidth = branch.thickness;
            this.ctx.lineCap = 'round';
            this.ctx.stroke();
        });

        eventBus.publish('tree:leavesReady', this.leafPoints);
    }

    getLeafPoints() {
        return this.leafPoints;
    }

    getStats() {
        return {
            branches: this.branchData.length,
            leaves: this.leafPoints.length,
            depth: this.params.depth,
            angle: this.params.angle
        };
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = FractalTree;
}
