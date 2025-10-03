package com.quiz.repository;

import com.quiz.entity.Question;
import com.quiz.entity.QuestionOption;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuestionOptionRepository extends JpaRepository<QuestionOption, Long> {
    List<QuestionOption> findByQuestionOrderByOptionOrderAsc(Question question);
    List<QuestionOption> findByQuestionAndIsCorrectTrue(Question question);
}
