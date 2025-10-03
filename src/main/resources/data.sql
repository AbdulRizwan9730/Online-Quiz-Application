-- Insert default admin user (password: admin123)
INSERT IGNORE INTO admins (username, password, email, full_name) VALUES
('admin', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'admin@quiz.com', 'System Administrator');

-- Sample quiz data (optional - remove if not needed)
INSERT IGNORE INTO quizzes (id, title, description, quiz_type, share_link, admin_id) VALUES
(1, 'Sample Java Quiz', 'A basic quiz to test Java programming knowledge', 'OBJECTIVE', 'samplejava123', 1);

-- Sample questions for the Java quiz
INSERT IGNORE INTO questions (id, question_text, question_type, question_order, points, quiz_id) VALUES
(1, 'Which of the following is the correct way to declare a variable in Java?', 'SINGLE_CORRECT', 1, 1.0, 1),
(2, 'Java is platform independent. True or False?', 'TRUE_FALSE', 2, 1.0, 1),
(3, 'Which of the following are valid Java data types? (Select all that apply)', 'MULTIPLE_CORRECT', 3, 2.0, 1);

-- Sample options for question 1
INSERT IGNORE INTO question_options (option_text, is_correct, option_order, question_id) VALUES
('var name = "John";', FALSE, 1, 1),
('String name = "John";', TRUE, 2, 1),
('name := "John";', FALSE, 3, 1),
('let name = "John";', FALSE, 4, 1);

-- Sample options for question 2 (True/False)
INSERT IGNORE INTO question_options (option_text, is_correct, option_order, question_id) VALUES
('True', TRUE, 1, 2),
('False', FALSE, 2, 2);

-- Sample options for question 3 (Multiple Correct)
INSERT IGNORE INTO question_options (option_text, is_correct, option_order, question_id) VALUES
('int', TRUE, 1, 3),
('string', FALSE, 2, 3),
('double', TRUE, 3, 3),
('boolean', TRUE, 4, 3);
