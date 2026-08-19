const express = require('express');
const cors = require('cors');               
const fs = require('node:fs/promises');    
const fsSync = require('node:fs');           
const path = require('node:path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data.json');
const LOG_FILE = path.join(__dirname, 'log.txt');

app.use(cors());        
app.use(express.json());



app.get('/data', async (req, res) => {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        res.json(JSON.parse(data));
    } catch (error) {
        if (error.code === 'ENOENT') return res.json([]);
        res.status(500).json({ error: 'Failed to read file' });
    }
});

app.post('/data', async (req, res) => {
    try {
        const newData = req.body;
        let existingData = [];
        try {
            const currentContent = await fs.readFile(DATA_FILE, 'utf8');
            existingData = JSON.parse(currentContent);
        } catch (err) {
            if (err.code !== 'ENOENT') throw err;
        }
        existingData.push(newData);
        await fs.writeFile(DATA_FILE, JSON.stringify(existingData, null, 2), 'utf8');
        res.status(201).json({ message: 'Data saved successfully!' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to write file' });
    }
});

app.post('/log/write', async (req, res) => {
    try {
        await fs.writeFile(LOG_FILE, `${req.body.message}\n`, 'utf8');
        res.json({ message: 'File written (overwritten)' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to write file' });
    }
});

app.post('/log/append', async (req, res) => {
    try {
        await fs.appendFile(LOG_FILE, `${req.body.message}\n`, 'utf8');
        res.json({ message: 'Line appended' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to append to file' });
    }
});

app.get('/log', async (req, res) => {
    try {
        const content = await fs.readFile(LOG_FILE, 'utf8');
        res.json({ content });
    } catch (error) {
        if (error.code === 'ENOENT') return res.json({ content: '' });
        res.status(500).json({ error: 'Failed to read file' });
    }
});

app.delete('/log', async (req, res) => {
    try {
        await fs.unlink(LOG_FILE);
        res.json({ message: 'File deleted' });
    } catch (error) {
        if (error.code === 'ENOENT') return res.status(404).json({ error: 'File does not exist' });
        res.status(500).json({ error: 'Failed to delete file' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
