# Digital Solution

The Digital Solution is a digital marketing and web services platform. This
repository contains the public website, its content-management admin app, and
the API that connects them.

## Repository layout

| Directory or file | Purpose |
| --- | --- |
| [`client/`](client/) | Public website built with Next.js, React, and Tailwind CSS |
| [`admin/`](admin/) | Admin dashboard built with Next.js |
| [`server/`](server/) | CMS API built with Express and MongoDB |
| [`deploy/nginx.conf.example`](deploy/nginx.conf.example) | Nginx reverse-proxy example for the VPS |
| [`ecosystem.config.cjs`](ecosystem.config.cjs) | PM2 configuration for all three apps |
| [`HOSTINGER-VPS.md`](HOSTINGER-VPS.md) | Hostinger VPS deployment instructions |

Each app has its own `package.json`, lockfile, and environment configuration.

## Requirements

- Node.js 22.13 or newer and npm
- MongoDB, either managed or installed and secured on your server
- Cloudinary credentials if admin image uploads are required

## Run locally

Install dependencies and configure each app separately. Copy the relevant
`.env.example` to `.env` (or `.env.local` for a Next.js app) and provide the
required values. Do not commit environment files or production secrets.

### 1. Start the CMS API

Set `MONGODB_URI`, a `JWT_SECRET` of at least 32 characters, and the initial
admin credentials in `server/.env`.

```sh
cd server
npm ci
npm run dev
```

The API listens on `http://localhost:4000`. Its health endpoint is
`http://localhost:4000/api/health`.

### 2. Start the public website

Set `NEXT_PUBLIC_CMS_API_URL=http://localhost:4000/api` in `client/.env.local`.

```sh
cd client
npm ci
npm run dev
```

The website is available at `http://localhost:3000`.

### 3. Start the admin app

Set `NEXT_PUBLIC_CMS_API_URL=http://localhost:4000/api` in `admin/.env.local`.

```sh
cd admin
npm ci
npm run dev
```

The admin app is available at `http://localhost:3001`.

## Production builds

Build the website and admin app from their respective directories. The website
uses CMS content during its production build, so make sure the configured CMS
API is reachable first.

```sh
cd client
npm ci
npm run build

cd ../admin
npm ci
npm run build
```

The API runs directly on Node.js and does not have a separate build step.

## Deploy to a Hostinger VPS

See the [Hostinger VPS deployment guide](HOSTINGER-VPS.md) for DNS, environment
variables, MongoDB, Nginx, HTTPS, PM2, and release steps. The sample
configuration uses `thedssolution.com`; update the sample hostnames and
environment values if you deploy to a different domain.

## Environment and security

- Use the `.env.example` files as templates; never commit `.env` files.
- Keep database credentials, JWT secrets, API keys, and signing secrets on the
  server. Do not use the `NEXT_PUBLIC_` prefix for secrets.
- Set the production CMS URL in both Next.js apps before building. Next.js
  includes `NEXT_PUBLIC_*` values in the browser bundle.
- Configure the API's `ALLOWED_ORIGINS` for the public website and admin
  origins.
