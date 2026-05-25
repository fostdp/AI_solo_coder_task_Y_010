class ModuleLoader {
    constructor() {
        this.loadedModules = new Map();
        this.loadingPromises = new Map();
    }

    async load(moduleName) {
        if (this.loadedModules.has(moduleName)) {
            return this.loadedModules.get(moduleName);
        }

        if (this.loadingPromises.has(moduleName)) {
            return this.loadingPromises.get(moduleName);
        }

        console.log(`📦 懒加载模块: ${moduleName}`);
        const startTime = performance.now();

        const promise = this.importModule(moduleName).then((module) => {
            const loadTime = performance.now() - startTime;
            console.log(`✅ 模块 ${moduleName} 加载完成，耗时: ${loadTime.toFixed(2)}ms`);
            this.loadedModules.set(moduleName, module);
            this.loadingPromises.delete(moduleName);
            return module;
        });

        this.loadingPromises.set(moduleName, promise);
        return promise;
    }

    async importModule(moduleName) {
        const moduleMap = {
            'eventbus': () => import('./EventBus.js'),
            'fractal': () => import('./FractalTree.js'),
            'wind': () => import('./WindSimulator.js'),
            'particles': () => import('./ParticleSystem.js'),
            'app': () => import('./app.js')
        };

        const importer = moduleMap[moduleName.toLowerCase()];
        if (!importer) {
            throw new Error(`未知模块: ${moduleName}`);
        }

        return importer();
    }

    async loadAll(modules, concurrent = true) {
        console.log(`🚀 开始加载 ${modules.length} 个模块 (并发: ${concurrent})`);
        
        if (concurrent) {
            return Promise.all(modules.map(m => this.load(m)));
        } else {
            const results = [];
            for (const m of modules) {
                results.push(await this.load(m));
            }
            return results;
        }
    }

    preload(modules) {
        console.log('⚡ 预加载模块:', modules);
        modules.forEach(m => {
            if (!this.loadedModules.has(m)) {
                this.load(m).catch(() => {});
            }
        });
    }

    isLoaded(moduleName) {
        return this.loadedModules.has(moduleName);
    }

    getLoadedModules() {
        return Array.from(this.loadedModules.keys());
    }
}

const moduleLoader = new ModuleLoader();

if (typeof window !== 'undefined') {
    window.moduleLoader = moduleLoader;
}

export default moduleLoader;
export { ModuleLoader };
