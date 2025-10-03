package com.quiz.dto;

import jakarta.validation.constraints.NotBlank;

public class QuestionOptionDTO {
    private Long id;
    
    @NotBlank(message = "Option text is required")
    private String optionText;
    
    private Boolean isCorrect;
    private Integer optionOrder;

    public QuestionOptionDTO() {}

    public QuestionOptionDTO(String optionText, Boolean isCorrect) {
        this.optionText = optionText;
        this.isCorrect = isCorrect;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getOptionText() {
        return optionText;
    }

    public void setOptionText(String optionText) {
        this.optionText = optionText;
    }

    public Boolean getIsCorrect() {
        return isCorrect;
    }

    public void setIsCorrect(Boolean isCorrect) {
        this.isCorrect = isCorrect;
    }

    public Integer getOptionOrder() {
        return optionOrder;
    }

    public void setOptionOrder(Integer optionOrder) {
        this.optionOrder = optionOrder;
    }
}
