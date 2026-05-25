const canvas = document.getElementById('treeCanvas');
const ctx = canvas.getContext('2d');

let angle = 25;
let lengthRatio = 0.7;
let depth = 10;
let windStrength = 0;
let time = 0;
let leaves = [];

const angleSlider = document.getElementById('angleSlider');
const lengthRatioSlider = document.getElementById('lengthRatioSlider');
const depthSlider = document.getElementById('depthSlider');
const windSlider = document.getElementById('windSlider');
const angleValue = document.getElementById('angleValue');
const lengthRatioValue = document.getElementById('lengthRatioValue');
const depthValue = document.getElementById('depthValue');
const windValue = document.getElementById('windValue');
const saveConfigBtn = document.getElementById('saveConfigBtn');
const saveScreenshotBtn = document.getElementById('saveScreenshotBtn');
const loadConfigBtn = document.getElementById('loadConfigBtn');
const configList = document.getElementById('configList');

function debounce(func, wait) {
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

function updateValues() {
    angleValue.textContent = angleSlider.value;
    lengthRatioValue.textContent = lengthRatioSlider.value;
    depthValue.textContent = depthSlider.value;
    windValue.textContent = windSlider.value;
    angle = parseFloat(angleSlider.value);
    lengthRatio = parseFloat(lengthRatioSlider.value);
    depth = parseInt(depthSlider.value);
    windStrength = parseFloat(windSlider.value);
}

const debouncedUpdateValues = debounce(updateValues, 50);

angleSlider.addEventListener('input', debouncedUpdateValues);
lengthRatioSlider.addEventListener('input', debouncedUpdateValues);
depthSlider.addEventListener('input', debouncedUpdateValues);
windSlider.addEventListener('input', debouncedUpdateValues);

class Leaf {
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
    }

    getRandomGreen() {
        const greens = ['#228B22', '#32CD32', '#90EE90', '#006400', '#2E8B57', '#3CB371'];
        return greens[Math.floor(Math.random() * greens.length)];
    }

    update(wind) {
        this.vx += wind * 0.01;
        this.vx *= 0.98;
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += this.rotationSpeed;
        
        const margin = 50;
        const isOutOfBounds = this.y > canvas.height + margin || 
                              this.x < -margin || 
                              this.x > canvas.width + margin ||
                              this.y < -margin * 2;
                              
        if (isOutOfBounds) {
            this.alpha -= 0.15;
        }
    }

    draw() {
        if (this.alpha <= 0) return;
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, this.size, this.size * 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    isDead() {
        return this.alpha <= 0;
    }
}

const MAX_LEAVES = 500;

function addLeaves(x, y, count) {
    if (leaves.length >= MAX_LEAVES) return;
    for (let i = 0; i < count; i++) {
        if (Math.random() < 0.3 && leaves.length < MAX_LEAVES) {
            leaves.push(new Leaf(x + (Math.random() - 0.5) * 20, y));
        }
    }
}

function drawBranch(x, y, length, angleRad, currentDepth, windOffset) {
    if (currentDepth === 0) {
        addLeaves(x, y, 3);
        return;
    }

    const windEffect = windOffset * (currentDepth / depth);
    const endX = x + Math.sin(angleRad + windEffect) * length;
    const endY = y - Math.cos(angleRad + windEffect) * length;

    const thickness = (currentDepth / depth) * 8 + 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(endX, endY);
    ctx.strokeStyle = currentDepth > 3 ? '#8B4513' : '#228B22';
    ctx.lineWidth = thickness;
    ctx.lineCap = 'round';
    ctx.stroke();

    const newLength = length * lengthRatio;
    const angleRadVal = (angle * Math.PI) / 180;

    drawBranch(endX, endY, newLength, angleRad + angleRadVal, currentDepth - 1, windOffset);
    drawBranch(endX, endY, newLength, angleRad - angleRadVal, currentDepth - 1, windOffset);
}

function drawGround() {
    ctx.fillStyle = '#228B22';
    ctx.beginPath();
    ctx.moveTo(0, canvas.height - 30);
    ctx.quadraticCurveTo(canvas.width / 2, canvas.height - 50, canvas.width, canvas.height - 30);
    ctx.lineTo(canvas.width, canvas.height);
    ctx.lineTo(0, canvas.height);
    ctx.closePath();
    ctx.fill();
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawGround();
    
    time += 0.02;
    const windOffset = Math.sin(time * 2) * windStrength * 0.02 + 
                      Math.sin(time * 3.7) * windStrength * 0.01;
    
    const startX = canvas.width / 2;
    const startY = canvas.height - 50;
    const startLength = 120;
    
    drawBranch(startX, startY, startLength, 0, depth, windOffset);
    
    leaves = leaves.filter(leaf => !leaf.isDead());
    leaves.forEach(leaf => {
        leaf.update(windStrength);
        leaf.draw();
    });
    
    if (windStrength > 10 && Math.random() < 0.1) {
        const randomX = canvas.width / 2 + (Math.random() - 0.5) * 300;
        const randomY = canvas.height / 2 + (Math.random() - 0.5) * 100;
        leaves.push(new Leaf(randomX, randomY));
    }
    
    requestAnimationFrame(draw);
}

async function saveConfig() {
    const config = {
        angle,
        lengthRatio,
        depth,
        windStrength,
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
            loadConfigs();
        }
    } catch (error) {
        console.error('保存配置失败:', error);
        alert('保存配置失败，请确保后端服务已启动');
    }
}

async function saveScreenshot() {
    const image = canvas.toDataURL('image/png');
    try {
        const response = await fetch('http://localhost:3000/api/screenshots', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                image, 
                name: 'fractal-tree',
                params: {
                    angle,
                    lengthRatio,
                    depth,
                    windStrength
                }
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

async function loadConfigs() {
    try {
        const response = await fetch('http://localhost:3000/api/configs');
        const result = await response.json();
        if (result.success) {
            displayConfigs(result.configs);
        }
    } catch (error) {
        console.error('加载配置失败:', error);
    }
}

function displayConfigs(configs) {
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
                applyConfig(config);
            }
        });
        const deleteBtn = div.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteConfig(config.id);
        });
        configList.appendChild(div);
    });
}

function applyConfig(config) {
    angleSlider.value = config.angle;
    lengthRatioSlider.value = config.lengthRatio;
    depthSlider.value = config.depth;
    windSlider.value = config.windStrength || 0;
    updateValues();
}

async function deleteConfig(id) {
    try {
        const response = await fetch(`http://localhost:3000/api/configs/${id}`, {
            method: 'DELETE'
        });
        const result = await response.json();
        if (result.success) {
            loadConfigs();
        }
    } catch (error) {
        console.error('删除配置失败:', error);
    }
}

saveConfigBtn.addEventListener('click', saveConfig);
saveScreenshotBtn.addEventListener('click', saveScreenshot);
loadConfigBtn.addEventListener('click', loadConfigs);

updateValues();
draw();
loadConfigs();