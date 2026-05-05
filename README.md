# Guest Scanner Web App

A modern, responsive web application for guest attendance tracking via QR Code scanning.

## Tech Stack
- **Backend**: Laravel 11 (REST API)
- **Frontend**: React 18 (Vite) + Tailwind CSS
- **Database**: MySQL

---

## 🛠️ Installation Instructions

### 1. Backend Setup (Laravel)
1. Navigate to the `backend-laravel` folder.
2. Run `composer install`.
3. Create a `.env` file from `.env.example` and configure your MySQL database:
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=guest_scanner_db
   DB_USERNAME=root
   DB_PASSWORD=
   ```
4. Run migrations: `php artisan migrate`.
5. Seed an admin user (optional, or use Tinker):
   ```bash
   php artisan tinker
   $u = new App\Models\User(); $u->name="Admin"; $u->email="admin@gmail.com"; $u->password=Hash::make("password"); $u->save();
   ```
6. Start the server: `php artisan serve`.

### 2. Frontend Setup (React)
1. Navigate to the `frontend-react` folder.
2. Run `npm install`.
3. Start the development server: `npm run dev`.
4. Open your browser at `http://localhost:5173`.

---

## 📸 Usage
1. **Login**: Use the admin credentials (e.g., `admin@gmail.com` / `password`).
2. **Dashboard**: View statistics of guest attendance.
3. **Scan**: Open the Scan page and point your camera at a valid guest QR Code.
4. **Guests**: Manage guest data (CRUD).
5. **Attendance**: View history and export to Excel.

## 🚀 Deployment Note
To use the camera on mobile devices, this app **must** be served over **HTTPS**. For local testing on mobile, you can use `ngrok` or similar tools to create an HTTPS tunnel to your local server.

---

*Built with ❤️ by Antigravity AI*
