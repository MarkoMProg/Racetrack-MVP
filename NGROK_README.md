## Exposing Your App with ngrok (Frontend Only, Docker)

If you want to share your app with others or access it from outside your local network, you can use [ngrok](https://ngrok.com/) to expose the frontend.

### 1. **Install ngrok**
Download from [ngrok.com](https://ngrok.com/download) and install.

### 2. **Start Docker**
```bash
docker-compose up --build -d
```

### 3. **Expose the Frontend with ngrok**
```bash
ngrok http 80
```
- ngrok will give you a public HTTPS URL (e.g., `https://abc123.ngrok-free.app`)
- Share this URL with anyone who needs to access your app

### 4. **How it works**
- All API requests from the frontend are automatically proxied to the backend by Nginx (see `nginx.conf`)
- You do **not** need to run ngrok on the backend port

### 5. **Troubleshooting**
- If you see a 502 error, make sure Docker is running and the frontend is healthy
- If you change code, you may need to rebuild Docker containers:
  ```bash
  docker-compose down
  docker-compose up --build -d
  ```

---

**That’s it!** You only need to run `ngrok http 80` when using Docker with your current setup.