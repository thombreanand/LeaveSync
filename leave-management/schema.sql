-- Employee Leave Management System - MySQL Schema
-- Run this file to set up the database

CREATE DATABASE IF NOT EXISTS leave_management;
USE leave_management;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,  -- Store hashed passwords in production
    role ENUM('employee', 'manager') DEFAULT 'employee',
    department VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Leave Balances Table
CREATE TABLE IF NOT EXISTS leave_balances (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    vacation_days DECIMAL(5,1) DEFAULT 15.0,
    sick_days DECIMAL(5,1) DEFAULT 10.0,
    personal_days DECIMAL(5,1) DEFAULT 5.0,
    maternity_days DECIMAL(5,1) DEFAULT 90.0,
    paternity_days DECIMAL(5,1) DEFAULT 15.0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Leave Requests Table
CREATE TABLE IF NOT EXISTS leave_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    leave_type ENUM('vacation', 'sick', 'personal', 'maternity', 'paternity') NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_days INT NOT NULL,
    reason TEXT,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    manager_id INT,
    manager_comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Sample Data
INSERT INTO users (name, email, password, role, department) VALUES
('Alice Manager', 'manager@company.com', 'hashed_password_here', 'manager', 'Engineering'),
('Anand Thombre', 'anand@company.com', 'anand123', 'employee', 'IT');
('Carol Smith', 'carol@company.com', 'hashed_password_here', 'employee', 'Design'),
('David Lee', 'david@company.com', 'hashed_password_here', 'employee', 'Marketing');

INSERT INTO leave_balances (user_id, vacation_days, sick_days, personal_days)
SELECT id, 15, 10, 5 FROM users;

-- Triggers: Auto update leave balance on approval
DELIMITER //
CREATE TRIGGER after_leave_approved
AFTER UPDATE ON leave_requests
FOR EACH ROW
BEGIN
    IF NEW.status = 'approved' AND OLD.status = 'pending' THEN
        IF NEW.leave_type = 'vacation' THEN
            UPDATE leave_balances SET vacation_days = vacation_days - NEW.total_days WHERE user_id = NEW.user_id;
        ELSEIF NEW.leave_type = 'sick' THEN
            UPDATE leave_balances SET sick_days = sick_days - NEW.total_days WHERE user_id = NEW.user_id;
        ELSEIF NEW.leave_type = 'personal' THEN
            UPDATE leave_balances SET personal_days = personal_days - NEW.total_days WHERE user_id = NEW.user_id;
        END IF;
    END IF;
END;
//

CREATE TRIGGER after_leave_rejected
AFTER UPDATE ON leave_requests
FOR EACH ROW
BEGIN
    IF NEW.status = 'rejected' AND OLD.status = 'approved' THEN
        IF NEW.leave_type = 'vacation' THEN
            UPDATE leave_balances SET vacation_days = vacation_days + NEW.total_days WHERE user_id = NEW.user_id;
        ELSEIF NEW.leave_type = 'sick' THEN
            UPDATE leave_balances SET sick_days = sick_days + NEW.total_days WHERE user_id = NEW.user_id;
        ELSEIF NEW.leave_type = 'personal' THEN
            UPDATE leave_balances SET personal_days = personal_days + NEW.total_days WHERE user_id = NEW.user_id;
        END IF;
    END IF;
END;
//
DELIMITER ;
