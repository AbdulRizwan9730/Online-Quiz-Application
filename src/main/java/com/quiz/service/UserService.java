package com.quiz.service;

import com.quiz.dto.*;
import com.quiz.entity.*;
import com.quiz.enums.QuestionType;
import com.quiz.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class UserService {

    @Autowired
    private QuizRepository quizRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TestAttemptRepository testAttemptRepository;

    @Autowired
    private UserAnswerRepository userAnswerRepository;

    @Autowired
    private QuestionRepository questionRepository;

    @Autowired
    private QuestionOptionRepository questionOptionRepository;

    public Map<String, Object> accessQuiz(String shareLink, UserAccessRequest request) {
        Quiz quiz = quizRepository.findByShareLink(shareLink)
                .orElseThrow(() -> new RuntimeException("Quiz not found"));

        if (!quiz.getIsActive()) {
            throw new RuntimeException("Quiz is not active");
        }

        // Generate session ID
        String sessionId = UUID.randomUUID().toString();

        // Create or update user
        User user = new User(request.getName(), request.getEmail(), sessionId);
        userRepository.save(user);

        // Check if user already attempted this quiz
        Optional<TestAttempt> existingAttempt = testAttemptRepository.findByQuizAndUser(quiz, user);
        if (existingAttempt.isPresent() && existingAttempt.get().getIsCompleted()) {
            throw new RuntimeException("You have already completed this quiz");
        }

        // Create test attempt
        TestAttempt testAttempt = new TestAttempt(quiz, user);
        testAttemptRepository.save(testAttempt);

        Map<String, Object> response = new HashMap<>();
        response.put("sessionId", sessionId);
        response.put("quiz", convertQuizToUserView(quiz));
        response.put("testAttemptId", testAttempt.getId());

        return response;
    }

    public TestResultDTO submitTest(String shareLink, TestSubmissionRequest request) {
        Quiz quiz = quizRepository.findByShareLink(shareLink)
                .orElseThrow(() -> new RuntimeException("Quiz not found"));

        User user = userRepository.findBySessionId(request.getSessionId())
                .orElseThrow(() -> new RuntimeException("Invalid session"));

        if (user.isSessionExpired()) {
            throw new RuntimeException("Session has expired");
        }

        TestAttempt testAttempt = testAttemptRepository.findByQuizAndUser(quiz, user)
                .orElseThrow(() -> new RuntimeException("Test attempt not found"));

        if (testAttempt.getIsCompleted()) {
            throw new RuntimeException("Test has already been submitted");
        }

        // Process answers
        double totalScore = 0.0;
        double maxScore = 0.0;

        for (UserAnswerRequest answerRequest : request.getAnswers()) {
            Question question = questionRepository.findById(answerRequest.getQuestionId())
                    .orElseThrow(() -> new RuntimeException("Question not found"));

            maxScore += question.getPoints();

            UserAnswer userAnswer = new UserAnswer(testAttempt, question);
            
            if (question.getQuestionType() == QuestionType.SUBJECTIVE) {
                userAnswer.setAnswerText(answerRequest.getAnswerText());
                // For subjective questions, points need manual evaluation
                userAnswer.setPointsEarned(0.0);
                userAnswer.setIsCorrect(false);
            } else {
                // Objective questions
                List<QuestionOption> selectedOptions = new ArrayList<>();
                if (answerRequest.getSelectedOptionIds() != null) {
                    for (Long optionId : answerRequest.getSelectedOptionIds()) {
                        QuestionOption option = questionOptionRepository.findById(optionId)
                                .orElseThrow(() -> new RuntimeException("Option not found"));
                        selectedOptions.add(option);
                    }
                }
                userAnswer.setSelectedOptions(selectedOptions);

                // Calculate score for objective questions
                double earnedPoints = calculateObjectiveScore(question, selectedOptions);
                userAnswer.setPointsEarned(earnedPoints);
                userAnswer.setIsCorrect(earnedPoints > 0);
                totalScore += earnedPoints;
            }

            userAnswerRepository.save(userAnswer);
        }

        // Update test attempt
        testAttempt.setEndTime(LocalDateTime.now());
        testAttempt.setSubmissionTime(LocalDateTime.now());
        testAttempt.setIsCompleted(true);
        testAttempt.setTotalScore(totalScore);
        testAttempt.setMaxScore(maxScore);
        testAttempt.setPercentageScore(maxScore > 0 ? (totalScore / maxScore) * 100 : 0);
        
        long timeTaken = ChronoUnit.MINUTES.between(testAttempt.getStartTime(), testAttempt.getEndTime());
        testAttempt.setTimeTakenMinutes((int) timeTaken);

        testAttemptRepository.save(testAttempt);

        return convertToTestResultDTO(testAttempt);
    }

    public TestResultDTO getTestResult(String sessionId, Long testAttemptId) {
        User user = userRepository.findBySessionId(sessionId)
                .orElseThrow(() -> new RuntimeException("Invalid session"));

        if (user.isSessionExpired()) {
            throw new RuntimeException("Session has expired");
        }

        TestAttempt testAttempt = testAttemptRepository.findById(testAttemptId)
                .orElseThrow(() -> new RuntimeException("Test attempt not found"));

        if (!testAttempt.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Access denied");
        }

        return convertToTestResultDTO(testAttempt);
    }

    private double calculateObjectiveScore(Question question, List<QuestionOption> selectedOptions) {
        List<QuestionOption> correctOptions = questionOptionRepository.findByQuestionAndIsCorrectTrue(question);
        
        if (question.getQuestionType() == QuestionType.TRUE_FALSE || 
            question.getQuestionType() == QuestionType.SINGLE_CORRECT) {
            // For single answer questions
            if (selectedOptions.size() == 1 && correctOptions.size() == 1 && 
                selectedOptions.get(0).getId().equals(correctOptions.get(0).getId())) {
                return question.getPoints();
            }
            return 0.0;
        } else if (question.getQuestionType() == QuestionType.MULTIPLE_CORRECT) {
            // For multiple answer questions - partial scoring
            if (selectedOptions.isEmpty() && correctOptions.isEmpty()) {
                return question.getPoints();
            }
            
            int correctSelected = 0;
            int incorrectSelected = 0;
            
            for (QuestionOption selected : selectedOptions) {
                if (selected.getIsCorrect()) {
                    correctSelected++;
                } else {
                    incorrectSelected++;
                }
            }
            
            if (incorrectSelected > 0) {
                return 0.0; // No points if any incorrect option is selected
            }
            
            if (correctSelected == correctOptions.size()) {
                return question.getPoints(); // Full points for all correct
            }
            
            // Partial points for some correct (optional - you can modify this logic)
            return (question.getPoints() * correctSelected) / correctOptions.size();
        }
        
        return 0.0;
    }

    private QuizDTO convertQuizToUserView(Quiz quiz) {
        QuizDTO dto = new QuizDTO();
        dto.setId(quiz.getId());
        dto.setTitle(quiz.getTitle());
        dto.setDescription(quiz.getDescription());
        dto.setQuizType(quiz.getQuizType());
        dto.setTimeLimitMinutes(quiz.getTimeLimitMinutes());
        dto.setMaxAttempts(quiz.getMaxAttempts());
        dto.setShowResults(quiz.getShowResults());

        // Get questions without correct answers for user view
        List<Question> questions = questionRepository.findByQuizOrderedByOrder(quiz);
        dto.setQuestions(questions.stream()
                .map(this::convertQuestionToUserView)
                .collect(Collectors.toList()));

        return dto;
    }

    private QuestionDTO convertQuestionToUserView(Question question) {
        QuestionDTO dto = new QuestionDTO();
        dto.setId(question.getId());
        dto.setQuestionText(question.getQuestionText());
        dto.setQuestionType(question.getQuestionType());
        dto.setQuestionOrder(question.getQuestionOrder());
        dto.setPoints(question.getPoints());

        if (question.getQuestionType() != QuestionType.SUBJECTIVE) {
            List<QuestionOption> options = questionOptionRepository.findByQuestionOrderByOptionOrderAsc(question);
            dto.setOptions(options.stream()
                    .map(this::convertOptionToUserView)
                    .collect(Collectors.toList()));
        }

        return dto;
    }

    private QuestionOptionDTO convertOptionToUserView(QuestionOption option) {
        QuestionOptionDTO dto = new QuestionOptionDTO();
        dto.setId(option.getId());
        dto.setOptionText(option.getOptionText());
        dto.setOptionOrder(option.getOptionOrder());
        // Don't include correct answer information for user view
        dto.setIsCorrect(null);
        return dto;
    }

    private TestResultDTO convertToTestResultDTO(TestAttempt testAttempt) {
        TestResultDTO dto = new TestResultDTO();
        dto.setTestAttemptId(testAttempt.getId());
        dto.setUserName(testAttempt.getUser().getName());
        dto.setUserEmail(testAttempt.getUser().getEmail());
        dto.setQuizTitle(testAttempt.getQuiz().getTitle());
        dto.setStartTime(testAttempt.getStartTime());
        dto.setSubmissionTime(testAttempt.getSubmissionTime());
        dto.setTimeTakenMinutes(testAttempt.getTimeTakenMinutes());
        dto.setTotalScore(testAttempt.getTotalScore());
        dto.setMaxScore(testAttempt.getMaxScore());
        dto.setPercentageScore(testAttempt.getPercentageScore());

        List<UserAnswer> userAnswers = userAnswerRepository.findByTestAttempt(testAttempt);
        dto.setAnswers(userAnswers.stream()
                .map(this::convertToUserAnswerResultDTO)
                .collect(Collectors.toList()));

        return dto;
    }

    private UserAnswerResultDTO convertToUserAnswerResultDTO(UserAnswer userAnswer) {
        UserAnswerResultDTO dto = new UserAnswerResultDTO();
        dto.setQuestionId(userAnswer.getQuestion().getId());
        dto.setQuestionText(userAnswer.getQuestion().getQuestionText());
        dto.setQuestionType(userAnswer.getQuestion().getQuestionType());
        dto.setPoints(userAnswer.getQuestion().getPoints());
        dto.setExplanation(userAnswer.getQuestion().getExplanation());
        dto.setUserAnswerText(userAnswer.getAnswerText());
        dto.setIsCorrect(userAnswer.getIsCorrect());
        dto.setPointsEarned(userAnswer.getPointsEarned());

        if (userAnswer.getSelectedOptions() != null) {
            dto.setSelectedOptions(userAnswer.getSelectedOptions().stream()
                    .map(this::convertOptionToDTO)
                    .collect(Collectors.toList()));
        }

        // Get all options with correct answers marked
        List<QuestionOption> allOptions = questionOptionRepository
                .findByQuestionOrderByOptionOrderAsc(userAnswer.getQuestion());
        dto.setCorrectOptions(allOptions.stream()
                .map(this::convertOptionToDTO)
                .collect(Collectors.toList()));

        return dto;
    }

    private QuestionOptionDTO convertOptionToDTO(QuestionOption option) {
        QuestionOptionDTO dto = new QuestionOptionDTO();
        dto.setId(option.getId());
        dto.setOptionText(option.getOptionText());
        dto.setIsCorrect(option.getIsCorrect());
        dto.setOptionOrder(option.getOptionOrder());
        return dto;
    }
    public List<TestResultDTO> getCompletedAttemptsByQuiz(Quiz quiz) {
        // Fetch attempts for the given quiz
        List<TestAttempt> attempts = testAttemptRepository.findByQuizOrderBySubmissionTimeDesc(quiz);

        // Filter completed attempts
        List<TestAttempt> completedAttempts = attempts.stream()
                .filter(TestAttempt::getIsCompleted)
                .collect(Collectors.toList());

        // Convert to DTO
        return completedAttempts.stream()
                .map(this::convertToTestResultDTO)
                .collect(Collectors.toList());
    }

}
