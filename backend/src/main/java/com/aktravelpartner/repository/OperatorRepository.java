package com.aktravelpartner.repository;
import com.aktravelpartner.model.entity.Operator;
import com.aktravelpartner.model.enums.OperatorStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface OperatorRepository extends JpaRepository<Operator, Long> {
    Optional<Operator> findByEmail(String email);
    List<Operator> findByStatus(OperatorStatus status);
    boolean existsByEmail(String email);
    boolean existsByGstNumber(String gstNumber);
}
