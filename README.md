# Stremio Proxy Server

This project is a proxy backend server designed to work with Stremio addons. It acts as an intermediary between a frontend application (like a React/TypeScript app) and various Stremio addons, fetching streaming links and subtitles for a given media ID.

The server also includes a simple web dashboard for monitoring, managing addons, and configuring settings.

## Features

- **Proxy for Stremio Addons**: Fetches streams and subtitles from multiple addons.
- **Web Dashboard**: A simple, user-friendly interface to manage and monitor the server.
- **Real-time Monitoring**: View server uptime, memory usage, and other stats.
- **Addon Management**: Easily add, edit, or delete Stremio addons.
- **CORS Configuration**: Manage allowed domains for cross-origin requests.
- **API Documentation**: Built-in documentation for the API endpoints.

## Tech Stack

- **Backend**: Node.js, Express.js
- **Frontend**: HTML, CSS, JavaScript (no framework)
- **Data Storage**: JSON files for addons and settings

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v14 or higher)
- [npm](https://www.npmjs.com/) (or [Yarn](https://yarnpkg.com/))

### Local Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/stremio-proxy-server.git
   cd stremio-proxy-server
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run the server:**
   ```bash
   npm start
   ```
   The server will be running at `http://localhost:3000`.

4. **Access the dashboard:**
   Open your browser and navigate to `http://localhost:3000/dashboard`.

### Development with Nodemon

For development, you can use `nodemon` to automatically restart the server on file changes:
```bash
npm run dev
```

## API Documentation

The server provides the following API endpoints:

- **`GET /api/streams/:id`**: Fetches streaming links for a given media ID.
  - `:id` can be an IMDB ID for a movie (e.g., `tt0816692`) or a series (e.g., `tt0944947:1:1` for Season 1, Episode 1).

- **`GET /api/subtitles/:id`**: Fetches subtitles for a given media ID.

### Example Request

```
GET http://localhost:3000/api/streams/tt0816692
```

### Example Response

```json
{
  "streams": [
    {
      "name": "Example Stream",
      "title": "1080p - BluRay",
      "url": "magnet:?xt=urn:btih:..."
    }
  ]
}
```

## Deployment

This application is designed to be easily deployed on various hosting services like Heroku, Render, or a VPS.

### On a VPS (e.g., DigitalOcean, Linode)

1. **Clone the repository** on your server.
2. **Install dependencies** with `npm install`.
3. **Use a process manager** like [PM2](https://pm2.keymetrics.io/) to keep the server running in the background:
   ```bash
   npm install -g pm2
   pm2 start server.js --name "stremio-proxy"
   ```
4. **Set up a reverse proxy** (like Nginx or Apache) to forward requests from port 80/443 to the application's port (3000).

### On Render

1. **Fork this repository** to your GitHub account.
2. **Create a new "Web Service"** on Render and connect your forked repository.
3. **Set the build command** to `npm install`.
4. **Set the start command** to `npm start`.
5. Render will automatically deploy your application.

---

This README provides a solid foundation for anyone looking to use or contribute to the project.