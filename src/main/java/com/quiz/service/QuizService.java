package com.quiz.service;

import com.quiz.dto.QuestionDTO;
import com.quiz.dto.QuestionOptionDTO;
import com.quiz.dto.QuizDTO;
import com.quiz.entity.*;
import com.quiz.repository.QuestionOptionRepository;
import com.quiz.repository.QuestionRepository;
import com.quiz.repository.QuizRepository;
import com.quiz.repository.TestAttemptRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class QuizService {

    @Autowired
    private QuizRepository quizRepository;

    @Autowired
    private QuestionRepository questionRepository;

    @Autowired
    private QuestionOptionRepository questionOptionRepository;

    @Autowired
    private TestAttemptRepository testAttemptRepository;

    public QuizDTO createQuiz(QuizDTO quizDTO, Admin admin) {
        Quiz quiz = new Quiz();
        quiz.setTitle(quizDTO.getTitle());
        quiz.setDescription(quizDTO.getDescription());
        quiz.setQuizType(quizDTO.getQuizType());
        quiz.setTimeLimitMinutes(quizDTO.getTimeLimitMinutes());
        quiz.setMaxAttempts(quizDTO.getMaxAttempts());
        quiz.setShowResults(quizDTO.getShowResults());
        quiz.setAdmin(admin);

        Quiz savedQuiz = quizRepository.save(quiz);
        return convertToDTO(savedQuiz);
    }

    public QuizDTO updateQuiz(Long quizId, QuizDTO quizDTO, Admin admin) {
        Quiz quiz = quizRepository.findByIdAndAdmin(quizId, admin)
                .orElseThrow(() -> new RuntimeException("Quiz not found or access denied"));

        quiz.setTitle(quizDTO.getTitle());
        quiz.setDescription(quizDTO.getDescription());
        quiz.setQuizType(quizDTO.getQuizType());
        quiz.setTimeLimitMinutes(quizDTO.getTimeLimitMinutes());
        quiz.setMaxAttempts(quizDTO.getMaxAttempts());
        quiz.setShowResults(quizDTO.getShowResults());
        quiz.setIsActive(quizDTO.getIsActive());

        Quiz updatedQuiz = quizRepository.save(quiz);
        return convertToDTO(updatedQuiz);
    }

    public void deleteQuiz(Long quizId, Admin admin) {
        Quiz quiz = quizRepository.findByIdAndAdmin(quizId, admin)
                .orElseThrow(() -> new RuntimeException("Quiz not found or access denied"));
        quizRepository.delete(quiz);
    }

    public List<QuizDTO> getQuizzesByAdmin(Admin admin) {
        List<Quiz> quizzes = quizRepository.findActiveQuizzesByAdmin(admin);
        return quizzes.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public QuizDTO getQuizById(Long quizId, Admin admin) {
        Quiz quiz = quizRepository.findByIdAndAdmin(quizId, admin)
                .orElseThrow(() -> new RuntimeException("Quiz not found or access denied"));
        return convertToDTOWithQuestions(quiz);
    }

    public QuizDTO getQuizByShareLink(String shareLink) {
        Quiz quiz = quizRepository.findByShareLink(shareLink)
                .orElseThrow(() -> new RuntimeException("Quiz not found"));
        
        if (!quiz.getIsActive()) {
            throw new RuntimeException("Quiz is not active");
        }
        
        return convertToDTOWithQuestions(quiz);
    }

    public QuestionDTO addQuestion(Long quizId, QuestionDTO questionDTO, Admin admin) {
        Quiz quiz = quizRepository.findByIdAndAdmin(quizId, admin)
                .orElseThrow(() -> new RuntimeException("Quiz not found or access denied"));

        Question question = new Question();
        question.setQuestionText(questionDTO.getQuestionText());
        question.setQuestionType(questionDTO.getQuestionType());
        question.setPoints(questionDTO.getPoints() != null ? questionDTO.getPoints() : 1.0);
        question.setExplanation(questionDTO.getExplanation());
        question.setQuiz(quiz);
        
        // Set question order
        Long questionCount = questionRepository.countByQuiz(quiz);
        question.setQuestionOrder(questionCount.intValue() + 1);

        Question savedQuestion = questionRepository.save(question);

        // Add options for objective questions
        if (questionDTO.getOptions() != null && !questionDTO.getOptions().isEmpty()) {
            for (int i = 0; i < questionDTO.getOptions().size(); i++) {
                QuestionOptionDTO optionDTO = questionDTO.getOptions().get(i);
                QuestionOption option = new QuestionOption();
                option.setOptionText(optionDTO.getOptionText());
                option.setIsCorrect(optionDTO.getIsCorrect());
                option.setOptionOrder(i + 1);
                option.setQuestion(savedQuestion);
                questionOptionRepository.save(option);
            }
        }

        return convertQuestionToDTO(savedQuestion);
    }

    public QuestionDTO updateQuestion(Long quizId, Long questionId, QuestionDTO questionDTO, Admin admin) {
        Quiz quiz = quizRepository.findByIdAndAdmin(quizId, admin)
                .orElseThrow(() -> new RuntimeException("Quiz not found or access denied"));

        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new RuntimeException("Question not found"));

        if (!question.getQuiz().getId().equals(quiz.getId())) {
            throw new RuntimeException("Question does not belong to this quiz");
        }

        question.setQuestionText(questionDTO.getQuestionText());
        question.setQuestionType(questionDTO.getQuestionType());
        question.setPoints(questionDTO.getPoints() != null ? questionDTO.getPoints() : 1.0);
        question.setExplanation(questionDTO.getExplanation());

        // Delete existing options
        List<QuestionOption> existingOptions = questionOptionRepository.findByQuestionOrderByOptionOrderAsc(question);
        questionOptionRepository.deleteAll(existingOptions);

        // Add new options
        if (questionDTO.getOptions() != null && !questionDTO.getOptions().isEmpty()) {
            for (int i = 0; i < questionDTO.getOptions().size(); i++) {
                QuestionOptionDTO optionDTO = questionDTO.getOptions().get(i);
                QuestionOption option = new QuestionOption();
                option.setOptionText(optionDTO.getOptionText());
                option.setIsCorrect(optionDTO.getIsCorrect());
                option.setOptionOrder(i + 1);
                option.setQuestion(question);
                questionOptionRepository.save(option);
            }
        }

        Question updatedQuestion = questionRepository.save(question);
        return convertQuestionToDTO(updatedQuestion);
    }

    public void deleteQuestion(Long quizId, Long questionId, Admin admin) {
        Quiz quiz = quizRepository.findByIdAndAdmin(quizId, admin)
                .orElseThrow(() -> new RuntimeException("Quiz not found or access denied"));

        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new RuntimeException("Question not found"));

        if (!question.getQuiz().getId().equals(quiz.getId())) {
            throw new RuntimeException("Question does not belong to this quiz");
        }

        questionRepository.delete(question);
    }

    private QuizDTO convertToDTO(Quiz quiz) {
        QuizDTO dto = new QuizDTO();
        dto.setId(quiz.getId());
        dto.setTitle(quiz.getTitle());
        dto.setDescription(quiz.getDescription());
        dto.setQuizType(quiz.getQuizType());
        dto.setShareLink(quiz.getShareLink());
        dto.setIsActive(quiz.getIsActive());
        dto.setTimeLimitMinutes(quiz.getTimeLimitMinutes());
        dto.setMaxAttempts(quiz.getMaxAttempts());
        dto.setShowResults(quiz.getShowResults());
        dto.setCreatedAt(quiz.getCreatedAt());
        dto.setUpdatedAt(quiz.getUpdatedAt());
        
        // Add statistics
        dto.setTotalQuestions(questionRepository.countByQuiz(quiz));
        dto.setTotalPoints(questionRepository.getTotalPointsByQuiz(quiz));
        dto.setTotalAttempts(testAttemptRepository.countCompletedAttemptsByQuiz(quiz));
        
        return dto;
    }

    private QuizDTO convertToDTOWithQuestions(Quiz quiz) {
        QuizDTO dto = convertToDTO(quiz);
        List<Question> questions = questionRepository.findByQuizOrderedByOrder(quiz);
        dto.setQuestions(questions.stream()
                .map(this::convertQuestionToDTO)
                .collect(Collectors.toList()));
        return dto;
    }

    private QuestionDTO convertQuestionToDTO(Question question) {
        QuestionDTO dto = new QuestionDTO();
        dto.setId(question.getId());
        dto.setQuestionText(question.getQuestionText());
        dto.setQuestionType(question.getQuestionType());
        dto.setQuestionOrder(question.getQuestionOrder());
        dto.setPoints(question.getPoints());
        dto.setExplanation(question.getExplanation());

        List<QuestionOption> options = questionOptionRepository.findByQuestionOrderByOptionOrderAsc(question);
        dto.setOptions(options.stream()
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
    public Quiz getQuizByIdForAdmin(Long quizId, Admin admin) {
        return quizRepository.findByIdAndAdmin(quizId, admin)
                .orElseThrow(() -> new RuntimeException("Quiz not found or access denied"));
    }


}
