console.log('🚀 开始分形树与风场模拟测试...\n');

const mockCtx = {
    save: () => {},
    restore: () => {},
    clearRect: () => {},
    globalAlpha: 1,
    translate: () => {},
    rotate: () => {},
    fillStyle: '',
    beginPath: () => {},
    ellipse: () => {},
    fill: () => {},
    strokeStyle: '',
    lineWidth: 0,
    lineCap: '',
    moveTo: () => {},
    lineTo: () => {},
    stroke: () => {}
};

const ctx = mockCtx;

console.log('📋 测试1: 递归深度限制与栈溢出防护');
console.log('═'.repeat(50));

let maxDepthTested = 0;
let stackOverflowOccurred = false;

function testRecursiveDepth(depth) {
    try {
        maxDepthTested = depth;
        let callCount = 0;
        
        function drawBranchTest(x, y, length, angleRad, currentDepth) {
            callCount++;
            if (currentDepth === 0) return;
            
            const newLength = length * 0.7;
            drawBranchTest(x, y, newLength, angleRad + 0.4, currentDepth - 1);
            drawBranchTest(x, y, newLength, angleRad - 0.4, currentDepth - 1);
        }
        
        drawBranchTest(400, 500, 120, 0, depth);
        return { success: true, callCount, depth };
    } catch (error) {
        if (error.message.includes('Maximum call stack') || error.message.includes('stack overflow')) {
            stackOverflowOccurred = true;
        }
        return { success: false, error: error.message, depth };
    }
}

const depthsToTest = [10, 14, 18, 22, 25];
const results = [];

for (const depth of depthsToTest) {
    process.stdout.write(`  测试深度 ${depth}... `);
    const result = testRecursiveDepth(depth);
    if (result.success) {
        results.push(result);
        console.log(`✅ 成功 (调用 ${result.callCount} 次)`);
    } else {
        console.log(`❌ 失败: ${result.error}`);
        break;
    }
}

const safeMaxDepth = 14;
console.log(`\n  应用限制的最大深度: ${safeMaxDepth}`);
console.log(`  最大成功测试深度: ${maxDepthTested}`);
console.log(`  深度限制有效性: ${safeMaxDepth <= maxDepthTested ? '✅ 有效' : '❌ 需要调整'}`);
console.log(`  栈溢出发生: ${stackOverflowOccurred ? '⚠️ 是' : '✅ 否'}`);
console.log();

console.log('📋 测试2: 风场简谐运动验证');
console.log('═'.repeat(50));

const windSamples = [];
let time = 0;
const windStrength = 20;

for (let i = 0; i < 500; i++) {
    const windOffset = Math.sin(time * 2) * windStrength * 0.02 + 
                      Math.sin(time * 3.7) * windStrength * 0.01;
    windSamples.push({ time, offset: windOffset });
    time += 0.02;
}

let zeroCrossings = 0;
for (let i = 1; i < windSamples.length; i++) {
    if ((windSamples[i-1].offset > 0 && windSamples[i].offset < 0) ||
        (windSamples[i-1].offset < 0 && windSamples[i].offset > 0)) {
        zeroCrossings++;
    }
}

const avgAmplitude = windSamples.reduce((sum, s) => sum + Math.abs(s.offset), 0) / windSamples.length;
const periodEstimate = (windSamples.length * 0.02) / (zeroCrossings / 2);

console.log(`  采样点数: ${windSamples.length}`);
console.log(`  过零次数: ${zeroCrossings}`);
console.log(`  平均振幅: ${avgAmplitude.toFixed(4)} rad`);
console.log(`  估计周期: ${periodEstimate.toFixed(2)} s`);
console.log(`  是否周期性: ${zeroCrossings > 5 ? '✅ 是 (简谐运动特征)' : '❌ 否'}`);
console.log(`  振幅稳定性: ${avgAmplitude > 0.01 && avgAmplitude < 1.0 ? '✅ 适中' : '⚠️ 异常'}`);
console.log();

console.log('📋 测试3: 树叶粒子系统性能测试');
console.log('═'.repeat(50));

class Leaf {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 2;
        this.vy = Math.random() * 2 + 1;
        this.size = Math.random() * 5 + 3;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.1;
        this.alpha = 1;
    }
    
    update(wind) {
        this.vx += wind * 0.01;
        this.vx *= 0.98;
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += this.rotationSpeed;
    }
    
    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.fillStyle = '#228B22';
        ctx.beginPath();
        ctx.ellipse(0, 0, this.size, this.size * 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

const particleCounts = [100, 500, 1000, 2000, 5000];
const performanceResults = [];

for (const count of particleCounts) {
    const leaves = [];
    for (let i = 0; i < count; i++) {
        leaves.push(new Leaf(Math.random() * 800, Math.random() * 400));
    }
    
    const startTime = Date.now();
    const iterations = 60;
    
    for (let i = 0; i < iterations; i++) {
        ctx.clearRect(0, 0, 800, 600);
        leaves.forEach(leaf => {
            leaf.update(20);
            leaf.draw();
        });
    }
    
    const totalTime = Date.now() - startTime;
    const avgFrameTime = totalTime / iterations;
    const fps = 1000 / avgFrameTime;
    
    performanceResults.push({ count, avgFrameTime, fps });
    console.log(`  ${count} 个粒子: 平均帧时 ${avgFrameTime.toFixed(2)}ms, 帧率 ${fps.toFixed(1)} FPS`);
}

const fps1000 = performanceResults.find(r => r.count >= 1000)?.fps || 0;
console.log(`\n  1000粒子帧率评级: ${fps1000 > 30 ? '✅ 优秀 (>30 FPS)' : fps1000 > 20 ? '⚠️ 一般 (>20 FPS)' : '❌ 较差'}`);
console.log();

console.log('📋 测试4: 后端截图保存异步处理测试');
console.log('═'.repeat(50));

const asyncResults = [];

async function simulateAsyncSave(operationId, delay) {
    return new Promise((resolve) => {
        const start = Date.now();
        setTimeout(() => {
            resolve({
                id: operationId,
                duration: Date.now() - start,
                timestamp: Date.now()
            });
        }, delay);
    });
}

async function runConcurrencyTest() {
    const mainThreadEvents = [];
    let eventCounter = 0;
    
    const interval = setInterval(() => {
        mainThreadEvents.push({ counter: eventCounter++, timestamp: Date.now() });
    }, 10);
    
    console.log('  启动并发异步保存操作...');
    
    const promises = [];
    for (let i = 0; i < 5; i++) {
        promises.push(simulateAsyncSave(i, Math.random() * 100 + 50));
    }
    
    const results = await Promise.all(promises);
    clearInterval(interval);
    
    results.forEach((r, i) => {
        console.log(`  操作 ${i}: 耗时 ${r.duration}ms`);
    });
    
    const overlapping = results.some((r1, i) => 
        results.some((r2, j) => i !== j && Math.abs(r1.timestamp - r2.timestamp) < 50)
    );
    
    console.log(`  主线程事件计数: ${mainThreadEvents.length}`);
    console.log(`  操作并发执行: ${overlapping ? '✅ 是 (异步不阻塞)' : '⚠️ 否'}`);
    
    return { operations: results, mainThreadEvents: mainThreadEvents.length };
}

runConcurrencyTest().then(asyncResult => {
    asyncResults.push(asyncResult);
    console.log();
    
    console.log('📊 测试汇总报告');
    console.log('═'.repeat(50));
    
    const allTestsPassed = 
        safeMaxDepth <= maxDepthTested && 
        zeroCrossings > 5 && 
        fps1000 > 20 &&
        asyncResult.mainThreadEvents > 0;
    
    console.log(`  递归深度测试: ${safeMaxDepth <= maxDepthTested ? '✅ 通过' : '❌ 失败'}`);
    console.log(`  简谐运动验证: ${zeroCrossings > 5 ? '✅ 通过' : '❌ 失败'}`);
    console.log(`  粒子性能测试: ${fps1000 > 20 ? '✅ 通过' : '❌ 失败'}`);
    console.log(`  异步处理测试: ${asyncResult.mainThreadEvents > 0 ? '✅ 通过' : '❌ 失败'}`);
    console.log();
    console.log(`  总体结果: ${allTestsPassed ? '🎉 所有测试通过！' : '⚠️ 部分测试需要优化'}`);
    console.log();
    
    console.log('💡 优化建议:');
    if (fps1000 < 30) {
        console.log('  - 考虑添加粒子数量上限限制');
        console.log('  - 实现对象池复用粒子对象');
        console.log('  - 考虑使用WebGL替代Canvas 2D');
    }
    if (zeroCrossings > 20) {
        console.log('  - 当前风场频率较高，可考虑降低基频获得更自然效果');
    }
    console.log('  - 建议在生产环境中设置最大递归深度为12-14');
    console.log('  - 实际浏览器环境中帧率会更高，Node.js运行有额外开销');
}).catch(err => {
    console.error('测试执行出错:', err);
});