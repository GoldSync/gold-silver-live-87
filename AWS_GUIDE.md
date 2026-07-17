# 🛠️ AWS EC2 Server & Operations Guide

This guide documents the server architecture, SSH access instructions, process management, and automated maintenance schedules for **GoldSync / Swiss Precious Metals**.

---

## 📌 Server Identity

| Parameter | Value | Details |
| :--- | :--- | :--- |
| **Instance ID** | `i-0350834cc64ff4adc` | AWS EC2 Instance ID |
| **Public IP** | `34.237.206.216` | Active Public IPv4 |
| **Public DNS** | `ec2-34-237-206-216.compute-1.amazonaws.com` | AWS EC2 Hostname |
| **Domain** | `goldapi.skafold.app` | Pointed to Public IP |
| **OS / User** | `ubuntu` | Ubuntu 24.04 LTS |
| **AWS Region** | `us-east-1` (N. Virginia) | AWS Hosting Datacenter |

---

## 🔑 SSH Login Method

To connect to the backend server via your local computer terminal (Command Prompt, PowerShell, or Git Bash), run:

```bash
ssh -i "C:\Users\ASUS\Downloads\goldsync.pem" ubuntu@ec2-34-237-206-216.compute-1.amazonaws.com
```

> [!NOTE]
> Ensure that the private key `goldsync.pem` exists in your `Downloads` directory. On Windows, if you ever face a "Bad permissions / unprotected private key" error, you can restrict permissions via PowerShell or copy it to a secure directory.

---

## 🚀 Live Process Management (PM2)

The live scraping and API backend runs under **PM2** process management. Once logged in via SSH, use these commands to manage it:

| Command | Action |
| :--- | :--- |
| `pm2 status` | Check status of the running app (`goldsync-backend`) |
| `pm2 logs` | View live server output / scraper logs |
| `pm2 restart goldsync-backend` | Force restart the scraper backend |
| `pm2 flush` | Clear accumulated log files |

---

## 🧹 Disk Space & Auto-Maintenance

The EC2 instance runs on a **7 GB storage disk** which can easily fill up due to Ubuntu system updates, Snaps, and PM2 logs.

### 1. Automated Weekly Cleanup
We installed a weekly cron job at `/etc/cron.weekly/cleanup-disk`. Once a week, the system will automatically:
1. Clear system logs older than 2 days (`journalctl`)
2. Clear PM2 log files (`pm2 flush`)
3. Clear `apt` download cache (`apt-get clean`)
4. Purge deactivated historical Snap package revisions

### 2. Manual Space Emergency commands
If you ever need to manually free up storage space, run these inside the SSH terminal:
```bash
# Force cleanup of PM2 logs
pm2 flush

# Clean up OS package installer archives
sudo apt-get clean
sudo apt-get autoremove -y

# Clean system journals older than 1 day
sudo journalctl --vacuum-time=1d
```
