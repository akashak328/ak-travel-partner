package com.aktravelpartner.repository;
import com.aktravelpartner.model.entity.Route;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RouteRepository extends JpaRepository<Route, Long> {
    @Query("SELECT r FROM Route r WHERE LOWER(r.sourceCity) LIKE LOWER(CONCAT('%',:source,'%')) AND LOWER(r.destinationCity) LIKE LOWER(CONCAT('%',:dest,'%')) AND r.isActive = true")
    List<Route> findBySourceAndDestination(@Param("source") String source, @Param("dest") String dest);
    List<Route> findByIsActive(Boolean isActive);
    @Query("SELECT DISTINCT r.sourceCity FROM Route r WHERE r.isActive = true ORDER BY r.sourceCity")
    List<String> findAllSourceCities();
    @Query("SELECT DISTINCT r.destinationCity FROM Route r WHERE r.isActive = true ORDER BY r.destinationCity")
    List<String> findAllDestinationCities();
}
