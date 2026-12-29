# Hostinger VPS deployment

This repository runs three Node.js services: the public Next.js site (`client`,
port 3000), the admin Next.js app (`admin`, port 3001), and the Express CMS API
(`server`, port 4000). Nginx is the public entry point; PM2 keeps the Node
processes running.

The sample configuration uses `thedssolution.com`. Replace these hostnames in
this guide, `deploy/nginx.conf.example`, and the environment files if your
production domain is different:

- Public site: `https://www.thedssolution.com`
- Admin: `https://admin.thedssolution.com`
- CMS API: `https://api.thedssolution.com`

## 1. Point DNS to the VPS

Create DNS A records for `thedssolution.com`, `www`, `admin`, and `api` pointing
to the VPS IPv4 address. Add matching AAAA records only if IPv6 is configured
and reachable on the VPS.

## 2. Install runtime and services

On an Ubuntu VPS, install Node.js 22.13 or newer, npm, Nginx, and PM2. Keep the
application under a non-root account, for example `/var/www/digital-solution`.
Clone the repository there and install each app's locked dependencies:

```sh
cd /var/www/digital-solution/server && npm ci --omit=dev
cd /var/www/digital-solution/client && npm ci
cd /var/www/digital-solution/admin && npm ci
```

The CMS API requires MongoDB. Configure `MONGODB_URI` to a reachable, access-
restricted MongoDB instance (a managed MongoDB service is suitable); do not
expose MongoDB publicly.

## 3. Configure production environment

Create `server/.env` from `server/.env.example`. Set at least:

- `MONGODB_URI`
- A unique `JWT_SECRET` of 32 or more characters
- `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD` for the first owner account
- `ADMIN_REGISTRATION_KEY`
- The production `ALLOWED_ORIGINS`, including the public and admin origins
- `SEO_SITE_URL=https://www.thedssolution.com`
- `NEXT_REVALIDATE_URL=https://www.thedssolution.com`
- `NEXT_REVALIDATE_SECRET` and `SEO_REVALIDATE_SECRET` to the same long random value
- `SEO_RENDERER_SECRET` to the same long random value in `server/.env` and
  `client/.env.production.local`

Add Cloudinary credentials if admin image uploads are needed. Add other
integration secrets only when those features are enabled. Keep all `.env` files
on the server; never commit them or copy them into a public directory.

Create `client/.env.production.local` with the server-only CMS URL and the
matching shared secrets. Because the Next.js and API processes share this VPS,
the private loopback address is suitable for server-to-server requests:

```dotenv
CMS_API_URL=http://127.0.0.1:4000/api
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
SEO_REVALIDATE_SECRET=the-same-value-as-server-NEXT_REVALIDATE_SECRET
SEO_RENDERER_SECRET=the-same-value-as-server-SEO_RENDERER_SECRET
```

Create `admin/.env.production.local`:

```dotenv
NEXT_PUBLIC_CMS_API_URL=https://api.thedssolution.com/api
NEXT_PUBLIC_CLIENT_SITE_URL=https://www.thedssolution.com
```

`NEXT_PUBLIC_*` values are compiled into the browser bundle, so set them before
building and rebuild after changing them. Do not put secret keys in
`NEXT_PUBLIC_*` variables.

## 4. Configure Nginx and HTTPS

Copy `deploy/nginx.conf.example` to `/etc/nginx/sites-available/digital-solution`,
enable it in `sites-enabled`, then validate and reload Nginx:

```sh
sudo ln -s /etc/nginx/sites-available/digital-solution /etc/nginx/sites-enabled/digital-solution
sudo nginx -t
sudo systemctl reload nginx
```

Allow inbound ports 80 and 443 in the Hostinger firewall and VPS firewall. Install
Certbot's Nginx plugin, then request certificates for all four hostnames:

```sh
sudo certbot --nginx -d thedssolution.com -d www.thedssolution.com \
  -d admin.thedssolution.com -d api.thedssolution.com
```

Choose the HTTPS redirect option when prompted.

## 5. Start the API, build, and start the web apps

The website's production build fetches CMS content while generating some pages.
Start the API first and confirm the public API URL works before building:

```sh
cd /var/www/digital-solution
pm2 start ecosystem.config.cjs --only digital-solution-api
curl https://api.thedssolution.com/api/health
```

After the API health check reports a connected database, build both Next.js apps:

```sh
cd /var/www/digital-solution/client && npm run build
cd /var/www/digital-solution/admin && npm run build
```

The client build copies `.next/static` and `public` into `.next/standalone`.
When deploying a prepared standalone bundle, upload the complete
`client/.next/standalone` directory so route-specific CSS and JavaScript assets
are included with the server.

Start the remaining services and configure PM2 to start on boot:

```sh
cd /var/www/digital-solution
pm2 start ecosystem.config.cjs --only digital-solution-web
pm2 start ecosystem.config.cjs --only digital-solution-admin
pm2 save
pm2 startup
```

Run the command printed by `pm2 startup`. Check `pm2 status` and `pm2 logs` if a
service does not start. Do not open ports 3000, 3001, or 4000 to the public
internet. Verify the public site, admin login, and API health endpoint; the
health response should show `"database":"connected"`.

## Updating a deployment

Pull the release and confirm the CMS API is healthy before rebuilding. Stop a
Next.js app before replacing its `.next` build: otherwise the running process can
serve HTML that references chunk files from the build that was just replaced.
This causes client-side `ChunkLoadError` failures. The website will be briefly
unavailable during the client build.

```sh
cd /var/www/digital-solution
git pull --ff-only
curl -fsS https://api.thedssolution.com/api/health
pm2 stop digital-solution-web

cd /var/www/digital-solution/client
npm ci
npm run build

cd /var/www/digital-solution
pm2 restart digital-solution-web --update-env
pm2 save
```

The build prepares `.next/standalone/.next/static` with the CSS and JavaScript
chunks referenced by the generated pages. For admin updates, use the same
stop-build-restart sequence with `digital-solution-admin`. If the client
`CMS_API_URL` changes, rebuild the client because static pages fetch CMS content
during the build. If environment variables that start with `NEXT_PUBLIC_`
change, rebuild the corresponding Next.js app before restarting PM2.
