<<<<<<< HEAD
# Quiz Web Application

A comprehensive web application for conducting online quizzes with separate Admin and User portals. Built with Spring Boot backend and React.js frontend.

![Quiz Application](https://img.shields.io/badge/Java-17-orange) ![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.0-green) ![React](https://img.shields.io/badge/React-18.2.0-blue) ![MySQL](https://img.shields.io/badge/MySQL-8.0-blue)

## ✨ Features

### 🔐 Admin Portal
- **Secure Authentication**: JWT-based login system with role-based access
- **Quiz Management**: Create, edit, delete, and manage quizzes
- **Question Types**: Support for True/False, Single Correct, Multiple Correct, and Subjective questions
- **Bulk Import/Export**: Excel file support for question import/export with templates
- **Quiz Sharing**: Generate unique shareable links for quizzes
- **Analytics Dashboard**: Track quiz performance and user attempts
- **Real-time Reports**: View detailed submission reports and statistics

### 👥 User Portal
- **Easy Access**: Access quizzes via shared links with name and email
- **Interactive Interface**: Modern, responsive quiz-taking experience
- **Timer Support**: Optional time limits with auto-submit functionality
- **Instant Results**: View detailed results immediately after submission
- **Session Management**: Secure, temporary session-based access
- **Answer Review**: Detailed answer explanations and correct solutions

### 🎨 Modern UI/UX
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Tailwind CSS**: Beautiful, modern styling with smooth animations
- **Intuitive Navigation**: User-friendly interface for both admin and users
- **Real-time Feedback**: Toast notifications and loading states
- **Accessibility**: WCAG compliant design elements

## 🛠 Technology Stack

### Backend
- **Java 17**: Latest LTS version with modern features
- **Spring Boot 3.2.0**: Enterprise-grade framework
- **Spring Security**: JWT authentication and authorization
- **Spring Data JPA**: Database abstraction and ORM
- **MySQL 8.0**: Robust relational database
- **Apache POI**: Excel file processing
- **Maven**: Dependency management and build tool

### Frontend
- **React 18.2.0**: Modern UI library with hooks
- **React Router 6**: Client-side routing
- **Tailwind CSS**: Utility-first styling framework
- **Axios**: HTTP client for API communication
- **Lucide React**: Beautiful icon library
- **React Toastify**: Toast notifications

## 🚀 Quick Start

### Prerequisites
- ☕ Java 17 or higher
- 🗄️ MySQL 8.0 or higher
- 📦 Node.js 16+ and npm
- 🔧 Git

### Automated Setup (Recommended)

**For Windows:**
```batch
# Run the setup script
setup.bat
```

**For macOS/Linux:**
```bash
# Make script executable and run
chmod +x setup.sh
./setup.sh
```

### Manual Setup

#### 1. Database Configuration
```sql
# Connect to MySQL and run:
CREATE DATABASE quiz_db;
CREATE USER 'quiz_user'@'localhost' IDENTIFIED BY 'quiz_password';
GRANT ALL PRIVILEGES ON quiz_db.* TO 'quiz_user'@'localhost';
FLUSH PRIVILEGES;
```

#### 2. Backend Setup
```bash
# Build and run Spring Boot application
./mvnw clean install
./mvnw spring-boot:run
```

#### 3. Frontend Setup
```bash
# Install dependencies and start React app
cd frontend
npm install
npm start
```

### 🌐 Application Access

- **Admin Portal**: http://localhost:3000/admin/login
- **User Portal**: http://localhost:3000/quiz/{shareLink}
- **Backend API**: http://localhost:8080/api

### 🔑 Default Credentials
```
Username: admin
Password: admin123
Email: admin@quiz.com
```

## 📊 Database Schema

### Core Entities
- **👤 Admin**: User management and authentication
- **📝 Quiz**: Quiz configuration and metadata
- **❓ Question**: Individual questions with types and scoring
- **⚪ QuestionOption**: Multiple choice options
- **👥 User**: Quiz participant information
- **📋 TestAttempt**: Quiz submission tracking
- **✅ UserAnswer**: Individual question responses

## 📋 API Documentation

### 🔐 Authentication Endpoints
```http
POST /api/auth/login          # Admin login
POST /api/auth/register       # Register new admin
GET  /api/auth/validate       # Validate JWT token
```

### 🎯 Admin Management APIs
```http
# Quiz Management
GET    /api/admin/quizzes                           # List all quizzes
POST   /api/admin/quizzes                           # Create new quiz
GET    /api/admin/quizzes/{id}                      # Get quiz details
PUT    /api/admin/quizzes/{id}                      # Update quiz
DELETE /api/admin/quizzes/{id}                      # Delete quiz

# Question Management
POST   /api/admin/quizzes/{id}/questions            # Add question
PUT    /api/admin/quizzes/{quizId}/questions/{qId}  # Update question
DELETE /api/admin/quizzes/{quizId}/questions/{qId}  # Delete question

# Excel Operations
POST   /api/admin/excel/import/{quizId}             # Import questions
GET    /api/admin/excel/export/{quizId}             # Export quiz
GET    /api/admin/excel/template                    # Download template
```

### 👥 User Quiz APIs
```http
POST /api/quiz/access/{shareLink}    # Access quiz
POST /api/quiz/submit/{shareLink}    # Submit answers
GET  /api/quiz/result/{attemptId}    # Get results
```

## 📈 Excel Import/Export

### Import Format
The application supports bulk question import via Excel files:

| Column | Field | Description | Example |
|--------|-------|-------------|---------|
| A | Question Text | The question content | "What is the capital of France?" |
| B | Question Type | SINGLE_CORRECT, MULTIPLE_CORRECT, TRUE_FALSE, SUBJECTIVE | SINGLE_CORRECT |
| C | Points | Question score value | 1.0 |
| D | Explanation | Answer explanation (optional) | "Paris is the capital and largest city of France" |
| E-H | Option 1-4 | Answer options | "Paris", "London", "Berlin", "Madrid" |
| I-L | Correct 1-4 | TRUE/FALSE for each option | TRUE, FALSE, FALSE, FALSE |

### Download Template
Use the admin panel or API endpoint to download a pre-formatted Excel template with examples and instructions.

## 🎨 Question Types

### 1. **True/False** 
- Two options: True or False
- Single correct answer
- Simple binary choice questions

### 2. **Single Correct**
- Multiple options (2-4)
- Only one correct answer
- Traditional multiple choice

### 3. **Multiple Correct**
- Multiple options (2-4)
- Multiple correct answers possible
- Partial scoring available

### 4. **Subjective**
- Text-based answers
- Manual evaluation required
- Open-ended questions

## 🔒 Security Features

- **🛡️ JWT Authentication**: Secure token-based admin authentication
- **🔐 Password Encryption**: BCrypt hashing for admin passwords
- **🎫 Session Management**: Temporary session tokens for quiz takers
- **🌐 CORS Configuration**: Proper cross-origin request handling
- **🚫 Access Control**: Role-based permissions and route protection
- **⏰ Session Expiry**: Automatic session timeout for security

## 🚀 Deployment

### Development
```bash
# Backend
./mvnw spring-boot:run

# Frontend
cd frontend && npm start
```

### Production
```bash
# Build backend
./mvnw clean package -DskipTests

# Build frontend
cd frontend && npm run build

# Run with production profile
java -jar target/quiz-application-0.0.1-SNAPSHOT.jar --spring.profiles.active=prod
```

### Environment Variables
```bash
# Database Configuration
SPRING_DATASOURCE_URL=jdbc:mysql://localhost:3306/quiz_db
SPRING_DATASOURCE_USERNAME=quiz_user
SPRING_DATASOURCE_PASSWORD=quiz_password

# JWT Configuration
JWT_SECRET=your-secret-key-here
JWT_EXPIRATION=86400000

# CORS Configuration
CORS_ALLOWED_ORIGINS=http://localhost:3000,https://yourdomain.com
```

## 🧪 Testing

```bash
# Run backend tests
./mvnw test

# Run frontend tests
cd frontend && npm test

# Generate coverage report
./mvnw jacoco:report
```

## 📱 Browser Support

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## 🤝 Contributing

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Development Guidelines
- Follow Java coding standards
- Use ESLint and Prettier for JavaScript
- Write unit tests for new features
- Update documentation as needed

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

## 🆘 Support & FAQ

### Common Issues

**Q: Database connection failed**
A: Ensure MySQL is running and credentials in `application.yml` are correct.

**Q: Frontend not loading**
A: Check if backend is running on port 8080 and frontend on port 3000.

**Q: Excel import not working**
A: Verify file format matches the template exactly, including column headers.

### Getting Help

- 📧 **Email**: support@quizapp.com
- 💬 **Discord**: [Join our community](https://discord.gg/quizapp)
- 🐛 **Issues**: [GitHub Issues](https://github.com/username/quiz-app/issues)
- 📖 **Wiki**: [Documentation Wiki](https://github.com/username/quiz-app/wiki)

## 🎉 Acknowledgments

- Spring Boot team for the excellent framework
- React community for the amazing ecosystem
- Tailwind CSS for the beautiful styling system
- All contributors who helped build this project

---

**Made with ❤️ for education and learning**
=======
# Online-Quiz-Application
>>>>>>> 1862a436484d55700f95d768c0ec95b03b507aff
