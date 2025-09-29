document.addEventListener('DOMContentLoaded', () => {
    const app = document.getElementById('app');
    const API_URL = '/api';

    const routes = {
        '#dashboard': { title: 'Dashboard', render: renderDashboard },
        '#addons': { title: 'Addons Manager', render: renderAddons },
        '#settings': { title: 'Settings', render: renderSettings },
        '#docs': { title: 'Documentation', render: renderDocs }
    };

    function router() {
        const path = window.location.hash || '#dashboard';
        const route = routes[path];
        if (route) {
            document.title = route.title;
            app.innerHTML = '';
            route.render(app);
        }
    }

    async function renderDashboard(container) {
        const stats = await (await fetch(`${API_URL}/stats`)).json();
        const uptime = (stats.uptime / 3600).toFixed(2);
        const memory = (stats.memoryUsage.rss / 1024 / 1024).toFixed(2);

        container.innerHTML = `
            <div class="page active">
                <h1>Dashboard</h1>
                <div class="card">
                    <h2>Server Status</h2>
                    <p><strong>Uptime:</strong> ${uptime} hours</p>
                    <p><strong>Memory Usage:</strong> ${memory} MB</p>
                </div>
            </div>
        `;
    }

    async function renderAddons(container) {
        container.innerHTML = `
            <div class="page active">
                <h1>Addons Manager</h1>
                <div class="card">
                    <h2>Add New Addon</h2>
                    <form id="add-addon-form">
                        <input type="text" id="addon-name" placeholder="Addon Name" required>
                        <input type="url" id="addon-url" placeholder="Addon URL" required>
                        <button type="submit">Add Addon</button>
                    </form>
                </div>
                <div class="card">
                    <h2>Current Addons</h2>
                    <ul id="addons-list"></ul>
                </div>
            </div>
        `;

        const addonsList = document.getElementById('addons-list');
        const addons = await (await fetch(`${API_URL}/addons`)).json();
        addons.forEach(addon => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${addon.name} - ${addon.url}</span>
                <button onclick="deleteAddon('${addon.id}')">Delete</button>
            `;
            addonsList.appendChild(li);
        });

        document.getElementById('add-addon-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('addon-name').value;
            const url = document.getElementById('addon-url').value;
            await fetch(`${API_URL}/addons`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, url })
            });
            router(); // Re-render the page
        });
    }

    async function renderSettings(container) {
        const settings = await (await fetch(`${API_URL}/settings`)).json();
        const allowedDomains = settings.cors.allowedDomains.join(', ');

        container.innerHTML = `
            <div class="page active">
                <h1>Settings</h1>
                <div class="card">
                    <h2>CORS Settings</h2>
                    <form id="settings-form">
                        <label for="allowed-domains">Allowed Domains (comma-separated)</label>
                        <input type="text" id="allowed-domains" value="${allowedDomains}">
                        <button type="submit">Save Settings</button>
                    </form>
                </div>
            </div>
        `;

        document.getElementById('settings-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const domains = document.getElementById('allowed-domains').value.split(',').map(d => d.trim());
            await fetch(`${API_URL}/settings`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ cors: { allowedDomains: domains } })
            });
            alert('Settings saved!');
        });
    }

    function renderDocs(container) {
        container.innerHTML = `
            <div class="page active">
                <h1>Documentation</h1>
                <div class="card">
                    <h2>API Endpoints</h2>
                    <p><strong>GET /api/streams/:id</strong> - Get streaming links.</p>
                    <p><strong>GET /api/subtitles/:id</strong> - Get subtitles.</p>
                    <p>Replace <code>:id</code> with the IMDB ID (e.g., <code>tt0816692</code> for a movie, or <code>tt0944947:1:1</code> for a series).</p>
                </div>
            </div>
        `;
    }

    window.deleteAddon = async (id) => {
        if (confirm('Are you sure you want to delete this addon?')) {
            await fetch(`${API_URL}/addons/${id}`, { method: 'DELETE' });
            router();
        }
    };

    window.addEventListener('hashchange', router);
    router(); // Initial call
});