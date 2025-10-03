#!/bin/bash

echo "🚀 Setting up Quiz Web Application..."
echo "======================================"

# Check if Java is installed
if ! command -v java &> /dev/null; then
    echo "❌ Java is not installed. Please install Java 17 or higher."
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16 or higher."
    exit 1
fi

# Check if MySQL is running
if ! command -v mysql &> /dev/null; then
    echo "❌ MySQL is not installed. Please install MySQL 8.0 or higher."
    exit 1
fi

echo "✅ Prerequisites check completed"

# Setup database
echo "📊 Setting up database..."
echo "Please make sure MySQL is running and execute the following SQL commands:"
echo "CREATE DATABASE quiz_db;"
echo "CREATE USER 'quiz_user'@'localhost' IDENTIFIED BY 'quiz_password';"
echo "GRANT ALL PRIVILEGES ON quiz_db.* TO 'quiz_user'@'localhost';"
echo "FLUSH PRIVILEGES;"
echo ""
echo "Press Enter after setting up the database..."
read

# Setup backend
echo "⚙️ Setting up Spring Boot backend..."
cd "$(dirname "$0")"

# Update application.yml with database credentials
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    sed -i '' 's/username: root/username: quiz_user/' src/main/resources/application.yml
    sed -i '' 's/password: password/password: quiz_password/' src/main/resources/application.yml
else
    # Linux
    sed -i 's/username: root/username: quiz_user/' src/main/resources/application.yml
    sed -i 's/password: password/password: quiz_password/' src/main/resources/application.yml
fi

# Build and run backend
echo "🔨 Building Spring Boot application..."
./mvnw clean install -DskipTests

# Setup frontend
echo "🎨 Setting up React frontend..."
cd frontend

# Install dependencies
echo "📦 Installing frontend dependencies..."
npm install

echo "✅ Setup completed successfully!"
echo ""
echo "🎯 To start the application:"
echo "1. Start the backend: ./mvnw spring-boot:run"
echo "2. Start the frontend: cd frontend && npm start"
echo ""
echo "🌐 Access the application:"
echo "- Admin Portal: http://localhost:3000/admin/login"
echo "- User Portal: http://localhost:3000/quiz/{shareLink}"
echo ""
echo "🔑 Default admin credentials:"
echo "- Username: admin"
echo "- Password: admin123"
echo ""
echo "📚 For detailed instructions, see README.md"
