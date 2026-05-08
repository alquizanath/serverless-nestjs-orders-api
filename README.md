# NestJS Serverless Orders API

Production-shaped practice API using NestJS, AWS Lambda, API Gateway, and Serverless Framework.

This project is intentionally simple and cost-safe for AWS Lambda practice:

- One Lambda monolith
- API Gateway HTTP routes
- JWT auth
- Customer-only order CRUD
- In-memory users/orders
- `reservedConcurrency: 2` to cap practice concurrency
- No RDS, NAT Gateway, EC2, provisioned concurrency, custom domain, or paid database

> Important: In-memory storage is for practice only. Users and orders can disappear when the Lambda container is recycled or when another Lambda instance handles the request. For real production, use DynamoDB, RDS/Postgres, MongoDB, or another durable database.

---

## Architecture

```txt
Client / Postman / Browser
  ↓
API Gateway
  ↓
Lambda handler: dist/lambda.handler
  ↓
serverlessExpress()
  ↓
NestJS AppModule
  ↓
Controllers / Services
```

Local serverless URL:

```txt
http://localhost:3000/dev
```

AWS deployed URL will look like:

```txt
https://xxxxx.execute-api.ap-southeast-1.amazonaws.com/dev
```

AWS Lambda does not listen on port `3000`. Port `3000` is only used by `serverless-offline` locally or by `main.ts` when running the normal NestJS server.

---

## Routes

### Public

```txt
GET  /health
POST /auth/register
POST /auth/login
```

### Protected customer routes

Requires:

```txt
Authorization: Bearer <accessToken>
```

```txt
GET    /orders
GET    /orders/:id
POST   /orders
PATCH  /orders/:id
DELETE /orders/:id
```

---

## Setup

Install dependencies:

```bash
npm install
```

Create local env file:

```bash
cp .env.example .env
```

Update `.env` if needed:

```env
NODE_ENV=development
APP_NAME=nest-orders-serverless-api

JWT_SECRET=nath-secret
JWT_EXPIRES_IN=1h

DEMO_CUSTOMER_EMAIL=nath@example.com
DEMO_CUSTOMER_PASSWORD=Password123!
```

---

## Run locally as normal NestJS

```bash
npm run start:dev
```

URL:

```txt
http://localhost:3000/health
```

---

## Run locally as Lambda/API Gateway emulator

```bash
npm run serverless:offline
```

URL:

```txt
http://localhost:3000/dev/health
```

---

## Test flow

### 1. Health

```bash
curl http://localhost:3000/dev/health
```

### 2. Login demo customer

```bash
curl -X POST http://localhost:3000/dev/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"nath@example.com","password":"Password123!"}'
```

Copy the `accessToken`.

### 3. Create order

```bash
curl -X POST http://localhost:3000/dev/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{"itemName":"Keyboard","quantity":1}'
```

### 4. Get orders

```bash
curl http://localhost:3000/dev/orders \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### 5. Register another customer

```bash
curl -X POST http://localhost:3000/dev/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Nathaniel","email":"nath@example.com","password":"Password123!"}'
```

---

## Deploy to AWS dev

Before deploying:

1. Make sure AWS CLI credentials are configured.
2. Set AWS Budget alerts, for example `$1`, `$5`, and `$10`.
3. Use only this stack first. Do not create RDS, NAT Gateway, provisioned concurrency, custom domains, or VPC resources yet.

Deploy:

```bash
npm run deploy:dev
```

Remove after practice:

```bash
npm run remove:dev
```

---

## Cost-safe practice notes

This project is safer for a small practice budget because it uses only:

```txt
Lambda
API Gateway
CloudWatch Logs
Serverless deployment bucket/resources
```

It does not use:

```txt
RDS
NAT Gateway
EC2
ECS/Fargate
Provisioned Concurrency
Custom Domain
API Gateway Cache
```

Still, AWS billing is usage-based. Always set budget alerts and remove the stack after testing.

---

## Production upgrade path

For real production, replace in-memory storage with durable storage:

```txt
Auth/users  → DynamoDB or Postgres/RDS
Orders      → DynamoDB or Postgres/RDS
JWT secrets → AWS Secrets Manager or SSM Parameter Store
Logs        → CloudWatch alarms and structured logs
Rate limits → API Gateway throttling or WAF
Workers     → SQS + separate worker Lambda
```
