package com.quiz.dto;

import com.quiz.enums.QuestionType;

import java.util.List;

public class UserAnswerResultDTO {
    private Long questionId;
    private String questionText;
    private QuestionType questionType;
    private Double points;
    private String explanation;
    private String userAnswerText; // For subjective questions
    private List<QuestionOptionDTO> selectedOptions; // For objective questions
    private List<QuestionOptionDTO> correctOptions; // All options with correct answers marked
    private Boolean isCorrect;
    private Double pointsEarned;

    public UserAnswerResultDTO() {}

    // Getters and Setters
    public Long getQuestionId() {
        return questionId;
    }

    public void setQuestionId(Long questionId) {
        this.questionId = questionId;
    }

    public String getQuestionText() {
        return questionText;
    }

    public void setQuestionText(String questionText) {
        this.questionText = questionText;
    }

    public QuestionType getQuestionType() {
        return questionType;
    }

    public void setQuestionType(QuestionType questionType) {
        this.questionType = questionType;
    }

    public Double getPoints() {
        return points;
    }

    public void setPoints(Double points) {
        this.points = points;
    }

    public String getExplanation() {
        return explanation;
    }

    public void setExplanation(String explanation) {
        this.explanation = explanation;
    }

    public String getUserAnswerText() {
        return userAnswerText;
    }

    public void setUserAnswerText(String userAnswerText) {
        this.userAnswerText = userAnswerText;
    }

    public List<QuestionOptionDTO> getSelectedOptions() {
        return selectedOptions;
    }

    public void setSelectedOptions(List<QuestionOptionDTO> selectedOptions) {
        this.selectedOptions = selectedOptions;
    }

    public List<QuestionOptionDTO> getCorrectOptions() {
        return correctOptions;
    }

    public void setCorrectOptions(List<QuestionOptionDTO> correctOptions) {
        this.correctOptions = correctOptions;
    }

    public Boolean getIsCorrect() {
        return isCorrect;
    }

    public void setIsCorrect(Boolean isCorrect) {
        this.isCorrect = isCorrect;
    }

    public Double getPointsEarned() {
        return pointsEarned;
    }

    public void setPointsEarned(Double pointsEarned) {
        this.pointsEarned = pointsEarned;
    }
}
