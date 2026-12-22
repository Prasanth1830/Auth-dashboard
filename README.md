# Askeva Authentication Dashboard

A simple MERN authentication app with signup, login, a protected dashboard, and logout.

1.Signup

<img width="601" height="799" alt="image" src="https://github.com/user-attachments/assets/2b2c6156-ee11-4958-ad21-e5ee74e4f438" />

2.Login

<img width="596" height="790" alt="image" src="https://github.com/user-attachments/assets/820cc1b7-68c7-46a1-91eb-701572401bfd" />

3.dashboard

<img width="639" height="468" alt="image" src="https://github.com/user-attachments/assets/8ad8b7d1-27d8-4a52-891d-46a1601594ed" />


## Run locally

1. Install Node.js 20.19 or newer and start MongoDB locally, or use a MongoDB Atlas connection string.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env` and set `MONGODB_URI` and a `JWT_SECRET` of at least 32 characters.
4. Run `npm run dev` and open the Vite URL shown in the terminal (usually `http://localhost:5173`).

The development command starts the React app and API together. For production, run `npm run build`, then start the API with `npm start`. The API listens on port 5000 by default.

Passwords are hashed with bcrypt before storage. The API returns a signed JWT after signup/login, and the client stores it in local storage for protected requests.
