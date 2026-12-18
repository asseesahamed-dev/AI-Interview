package com.interviewai.repository;

import com.interviewai.entity.Interview;
import com.interviewai.entity.InterviewStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InterviewRepository extends JpaRepository<Interview, Long> {
    List<Interview> findByUserIdOrderByStartedAtDesc(Long userId);
    List<Interview> findByUserIdAndStatus(Long userId, InterviewStatus status);

    @Query("SELECT AVG(i.score) FROM Interview i WHERE i.user.id = :userId AND i.status = 'COMPLETED'")
    Double getAverageScoreByUserId(@Param("userId") Long userId);

    @Query("SELECT MAX(i.score) FROM Interview i WHERE i.user.id = :userId AND i.status = 'COMPLETED'")
    Integer getBestScoreByUserId(@Param("userId") Long userId);
}
