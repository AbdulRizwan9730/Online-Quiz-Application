@echo off
echo 🚀 Setting up Quiz Web Application...
echo ======================================

REM Check if Java is installed
java -version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Java is not installed. Please install Java 17 or higher.
    pause
    exit /b 1
)

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 16 or higher.
    pause
    exit /b 1
)

echo ✅ Prerequisites check completed

REM Setup database
echo 📊 Setting up database...
echo Please make sure MySQL is running and execute the following SQL commands:
echo CREATE DATABASE quiz_db;
echo CREATE USER 'quiz_user'@'localhost' IDENTIFIED BY 'quiz_password';
echo GRANT ALL PRIVILEGES ON quiz_db.* TO 'quiz_user'@'localhost';
echo FLUSH PRIVILEGES;
echo.
echo Press any key after setting up the database...
pause >nul

REM Setup backend
echo ⚙️ Setting up Spring Boot backend...

REM Build backend
echo 🔨 Building Spring Boot application...
call mvnw.cmd clean install -DskipTests
if %errorlevel% neq 0 (
    echo ❌ Failed to build backend
    pause
    exit /b 1
)

REM Setup frontend
echo 🎨 Setting up React frontend...
cd frontend

REM Install dependencies
echo 📦 Installing frontend dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install frontend dependencies
    pause
    exit /b 1
)

cd ..

echo ✅ Setup completed successfully!
echo.
echo 🎯 To start the application:
echo 1. Start the backend: mvnw.cmd spring-boot:run
echo 2. Start the frontend: cd frontend ^&^& npm start
echo.
echo 🌐 Access the application:
echo - Admin Portal: http://localhost:3000/admin/login
echo - User Portal: http://localhost:3000/quiz/{shareLink}
echo.
echo 🔑 Default admin credentials:
echo - Username: admin
echo - Password: admin123
echo.
echo 📚 For detailed instructions, see README.md
pause
