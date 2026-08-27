# Risks -Fix

## 1. Rate limit

- Signin and Signup endpoint (`POST /api/user`): 20 requests per 5 minutes

Exceeding the limit returns `Too many attempts,try again later`

## 2. Request size limit

- JSON body: maximum 50kb

## 3. CORS restriction

- This API only accepts browser based requests from: `https://example.com` (NB:sample url)

## 4. Validation

- Data validation made by using 'zod' it prevents sql inection

## 5. Header Protection

- Used helmet library to protect highly sensitive header data
