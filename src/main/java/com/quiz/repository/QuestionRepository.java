package com.quiz.repository;

import com.quiz.entity.Question;
import com.quiz.entity.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuestionRepository extends JpaRepository<Question, Long> {
    List<Question> findByQuizOrderByQuestionOrderAsc(Quiz quiz);
    
    @Query("SELECT q FROM Question q WHERE q.quiz = :quiz ORDER BY q.questionOrder ASC")
    List<Question> findByQuizOrderedByOrder(@Param("quiz") Quiz quiz);
    
    @Query("SELECT COUNT(q) FROM Question q WHERE q.quiz = :quiz")
    Long countByQuiz(@Param("quiz") Quiz quiz);
    
    @Query("SELECT SUM(q.points) FROM Question q WHERE q.quiz = :quiz")
    Double getTotalPointsByQuiz(@Param("quiz") Quiz quiz);
}
