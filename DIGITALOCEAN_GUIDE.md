# 🛠️ DigitalOcean Droplet Server & Operations Guide

This guide documents the server architecture, initial provisioning, SSH configuration, deployment workflow, process management, and automated maintenance schedules for migrating the **GoldSync Backend** to a DigitalOcean Droplet.

---

## 📌 Server Blueprint

| Component | Recommendation | Details |
| :--- | :--- | :--- |
| **OS Image** | Ubuntu 24.04 LTS x64 | Standard LTS release |
| **Droplet Size** | Basic (Shared CPU) - Regular SSD | $4/mo or $6/mo plan (1 GB RAM / 25 GB SSD) is sufficient |
| **Datacenter** | Choose closest to your target users | e.g., Bangalore (`blr1`), London (`lon1`), or New York (`nyc1`) |
| **Authentication** | SSH Keys | Add your newly generated public key (`spm.pub`) |

---

## 🔑 Initial Droplet Setup

### Step 1: Add SSH Key in DigitalOcean
1. Open the DigitalOcean Control Panel.
2. Go to **Settings** > **Security** > **SSH Keys** > **Add SSH Key**.
3. Copy the contents of your `spm.pub` file and paste it there:
   ```text
   ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIN0GTGGr7I0RBzVFiLmk2t3+8piU4iB/d0kI1HgyMqnc asus@Arfuz
   ```
4. Name the key (e.g., `spm-key-2026`) and save.

### Step 2: Log into the Server
Once the Droplet is created, copy its public IP address (referred to below as `<DROPLET_IP>`) and log in via your terminal:

```bash
ssh -i "C:\Users\ASUS\.ssh\spm" root@<DROPLET_IP>
```

---

## 🚀 Environment & Dependency Setup

Run the following commands inside your Droplet SSH terminal to prepare the environment:

### 1. Update OS and Install Node.js (Node 20 LTS)
```bash
# Update system repositories
sudo apt-get update && sudo apt-get upgrade -y

# Install Node.js v20 via NodeSource
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installations
node -v
npm -v
```

### 2. Install PM2 globally
```bash
sudo npm install -g pm2
```

### 3. Create Project Directory
```bash
mkdir -p /var/www/gold-silver-live-87
chown -R root:root /var/www/gold-silver-live-87
```

---

## 📂 Deploying the Code & Configuring env

### 1. Initialize environment file on the Droplet
Create the `.env` file directly on your Droplet:
```bash
nano /var/www/gold-silver-live-87/.env
```

Paste the following variables (replacing values if necessary):
```ini
PORT=3001
ALLOWED_ORIGINS=http://localhost:6066,http://localhost:5173,https://goldsync.vercel.app,https://goldspm.netlify.app
SCRAPE_URL_GOLD=https://www.livepriceofgold.com/usa-gold-price.html
SCRAPE_URL_SILVER=https://www.livepriceofgold.com/silver-price/us.html

# MongoDB Atlas Connection
MONGODB_URI=mongodb+srv://spm_db_user:07Y9rmcW8a1ZIZDv@spm.janotbj.mongodb.net/?appName=SPM

# JWT Secret for Admin Auth
JWT_SECRET=super_secret_spm_admin_key_2026

# Gmail alerts
GMAIL_USER=arfuzkhan@gmail.com
GMAIL_APP_PASSWORD=vfaq jknn dyde fijs
```
*(Press `Ctrl+O` then `Enter` to save, and `Ctrl+X` to exit nano)*.

---

## ⚙️ PM2 Configuration & Execution

Run these commands inside `/var/www/gold-silver-live-87/backend` once the code is uploaded via the Github Actions workflow:

```bash
# Check status
pm2 status

# Start backend
pm2 start proxy.js --name goldsync-backend

# Ensure it starts automatically on system reboot
pm2 startup
# (Run the command outputted by the screen if prompted, then save)
pm2 save
```

### PM2 Operations Cheat Sheet
| Command | Action |
| :--- | :--- |
| `pm2 status` | Check status of the running app (`goldsync-backend`) |
| `pm2 logs` | View live server output / logs |
| `pm2 restart goldsync-backend` | Restart the backend server |
| `pm2 stop goldsync-backend` | Stop the backend server |
| `pm2 flush` | Clear accumulated log files |

---

## 🔒 Nginx Reverse Proxy & SSL Setup

We will configure Nginx to route external requests on port `80` (HTTP) and `443` (HTTPS) to our Node.js app running internally on port `3001`.

### 1. Install Nginx
```bash
sudo apt-get install -y nginx
```

### 2. Configure Nginx Server Block
Create a new configuration file for GoldSync:
```bash
nano /etc/nginx/sites-available/goldsync
```

Paste the following configuration (replace `your-domain.com` with your actual domain or subdomain):
```nginx
server {
    listen 80;
    server_name your-domain.com; # e.g. api.goldsync.app or your IP address

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable the configuration and restart Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/goldsync /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t # Test configuration
sudo systemctl restart nginx
```

### 3. Setup SSL with Let's Encrypt (Certbot)
Ensure your domain is pointed to the Droplet IP in your DNS manager, then run:
```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```
Follow the interactive prompts to secure your API with automatic renewal.

---

## 🧹 Automated Weekly Maintenance

Droplets with 25GB disks can fill up over time. Set up a weekly cron job to clean up caches and PM2 logs.

Create the cleanup script:
```bash
nano /etc/cron.weekly/cleanup-disk
```

Paste the following content:
```bash
#!/bin/bash
echo "=== Disk Cleanup Started: $(date) ==="
pm2 flush
sudo apt-get clean
sudo apt-get autoremove -y
sudo journalctl --vacuum-time=2d
echo "=== Disk Cleanup Finished: $(date) ==="
```

Make the script executable:
```bash
chmod +x /etc/cron.weekly/cleanup-disk
```
