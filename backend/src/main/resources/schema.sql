-- ========================================================
-- InterviewAI Database Schema (MySQL 8.0+)
-- ========================================================

CREATE DATABASE IF NOT EXISTS interviewai_db;
USE interviewai_db;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    target_role VARCHAR(100) DEFAULT 'Software Engineer',
    bio TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Interviews Table
CREATE TABLE IF NOT EXISTS interviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    role VARCHAR(100) NOT NULL,
    interview_type VARCHAR(50) NOT NULL,
    difficulty VARCHAR(50) NOT NULL,
    current_difficulty VARCHAR(50) NOT NULL,
    total_questions INT NOT NULL DEFAULT 5,
    score INT DEFAULT 0,
    technical_score INT DEFAULT 0,
    problem_solving_score INT DEFAULT 0,
    communication_score INT DEFAULT 0,
    technical_depth_score INT DEFAULT 0,
    ai_summary TEXT,
    status ENUM('IN_PROGRESS', 'COMPLETED', 'ABANDONED') DEFAULT 'IN_PROGRESS',
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_interview_user (user_id),
    INDEX idx_interview_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Questions Table
CREATE TABLE IF NOT EXISTS questions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    interview_id BIGINT NOT NULL,
    question_text TEXT NOT NULL,
    topic VARCHAR(100) NOT NULL,
    difficulty VARCHAR(50) NOT NULL,
    question_number INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (interview_id) REFERENCES interviews(id) ON DELETE CASCADE,
    INDEX idx_question_interview (interview_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Answers Table
CREATE TABLE IF NOT EXISTS answers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    question_id BIGINT NOT NULL UNIQUE,
    answer_text LONGTEXT NOT NULL,
    correctness DECIMAL(4,2) DEFAULT 0.0,
    technical_depth DECIMAL(4,2) DEFAULT 0.0,
    relevance DECIMAL(4,2) DEFAULT 0.0,
    communication DECIMAL(4,2) DEFAULT 0.0,
    overall_score DECIMAL(4,2) DEFAULT 0.0,
    feedback TEXT,
    strengths_json JSON,
    missing_concepts_json JSON,
    follow_up_question TEXT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Initial Demo User Seed (Password: "password123" hashed with BCrypt)
INSERT IGNORE INTO users (id, name, email, password_hash, target_role, bio)
VALUES (1, 'Alex Rivera', 'alex@interviewai.dev', '$2a$10$w8.jE1kM2Tf34z8sR1XJq.98K1q4pZ.0wU3qE50z0pXfN9cW7K6G', 'Senior Java Backend Engineer', 'Software engineer passionate about distributed systems, microservices, and clean architecture.');
