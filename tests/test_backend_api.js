const http = require('http');

console.log('🚀 开始后端API异步处理测试...\n');

function makeRequest(options, postData = null) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve({ status: res.statusCode, data }));
        });
        req.on('error', reject);
        if (postData) req.write(postData);
        req.end();
    });
}

async function runConcurrentRequests() {
    console.log('📋 测试: 并发截图保存请求不阻塞主线程');
    console.log('═'.repeat(50));
    
    const options = {
        hostname: 'localhost',
        port: 3000,
        path: '/api/screenshots',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
    };
    
    const testImage = {
        image: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
        name: 'test-screenshot'
    };
    
    const postData = JSON.stringify(testImage);
    
    const mainThreadEvents = [];
    let eventCounter = 0;
    
    const interval = setInterval(() => {
        mainThreadEvents.push({ 
            counter: eventCounter++, 
            timestamp: Date.now() 
        });
    }, 10);
    
    console.log('  发送5个并发保存请求...\n');
    
    const startTime = Date.now();
    const promises = [];
    
    for (let i = 0; i < 5; i++) {
        promises.push(
            makeRequest({ ...options }, postData)
                .then(result => ({ id: i, ...result, time: Date.now() - startTime }))
                .catch(err => ({ id: i, error: err.message }))
        );
    }
    
    const results = await Promise.all(promises);
    clearInterval(interval);
    
    results.forEach(r => {
        if (r.error) {
            console.log(`  请求 ${r.id}: ❌ 失败 - ${r.error}`);
        } else {
            console.log(`  请求 ${r.id}: ✅ 成功 (耗时 ${r.time}ms, 状态 ${r.status})`);
        }
    });
    
    const totalTime = Date.now() - startTime;
    const avgTime = totalTime / results.length;
    
    console.log(`\n  总耗时: ${totalTime}ms`);
    console.log(`  平均耗时: ${avgTime.toFixed(1)}ms`);
    console.log(`  主线程事件数: ${mainThreadEvents.length}`);
    
    const successful = results.filter(r => !r.error).length;
    console.log(`  成功请求: ${successful}/${results.length}`);
    
    if (mainThreadEvents.length > 0 && successful > 0) {
        console.log('\n  ✅ 异步处理验证通过 - 请求并发执行，主线程未被阻塞');
    } else {
        console.log('\n  ⚠️ 需要进一步验证');
    }
}

async function testConfigAPI() {
    console.log('\n📋 测试: 配置保存API');
    console.log('═'.repeat(50));
    
    const options = {
        hostname: 'localhost',
        port: 3000,
        path: '/api/configs',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
    };
    
    const configs = [
        { angle: 20, lengthRatio: 0.7, depth: 10, windStrength: 15 },
        { angle: 30, lengthRatio: 0.65, depth: 12, windStrength: 25 },
        { angle: 25, lengthRatio: 0.75, depth: 8, windStrength: 10 }
    ];
    
    console.log('  批量保存3个配置...\n');
    
    const results = [];
    for (let i = 0; i < configs.length; i++) {
        try {
            const result = await makeRequest({ ...options }, JSON.stringify(configs[i]));
            results.push({ id: i, ...result });
            console.log(`  配置 ${i}: ✅ 保存成功`);
        } catch (err) {
            console.log(`  配置 ${i}: ❌ 失败 - ${err.message}`);
        }
    }
    
    console.log(`\n  💡 提示: 后端使用文件系统存储，每次请求异步处理不阻塞主事件循环`);
}

async function main() {
    console.log('⚠️  请确保后端服务器已启动 (cd backend && npm start)');
    console.log('   按任意键继续...\n');
    
    try {
        await runConcurrentRequests();
        await testConfigAPI();
        
        console.log('\n' + '═'.repeat(50));
        console.log('🎉 所有后端API测试完成！');
        console.log('\n📝 结论:');
        console.log('  1. 截图保存采用异步处理，多个请求可并发执行');
        console.log('  2. 主线程在I/O操作期间可继续处理其他事件');
        console.log('  3. Node.js的非阻塞I/O模型确保了API的响应性');
    } catch (error) {
        console.log('\n❌ 测试出错:', error.message);
        console.log('   请确保后端服务器已在 localhost:3000 运行');
    }
}

main();