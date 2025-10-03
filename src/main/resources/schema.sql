-- Create database if not exists
CREATE DATABASE IF NOT EXISTS quiz_db;
USE quiz_db;

-- Admins table
CREATE TABLE IF NOT EXISTS admins (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Quizzes table
CREATE TABLE IF NOT EXISTS quizzes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    quiz_type ENUM('OBJECTIVE', 'SUBJECTIVE') NOT NULL,
    share_link VARCHAR(255) UNIQUE,
    is_active BOOLEAN DEFAULT TRUE,
    time_limit_minutes INT,
    max_attempts INT DEFAULT 1,
    show_results BOOLEAN DEFAULT TRUE,
    admin_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
);

-- Questions table
CREATE TABLE IF NOT EXISTS questions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    question_text TEXT NOT NULL,
    question_type ENUM('TRUE_FALSE', 'SINGLE_CORRECT', 'MULTIPLE_CORRECT', 'SUBJECTIVE') NOT NULL,
    question_order INT,
    points DOUBLE DEFAULT 1.0,
    explanation TEXT,
    quiz_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
);

-- Question options table
CREATE TABLE IF NOT EXISTS question_options (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    option_text VARCHAR(500) NOT NULL,
    is_correct BOOLEAN DEFAULT FALSE,
    option_order INT,
    question_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    session_id VARCHAR(255) UNIQUE,
    is_session_active BOOLEAN DEFAULT TRUE,
    session_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    session_expires_at TIMESTAMP
);

-- Test attempts table
CREATE TABLE IF NOT EXISTS test_attempts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMP NULL,
    submission_time TIMESTAMP NULL,
    total_score DOUBLE DEFAULT 0.0,
    max_score DOUBLE DEFAULT 0.0,
    percentage_score DOUBLE DEFAULT 0.0,
    is_completed BOOLEAN DEFAULT FALSE,
    time_taken_minutes INT,
    quiz_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- User answers table
CREATE TABLE IF NOT EXISTS user_answers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    answer_text TEXT,
    is_correct BOOLEAN,
    points_earned DOUBLE DEFAULT 0.0,
    answered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    test_attempt_id BIGINT NOT NULL,
    question_id BIGINT NOT NULL,
    FOREIGN KEY (test_attempt_id) REFERENCES test_attempts(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

-- User answer options (many-to-many relationship)
CREATE TABLE IF NOT EXISTS user_answer_options (
    user_answer_id BIGINT NOT NULL,
    question_option_id BIGINT NOT NULL,
    PRIMARY KEY (user_answer_id, question_option_id),
    FOREIGN KEY (user_answer_id) REFERENCES user_answers(id) ON DELETE CASCADE,
    FOREIGN KEY (question_option_id) REFERENCES question_options(id) ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX idx_quizzes_admin_id ON quizzes(admin_id);
CREATE INDEX idx_quizzes_share_link ON quizzes(share_link);
CREATE INDEX idx_questions_quiz_id ON questions(quiz_id);
CREATE INDEX idx_question_options_question_id ON question_options(question_id);
CREATE INDEX idx_users_session_id ON users(session_id);
CREATE INDEX idx_test_attempts_quiz_id ON test_attempts(quiz_id);
CREATE INDEX idx_test_attempts_user_id ON test_attempts(user_id);
CREATE INDEX idx_user_answers_test_attempt_id ON user_answers(test_attempt_id);
CREATE INDEX idx_user_answers_question_id ON user_answers(question_id);
