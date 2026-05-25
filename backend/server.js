const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true }));

const DATA_DIR = path.join(__dirname, 'data');
const CONFIGS_FILE = path.join(DATA_DIR, 'configs.json');
const SCREENSHOTS_DIR = path.join(DATA_DIR, 'screenshots');
const SCREENSHOTS_META_FILE = path.join(DATA_DIR, 'screenshots_meta.json');

if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR);
}
if (!fs.existsSync(SCREENSHOTS_DIR)) {
    fs.mkdirSync(SCREENSHOTS_DIR);
}
if (!fs.existsSync(CONFIGS_FILE)) {
    fs.writeFileSync(CONFIGS_FILE, JSON.stringify([]));
}
if (!fs.existsSync(SCREENSHOTS_META_FILE)) {
    fs.writeFileSync(SCREENSHOTS_META_FILE, JSON.stringify([]));
}

app.get('/api/configs', (req, res) => {
    try {
        const configs = JSON.parse(fs.readFileSync(CONFIGS_FILE, 'utf8'));
        res.json({ success: true, configs });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
});

app.post('/api/configs', (req, res) => {
    try {
        const configs = JSON.parse(fs.readFileSync(CONFIGS_FILE, 'utf8'));
        const newConfig = {
            id: Date.now(),
            ...req.body,
            createdAt: new Date().toISOString()
        };
        configs.push(newConfig);
        fs.writeFileSync(CONFIGS_FILE, JSON.stringify(configs, null, 2));
        res.json({ success: true, config: newConfig });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
});

app.delete('/api/configs/:id', (req, res) => {
    try {
        let configs = JSON.parse(fs.readFileSync(CONFIGS_FILE, 'utf8'));
        configs = configs.filter(c => c.id !== parseInt(req.params.id));
        fs.writeFileSync(CONFIGS_FILE, JSON.stringify(configs, null, 2));
        res.json({ success: true });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
});

app.post('/api/screenshots', (req, res) => {
    try {
        const { image, name, params } = req.body;
        const base64Data = image.replace(/^data:image\/png;base64,/, '');
        const timestamp = Date.now();
        const fileName = `${name || 'screenshot'}-${timestamp}.png`;
        const filePath = path.join(SCREENSHOTS_DIR, fileName);
        
        fs.writeFileSync(filePath, base64Data, 'base64');
        
        const metaData = JSON.parse(fs.readFileSync(SCREENSHOTS_META_FILE, 'utf8'));
        metaData.push({
            id: timestamp,
            fileName,
            name,
            params: params || {},
            createdAt: new Date().toISOString()
        });
        fs.writeFileSync(SCREENSHOTS_META_FILE, JSON.stringify(metaData, null, 2));
        
        res.json({ success: true, fileName, id: timestamp });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
});

app.get('/api/screenshots', (req, res) => {
    try {
        const metaData = JSON.parse(fs.readFileSync(SCREENSHOTS_META_FILE, 'utf8'));
        const files = fs.readdirSync(SCREENSHOTS_DIR);
        res.json({ 
            success: true, 
            screenshots: files,
            metaData: metaData
        });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`服务器运行在 http://localhost:${PORT}`);
});