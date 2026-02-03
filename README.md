# mini-nestjs

Minimal Nest-like framework for learning core mechanics: IoC/DI, HTTP layer, params, pipes, guards, interceptors, filters, and modules.

## Run

```bash
npx ts-node src/app.ts
```

Server listens on port 3000.

## Test cases (curl)

### Basic route

```bash
curl http://localhost:3000/users/profile
```

Expected:
```json
{"ok":true,"from":"users/profile"}
```

### Params + query + pipes

```bash
curl "http://localhost:3000/users/profile/123?sort=asc"
```

Expected:
```json
{"id":123,"role":"user","sort":"asc"}
```

### Param pipe error (BadRequest)

```bash
curl "http://localhost:3000/users/profile/abc"
```

Expected:
```json
{"message":"Validation failed: not a number"}
```

### Global TrimPipe (query with spaces)

```bash
curl "http://localhost:3000/users/profile/123?sort=%20%20asc%20%20"
```

Expected:
```json
{"id":123,"role":"user","sort":"asc"}
```

### ZodValidationPipe on body

Valid:
```bash
curl -X GET "http://localhost:3000/users/echo" -H "Content-Type: application/json" -d '{"name":"John"}'
```

Expected:
```json
{"name":"John"}
```

Invalid:
```bash
curl -X GET "http://localhost:3000/users/echo" -H "Content-Type: application/json" -d '{"name":123}'
```

Expected:
```json
{"message":"Validation failed"}
```

### Guard + Interceptor (secured route)

Without API key:
```bash
curl "http://localhost:3000/users/secure"
```

Expected:
```json
{"message":"Forbidden"}
```

With API key:
```bash
curl "http://localhost:3000/users/secure" -H "x-api-key: secret"
```

Expected:
```json
{"data":{"ok":true,"secure":true},"intercepted":true}
```

### Filter example

```bash
curl "http://localhost:3000/users/boom"
```

Expected:
```json
{"message":"Boom handled by filter"}
```

### Module imports/exports (ReportsModule uses UserService)

```bash
curl "http://localhost:3000/reports/user/42"
```

Expected:
```json
{"report":"ok","user":{"id":42,"role":"user"}}
```
