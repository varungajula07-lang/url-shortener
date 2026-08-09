# 🚀 SnapURL - Full-Stack URL Shortener & Analytics Dashboard

A modern, full-stack URL shortener application built with **Express.js (Node.js)**, **SQLite**, and a responsive glassmorphism frontend interface.

---

## 🌟 Features

- ✂️ **Instant URL Shortening**: Convert long URLs into concise short codes or custom aliases.
- 🗄️ **SQLite Database**: File-based database (`urls.db`) mapping short codes, destination URLs, click metrics, creation dates, and last access timestamps.
- ⚡ **HTTP 302 Redirection**: Instant redirection from `/:code` to the original long URL with automatic click tracking.
- 📊 **Real-time Analytics**: Interactive dashboard displaying total links created, total clicks recorded, top-performing link, and searchable links table.
- 📱 **QR Code Generation**: Generate QR codes for any shortened link with one click.
- 📋 **Copy to Clipboard**: Quick copy buttons with visual toast feedback.
- 🚫 **Custom 404 Error Page**: User-friendly page for missing or expired short codes.

---

## 🚀 Live Public Deployment & Tunnel

Your app is currently accessible live over the internet via secure HTTPS:

🔗 **Public Live Tunnel:** `https://petite-baths-switch.loca.lt`

---

## ☁️ How to Deploy to Cloud Platforms

### Option 1: Deploy to Render.com (Recommended - Free)

1. Push this project code to a GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/url-shortener.git
   git push -u origin main
   ```
2. Go to [Render Dashboard](https://dashboard.render.com/) and click **New +** -> **Web Service**.
3. Connect your GitHub repository.
4. Select **Node** environment.
5. Render will automatically detect [`render.yaml`](file:///C:/Users/G%20Varsha/.gemini/antigravity/scratch/url-shortener/render.yaml) or set:
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
6. Click **Create Web Service**. Your app will be deployed with a free `https://snapurl-shortener.onrender.com` URL!

---

### Option 2: Deploy using Docker

Build and run the container locally or on any cloud server (AWS, GCP, Azure, DigitalOcean):

```bash
# Build Docker image
docker build -t snapurl-shortener .

# Run Docker container
docker run -p 3000:3000 -d snapurl-shortener
```

---

## 💻 Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the Express server:
   ```bash
   npm start
   ```
3. Open your browser:
   ```
   http://localhost:3000
   ```

---

## 🛠️ Tech Stack

- **Backend:** Node.js, Express.js, Cors
- **Database:** SQLite (`sqlite3`)
- **Frontend:** HTML5, Vanilla CSS (Glassmorphism & CSS Grid), JavaScript (ES6+ Fetch API)
- **Deployment Tools:** Docker, Render config, Localtunnel
