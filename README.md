
# 🤖 Mini AI System

**A Personal AI Assistant System built with React, FastAPI, MySQL, and Google Gemini.**

**Mini AI System** is a web-based AI assistant that allows users to chat with AI, manage conversations, and store personal memories.

ប្រព័ន្ធ AI Assistant ដែលបង្កើតឡើងដើម្បីឱ្យអ្នកប្រើប្រាស់អាចជជែកជាមួយ AI រក្សាទុកប្រវត្តិ Chat និងគ្រប់គ្រង Personal Memory។

---

## 📌 Table of Contents

- [About the Project](#-about-the-project)
- [Features](#-features)
- [Technologies](#-technologies)
- [Project Structure](#-project-structure)
- [Requirements](#-requirements)
- [Installation](#-installation)
- [Environment Variables](#-environment-variables)
- [Run the Project](#-run-the-project)
- [API Documentation](#-api-documentation)
- [Security](#-security)
- [Future Improvements](#-future-improvements)

---

## 📖 About the Project

Mini AI System is a personal AI assistant web application.

Users can interact with Google Gemini AI, manage their conversations, and save important information in their personal memory.

### Main Goals

- Build a personal AI assistant.
- Provide a simple and modern user interface.
- Support user authentication.
- Store conversations and memories securely.
- Provide an AI chat experience for users.

---

## ✨ Features

### 1. Authentication
- User Registration
- User Login
- Google Login
- HttpOnly Cookie Authentication
- Protected Routes
- Session Management

### 2. AI Chat
- Chat with Google Gemini AI
- Guest Chat
- Authenticated User Chat
- Conversation Management
- Chat History

### 3. Personal Memory
- Create Memories
- View Memories
- Update Memories
- Delete Memories
- Organize Memories by Category

### 4. User Interface
- Responsive Design
- Dark Mode
- Light Mode
- Modern UI with Tailwind CSS

---

## 🛠️ Technologies

### Frontend
- React.js
- JavaScript
- Vite
- Tailwind CSS
- React Router
- TanStack Query
- Axios

### Backend
- Python
- FastAPI
- SQLAlchemy
- PyMySQL
- PyJWT
- Pwdlib
- Google Auth

### Database
- MySQL

### AI Integration
- Google Gemini API

### Development Tools
- Visual Studio Code
- DBeaver
- Git
- GitHub

---

## 📁 Project Structure

```text
mini system AI/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── .env
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── app/
│   │   ├── ai/
│   │   ├── models/
│   │   ├── routers/
│   │   ├── schemas/
│   │   ├── main.py
│   │   ├── database.py
│   │   ├── security.py
│   │   └── dependencies.py
│   │
│   ├── .env
│   └── requirements.txt
│
├── .gitignore
└── README.md
```

*Note: This structure is a project overview. Actual files may differ as development continues.*

---

## 💻 Requirements

Before installing the project, make sure you have:

- Python 3.12+
- Node.js
- npm
- MySQL Server
- Git

---

## ⚙️ Installation

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd "mini system AI"
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

---

## 🔐 Environment Variables

Create `.env` files in the backend and frontend directories.

### Backend `.env`

```env
DATABASE_URL=your_mysql_database_url

GEMINI_API_KEY=your_gemini_api_key

GOOGLE_CLIENT_ID=your_google_client_id

SECRET_KEY=your_secret_key

ACCESS_TOKEN_EXPIRE_MINUTES=30
```

### Frontend `.env`

```env
VITE_API_URL=http://127.0.0.1:8000

VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

**Important Security Notes:**

- Never upload `.env` files to GitHub.
- Never expose API Keys or Secret Keys.
- Use secure environment variables when deploying.
- Use HTTPS in production.

---

## 🚀 Run the Project

### Start Backend

```powershell
cd backend

.\venv\Scripts\activate

python -m uvicorn app.main:app --reload
```

Backend URL:

http://127.0.0.1:8000

### Start Frontend

Open another terminal:

```bash
cd frontend

npm run dev
```

Frontend URL:

http://localhost:5173

---

## 📚 API Documentation

Mini AI System uses FastAPI to provide REST API endpoints.

After starting the backend, open:

**Swagger UI:**

http://127.0.0.1:8000/docs

**ReDoc:**

http://127.0.0.1:8000/redoc

---

## 🔒 Security

The project is designed with several security practices:

- HttpOnly Cookies for authentication.
- Password hashing.
- Protected API endpoints.
- CORS configuration.
- CSRF / Origin verification.
- Environment variables for sensitive credentials.

---

## 🔮 Future Improvements

Planned improvements:

- [ ] Deploy Frontend and Backend.
- [ ] Cloud Database Integration.
- [ ] Improve AI Memory System.
- [ ] Conversation Search.
- [ ] User Profile Management.
- [ ] Multiple AI Model Support.
- [ ] File Attachments.
- [ ] Admin Dashboard.
- [ ] Mobile Responsive Improvements.

---

## 👨‍💻 Developer

**Project Name:** Mini AI System

**Project Type:** Personal AI Assistant

**Status:** In Development

---

## 📄 License

This project is currently under development.

License details will be added later.
