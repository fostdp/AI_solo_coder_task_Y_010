class FractalTreeApp {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.lastFrameTime = 0;
        this.isRunning = false;

        this.initModules();
        this.initControls();
        this.start();
    }

    initModules() {
        this.fractalTree = new FractalTree(this.ctx, this.canvas);
        this.windSimulator = new WindSimulator();
        this.particleSystem = new ParticleSystem(this.ctx, this.canvas);

        eventBus.subscribe('tree:regenerated', (stats) => {
            console.log('[App] Tree regenerated:', stats);
        });

        eventBus.subscribe('particles:updated', (stats) => {
            this.updateParticleCount(stats.count);
        });

        this.fractalTree.regenerate();
    }

    initControls() {
        const angleSlider = document.getElementById('angleSlider');
        const lengthRatioSlider = document.getElementById('lengthRatioSlider');
        const depthSlider = document.getElementById('depthSlider');
        const windSlider = document.getElementById('windSlider');

        const updateValues = () => {
            document.getElementById('angleValue').textContent = angleSlider.value;
            document.getElementById('lengthRatioValue').textContent = lengthRatioSlider.value;
            document.getElementById('depthValue').textContent = depthSlider.value;
            document.getElementById('windValue').textContent = windSlider.value;

            eventBus.publish('params:updated', {
                angle: parseFloat(angleSlider.value),
                lengthRatio: parseFloat(lengthRatioSlider.value),
                depth: parseInt(depthSlider.value)
            });

            eventBus.publish('wind:strength', parseFloat(windSlider.value));

            eventBus.publish('tree:regenerate');
        };

        const debouncedUpdate = this.debounce(updateValues, 50);

        angleSlider.addEventListener('input', debouncedUpdate);
        lengthRatioSlider.addEventListener('input', debouncedUpdate);
        depthSlider.addEventListener('input', debouncedUpdate);
        windSlider.addEventListener('input', debouncedUpdate);

        document.getElementById('saveConfigBtn').addEventListener('click', () => {
            this.saveConfig();
        });

        document.getElementById('saveScreenshotBtn').addEventListener('click', () => {
            this.saveScreenshot();
        });

        document.getElementById('loadConfigBtn').addEventListener('click', () => {
            this.loadConfigs();
        });
    }

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    start() {
        this.isRunning = true;
        this.animate();
    }

    stop() {
        this.isRunning = false;
    }

    animate(currentTime = 0) {
        if (!this.isRunning) return;

        const deltaTime = currentTime - this.lastFrameTime;
        this.lastFrameTime = currentTime;

        eventBus.publish('simulation:tick', deltaTime);

        this.draw();

        requestAnimationFrame((time) => this.animate(time));
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.drawGround();
        this.fractalTree.draw();
        this.particleSystem.draw();
    }

    drawGround() {
        this.ctx.fillStyle = '#228B22';
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.canvas.height - 30);
        this.ctx.quadraticCurveTo(this.canvas.width / 2, this.canvas.height - 50, this.canvas.width, this.canvas.height - 30);
        this.ctx.lineTo(this.canvas.width, this.canvas.height);
        this.ctx.lineTo(0, this.canvas.height);
        this.ctx.closePath();
        this.ctx.fill();
    }

    updateParticleCount(count) {
        const el = document.getElementById('particleCount');
        if (el) el.textContent = count;
    }

    getCurrentParams() {
        return {
            angle: this.fractalTree.params.angle,
            lengthRatio: this.fractalTree.params.lengthRatio,
            depth: this.fractalTree.params.depth,
            windStrength: this.windSimulator.strength
        };
    }

    async saveConfig() {
        const config = {
            ...this.getCurrentParams(),
            name: `配置 ${new Date().toLocaleString()}`
        };

        try {
            const response = await fetch('http://localhost:3000/api/configs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(config)
            });
            const result = await response.json();
            if (result.success) {
                alert('配置保存成功！');
                this.loadConfigs();
            }
        } catch (error) {
            console.error('保存配置失败:', error);
            alert('保存配置失败，请确保后端服务已启动');
        }
    }

    async saveScreenshot() {
        const image = this.canvas.toDataURL('image/png');
        try {
            const response = await fetch('http://localhost:3000/api/screenshots', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    image, 
                    name: 'fractal-tree',
                    params: this.getCurrentParams()
                })
            });
            const result = await response.json();
            if (result.success) {
                alert('截图保存成功！');
            }
        } catch (error) {
            console.error('保存截图失败:', error);
            alert('保存截图失败，请确保后端服务已启动');
        }
    }

    async loadConfigs() {
        try {
            const response = await fetch('http://localhost:3000/api/configs');
            const result = await response.json();
            if (result.success) {
                this.displayConfigs(result.configs);
            }
        } catch (error) {
            console.error('加载配置失败:', error);
        }
    }

    displayConfigs(configs) {
        const configList = document.getElementById('configList');
        configList.innerHTML = '';
        configs.forEach(config => {
            const div = document.createElement('div');
            div.className = 'config-item';
            div.innerHTML = `
                <span>角度:${config.angle}° 深度:${config.depth} 比例:${config.lengthRatio}</span>
                <button class="delete-btn" data-id="${config.id}">删除</button>
            `;
            div.addEventListener('click', (e) => {
                if (!e.target.classList.contains('delete-btn')) {
                    this.applyConfig(config);
                }
            });
            const deleteBtn = div.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.deleteConfig(config.id);
            });
            configList.appendChild(div);
        });
    }

    applyConfig(config) {
        document.getElementById('angleSlider').value = config.angle;
        document.getElementById('lengthRatioSlider').value = config.lengthRatio;
        document.getElementById('depthSlider').value = config.depth;
        document.getElementById('windSlider').value = config.windStrength || 0;

        document.getElementById('angleValue').textContent = config.angle;
        document.getElementById('lengthRatioValue').textContent = config.lengthRatio;
        document.getElementById('depthValue').textContent = config.depth;
        document.getElementById('windValue').textContent = config.windStrength || 0;

        eventBus.publish('params:updated', {
            angle: config.angle,
            lengthRatio: config.lengthRatio,
            depth: config.depth
        });

        eventBus.publish('wind:strength', config.windStrength || 0);
        eventBus.publish('tree:regenerate');
    }

    async deleteConfig(id) {
        try {
            const response = await fetch(`http://localhost:3000/api/configs/${id}`, {
                method: 'DELETE'
            });
            const result = await response.json();
            if (result.success) {
                this.loadConfigs();
            }
        } catch (error) {
            console.error('删除配置失败:', error);
        }
    }

    getStats() {
        return {
            tree: this.fractalTree.getStats(),
            wind: this.windSimulator.getStats(),
            particles: this.particleSystem.getStats()
        };
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.app = new FractalTreeApp('treeCanvas');
    window.app.loadConfigs();
    console.log('🚀 分形树应用已启动，模块化架构加载完成！');
});
