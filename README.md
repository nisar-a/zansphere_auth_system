# JWT Auth System

This project is a complete user authentication system built with Node.js, Express.js, MongoDB, JWT, and bcrypt. It supports registration, login, protected profile access, refresh token rotation support, and logout.

## Project Overview

The application uses:

- **Express.js** for HTTP routing and middleware.
- **MongoDB + Mongoose** for persistence.
- **bcrypt** for secure password hashing.
- **JWT** for access and refresh token-based authentication.
- **Custom middleware** for token verification without Passport.js.

Refresh tokens are stored in MongoDB as hashed values, which makes token theft from the database much harder to exploit.

## File Structure

- [config/db.js](config/db.js) connects the app to MongoDB.
- [controllers/authController.js](controllers/authController.js) contains registration, login, refresh, logout, and profile logic.
- [middleware/authMiddleware.js](middleware/authMiddleware.js) verifies Bearer access tokens and loads the current user.
- [middleware/errorMiddleware.js](middleware/errorMiddleware.js) centralizes error handling and 404 responses.
- [models/User.js](models/User.js) defines the MongoDB user schema.
- [routes/authRoutes.js](routes/authRoutes.js) maps the authentication endpoints.
- [utils/tokenUtils.js](utils/tokenUtils.js) creates and verifies JWTs.
- [utils/appError.js](utils/appError.js) provides a consistent operational error type.
- [utils/asyncHandler.js](utils/asyncHandler.js) removes repetitive try/catch blocks from async controllers.
- [server.js](server.js) configures the Express app and starts the server.
- [.env.example](.env.example) shows the required environment variables.

## Installation

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the project root based on `.env.example`.

3. Start MongoDB locally or provide a cloud connection string.

4. Run the server:

```bash
npm start
```

For development, you can use:

```bash
npm run dev
```

## Environment Variables

Use the following variables:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/jwt_auth_system
JWT_ACCESS_SECRET=replace_with_a_long_random_access_secret
JWT_REFRESH_SECRET=replace_with_a_long_random_refresh_secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
```

## API Endpoints

### 1. Register

**POST** `/api/auth/register`

Request body:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123!"
}
```

Success response:

```json
{
  "success": true,
  "message": "User registered successfully",
  "user": {
    "id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

### 2. Login

**POST** `/api/auth/login`

Request body:

```json
{
  "email": "john@example.com",
  "password": "Password123!"
}
```

Success response:

```json
{
  "success": true,
  "message": "Login successful",
  "accessToken": "...",
  "refreshToken": "..."
}
```

### 3. Current User

**GET** `/api/auth/me`

Headers:

```http
Authorization: Bearer <accessToken>
```

Success response returns the authenticated user details without the password.

### 4. Refresh Token

**POST** `/api/auth/refresh`

Request body:

```json
{
  "refreshToken": "..."
}
```

Success response:

```json
{
  "success": true,
  "message": "Access token refreshed successfully",
  "accessToken": "..."
}
```

### 5. Logout

**POST** `/api/auth/logout`

Request body:

```json
{
  "refreshToken": "..."
}
```

Success response:

```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

## Authentication Flow

1. The user registers with name, email, and password.
2. The password is hashed with bcrypt before being saved.
3. On login, the password is validated with bcrypt compare.
4. A short-lived access token and a longer-lived refresh token are generated.
5. The refresh token is hashed and stored in MongoDB.
6. The access token is sent in the `Authorization` header for protected routes.
7. When the access token expires, the client calls `/api/auth/refresh` with the refresh token.
8. Logout clears the stored refresh token so the session can no longer be refreshed.

## Error Handling

The API returns structured JSON errors with appropriate HTTP status codes for:

- Invalid credentials
- Missing tokens
- Expired access tokens
- Expired refresh tokens
- Invalid refresh tokens
- Duplicate email registration
- Validation failures

## Testing With Postman

1. Start the server.
2. Call `POST /api/auth/register` to create a user.
3. Call `POST /api/auth/login` and copy the returned tokens.
4. Call `GET /api/auth/me` using the access token in the `Authorization` header.
5. Wait for the access token to expire or test refresh directly.
6. Call `POST /api/auth/refresh` with the refresh token to get a new access token.
7. Call `POST /api/auth/logout` with the refresh token to invalidate the session.

## Security Notes

- Passwords are never stored in plain text.
- Access tokens are short-lived.
- Refresh tokens are stored hashed in the database.
- JWT secrets are loaded from environment variables.
- Protected routes use custom middleware instead of Passport.js.

## Future Improvements

- Add rate limiting for login and refresh routes.
- Add refresh token rotation with reuse detection.
- Add email verification and password reset flows.
- Add account lockout after repeated failed logins.
- Add integration tests with Supertest and a test database.
- Add optional multi-device session tracking.

## Example API Usage

### cURL Login Request

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"john@example.com\",\"password\":\"Password123!\"}"
```

### cURL Protected Request

```bash
curl http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer <accessToken>"
```
