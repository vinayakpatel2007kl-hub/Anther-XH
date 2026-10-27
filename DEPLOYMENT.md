# Production Deployment Guide — AntherXH

> **Smart India Hackathon 2026 (Problem Statement 26063)**  
> Production hosting strategies: Single VPS with Docker & Docker Compose, and Hybrid Cloud (Vercel + Managed PostgreSQL with pgvector).

---

## 1. Production Deployment Strategy 1: Single VPS with Docker Compose

This strategy is ideal for institutional hosting (e.g., National Informatics Centre / MoES cloud servers or standard Linux VPS providers like Hetzner, DigitalOcean, or AWS EC2).

### Minimum Hardware Specifications
- **CPU**: 2 vCPUs (x86_64 or ARM64)
- **RAM**: 4 GB RAM (8 GB recommended for heavy vector indexing)
- **Disk**: 40 GB SSD / NVMe
- **OS**: Ubuntu 22.04 LTS or 24.04 LTS

### Step-by-Step Installation

1. **Install Docker & Docker Compose Plugin**:
   ```bash
   sudo apt-get update
   sudo apt-get install -y ca-certificates curl gnupg
   sudo install -m 0755 -d /etc/apt/keyrings
   curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
   sudo chmod a+r /etc/apt/keyrings/docker.gpg
   
   echo \
     "deb [arch="$(dpkg --print-architecture)" signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
     "$(. /etc/os-release && echo "$VERSION_CODENAME")" stable" | \
     sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
   
   sudo apt-get update
   sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
   ```

2. **Clone Repository & Configure Environment**:
   ```bash
   git clone https://github.com/your-org/antherxh.git /opt/antherxh
   cd /opt/antherxh
   cp .env.example .env
   ```

3. **Generate Production Secrets**:
   ```bash
   AUTH_KEY=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
   sed -i "s/your-32-byte-hex-secret-here-replace-with-openssl-rand-hex-32/$AUTH_KEY/g" .env
   ```
   Update `NEXTAUTH_URL` to your production domain:
   ```env
   NEXTAUTH_URL="https://polar.yourdomain.gov.in"
   ```

4. **Launch Application & Database**:
   ```bash
   docker compose up -d --build
   ```
   The container will automatically initialize PostgreSQL, run `prisma db push`, execute the demo seed, and start Next.js.

5. **Configure Reverse Proxy (Nginx) & SSL**:
   Install Nginx and Certbot:
   ```bash
   sudo apt-get install -y nginx certbot python3-certbot-nginx
   ```
   Create `/etc/nginx/sites-available/antherxh`:
   ```nginx
   server {
       server_name polar.yourdomain.gov.in;

       location / {
           proxy_pass http://127.0.0.1:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
           proxy_cache_bypass $http_upgrade;
           client_max_body_size 50M;
       }
   }
   ```
   Enable site and obtain SSL certificate:
   ```bash
   sudo ln -s /etc/nginx/sites-available/antherxh /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl reload nginx
   sudo certbot --nginx -d polar.yourdomain.gov.in
   ```

6. **Verify Health Endpoint**:
   ```bash
   curl -I https://polar.yourdomain.gov.in/api/health
   # Expected: HTTP/2 200 OK, {"status":"healthy"}
   ```

---

## 2. Production Deployment Strategy 2: Hybrid Cloud (Vercel + Managed PostgreSQL with pgvector)

This strategy provides global CDN edge caching for static assets while hosting the PostgreSQL database on a high-availability managed provider with `pgvector` support (e.g., Neon Serverless Postgres, Supabase, or AWS RDS Aurora).

### 1. Provision Managed PostgreSQL with pgvector
- Create a project on **Neon** (neon.tech) or **Supabase** (supabase.com).
- Ensure the `pgvector` extension is enabled:
  ```sql
  CREATE EXTENSION IF NOT EXISTS vector;
  ```
- Obtain the pooled connection string (`DATABASE_URL`).

### 2. Deploy to Vercel
1. Import the repository into the **Vercel Dashboard**.
2. Set Framework Preset to **Next.js**.
3. Configure the following Environment Variables in Vercel Project Settings:
   - `DATABASE_URL`: `postgresql://user:pass@host/dbname?sslmode=require`
   - `AUTH_SECRET`: `<32-byte-hex-generated-secret>`
   - `NEXTAUTH_SECRET`: `<32-byte-hex-generated-secret>`
   - `NEXTAUTH_URL`: `https://your-app.vercel.app` (or custom domain)
   - `GEMINI_API_KEY`: `<your-google-gemini-key>`
   - `NEXT_PUBLIC_APP_ENV`: `production`
   - `NEXT_PUBLIC_DATA_NOTE`: `Prototype built for Smart India Hackathon 2026 (PS 26063). Not an official NCPOR or Ministry of Earth Sciences website. All data is sample or simulated content.`
4. Trigger Initial Deployment.

### 3. Run Schema Migrations & Initial Seed
Run the migration and seed from your local development machine pointing to the managed database:
```bash
DATABASE_URL="postgresql://user:pass@host/dbname?sslmode=require" npx prisma db push
DATABASE_URL="postgresql://user:pass@host/dbname?sslmode=require" node scripts/seed-demo-stage5.js
```

---

## 3. Production Readiness Checklist

| Category | Requirement | Verified In AntherXH |
|:---|:---|:---:|
| **Security Headers** | Content-Security-Policy, HSTS, X-Frame-Options: DENY, X-Content-Type-Options: nosniff | ✅ |
| **Rate Limiting** | Sliding-window limiter on `/api/auth/*`, `/api/chat`, `/api/admin/ingest` | ✅ |
| **Input Validation** | Zod schema validation on every API route payload | ✅ |
| **File Upload Safety** | Magic bytes binary signature check + 50MB file size limit | ✅ |
| **Secret Management** | Randomly generated 32-byte hex secrets, no committed `.env` files | ✅ |
| **Health Monitoring** | Automated `/api/health` checking DB ping and memory metrics | ✅ |
| **Tamper Evidence** | Cryptographically chained SHA-256 audit log for ICSAC specimen governance | ✅ |
