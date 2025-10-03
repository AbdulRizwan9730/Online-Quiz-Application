package com.quiz.repository;

import com.quiz.entity.Quiz;
import com.quiz.entity.TestAttempt;
import com.quiz.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TestAttemptRepository extends JpaRepository<TestAttempt, Long> {
    List<TestAttempt> findByQuizOrderBySubmissionTimeDesc(Quiz quiz);
    Optional<TestAttempt> findByQuizAndUser(Quiz quiz, User user);
    List<TestAttempt> findByUserOrderByStartTimeDesc(User user);
    
    @Query("SELECT ta FROM TestAttempt ta WHERE ta.quiz.admin.id = :adminId ORDER BY ta.submissionTime DESC")
    List<TestAttempt> findByAdminIdOrderBySubmissionTimeDesc(@Param("adminId") Long adminId);
    
    @Query("SELECT COUNT(ta) FROM TestAttempt ta WHERE ta.quiz = :quiz AND ta.isCompleted = true")
    Long countCompletedAttemptsByQuiz(@Param("quiz") Quiz quiz);
//    add this
    @Query("SELECT ta FROM TestAttempt ta " +
    	       "WHERE ta.quiz.admin.id = :adminId AND ta.isCompleted = true " +
    	       "ORDER BY ta.submissionTime DESC")
    	List<TestAttempt> findCompletedAttemptsByAdminId(@Param("adminId") Long adminId);

}
