const express = require('express');
const cors = require('cors');
const fs = require('fs').promises;
const path = require('path');
const axios = require('axios');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('frontend'));

// Data files
const ADDONS_FILE = path.join(__dirname, 'backend', 'data', 'addons.json');
const SETTINGS_FILE = path.join(__dirname, 'backend', 'data', 'settings.json');

// Helper function to read data
const readData = async (file) => {
    try {
        const data = await fs.readFile(file, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        if (error.code === 'ENOENT') {
            return []; // Return empty array if file doesn't exist
        }
        throw error;
    }
};

// Helper function to write data
const writeData = async (file, data) => {
    await fs.writeFile(file, JSON.stringify(data, null, 2), 'utf8');
};

// API routes
app.get('/api/streams/:id', async (req, res) => {
    try {
        const addons = await readData(ADDONS_FILE);
        const [imdbId, season, episode] = req.params.id.split(':');
        const type = season && episode ? 'series' : 'movie';

        const streamPromises = addons.map(async (addon) => {
            try {
                const manifest = (await axios.get(addon.url)).data;
                const streamResource = manifest.resources.find(resource => resource.name === 'stream');
                if (!streamResource) return [];

                const streamsUrl = `${addon.url.replace('/manifest.json', '')}${streamResource.idPrefixes ? `/${streamResource.idPrefixes[0]}` : ''}/stream/${type}/${imdbId}${type === 'series' ? `:${season}:${episode}` : ''}.json`;
                const response = await axios.get(streamsUrl);
                return response.data.streams || [];
            } catch (error) {
                console.error(`Error fetching from addon ${addon.name}:`, error.message);
                return [];
            }
        });

        const streams = (await Promise.all(streamPromises)).flat();
        res.json({ streams });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch streams' });
    }
});

app.get('/api/subtitles/:id', async (req, res) => {
    try {
        const addons = await readData(ADDONS_FILE);
        const [imdbId, season, episode] = req.params.id.split(':');
        const type = season && episode ? 'series' : 'movie';

        const subtitlePromises = addons.map(async (addon) => {
            try {
                const manifest = (await axios.get(addon.url)).data;
                const subtitleResource = manifest.resources.find(resource => resource.name === 'subtitles');
                if (!subtitleResource) return [];

                const subtitlesUrl = `${addon.url.replace('/manifest.json', '')}/subtitles/${type}/${imdbId}${type === 'series' ? `:${season}:${episode}` : ''}.json`;
                const response = await axios.get(subtitlesUrl);
                return response.data.subtitles || [];
            } catch (error) {
                console.error(`Error fetching from addon ${addon.name}:`, error.message);
                return [];
            }
        });

        const subtitles = (await Promise.all(subtitlePromises)).flat();
        res.json({ subtitles });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch subtitles' });
    }
});

// Admin panel routes
app.get('/api/addons', async (req, res) => {
    const addons = await readData(ADDONS_FILE);
    res.json(addons);
});

app.post('/api/addons', async (req, res) => {
    const addons = await readData(ADDONS_FILE);
    const newAddon = { id: Date.now().toString(), ...req.body };
    addons.push(newAddon);
    await writeData(ADDONS_FILE, addons);
    res.status(201).json(newAddon);
});

app.put('/api/addons/:id', async (req, res) => {
    const addons = await readData(ADDONS_FILE);
    const { id } = req.params;
    const updatedAddon = req.body;
    const index = addons.findIndex(addon => addon.id === id);
    if (index !== -1) {
        addons[index] = { ...addons[index], ...updatedAddon };
        await writeData(ADDONS_FILE, addons);
        res.json(addons[index]);
    } else {
        res.status(404).json({ error: 'Addon not found' });
    }
});

app.delete('/api/addons/:id', async (req, res) => {
    const addons = await readData(ADDONS_FILE);
    const { id } = req.params;
    const filteredAddons = addons.filter(addon => addon.id !== id);
    if (addons.length !== filteredAddons.length) {
        await writeData(ADDONS_FILE, filteredAddons);
        res.status(204).send();
    } else {
        res.status(404).json({ error: 'Addon not found' });
    }
});

app.get('/api/settings', async (req, res) => {
    const settings = await readData(SETTINGS_FILE);
    res.json(settings);
});

app.post('/api/settings', async (req, res) => {
    const newSettings = req.body;
    await writeData(SETTINGS_FILE, newSettings);
    res.json(newSettings);
});

app.get('/api/stats', (req, res) => {
    res.json({
        uptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
        cpuUsage: process.cpuUsage(),
        // more stats can be added here
    });
});


// Serve the admin panel
app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});


app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});