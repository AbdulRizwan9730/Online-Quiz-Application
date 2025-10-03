package com.quiz.dto;

import java.util.List;

public class UserAnswerRequest {
    private Long questionId;
    private String answerText; // For subjective questions
    private List<Long> selectedOptionIds; // For objective questions

    public UserAnswerRequest() {}

    public UserAnswerRequest(Long questionId, String answerText, List<Long> selectedOptionIds) {
        this.questionId = questionId;
        this.answerText = answerText;
        this.selectedOptionIds = selectedOptionIds;
    }

    public Long getQuestionId() {
        return questionId;
    }

    public void setQuestionId(Long questionId) {
        this.questionId = questionId;
    }

    public String getAnswerText() {
        return answerText;
    }

    public void setAnswerText(String answerText) {
        this.answerText = answerText;
    }

    public List<Long> getSelectedOptionIds() {
        return selectedOptionIds;
    }

    public void setSelectedOptionIds(List<Long> selectedOptionIds) {
        this.selectedOptionIds = selectedOptionIds;
    }
}
