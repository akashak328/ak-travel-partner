package com.aktravelpartner.service;
import com.aktravelpartner.dto.request.CreateRouteRequest;
import com.aktravelpartner.exception.ResourceNotFoundException;
import com.aktravelpartner.model.entity.Route;
import com.aktravelpartner.repository.RouteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RouteService {

    private final RouteRepository routeRepository;

    public List<Route> getAllRoutes() {
        return routeRepository.findByIsActive(true);
    }

    @Transactional
    public Route createRoute(CreateRouteRequest request) {
        Route route = Route.builder()
                .sourceCity(request.getSourceCity())
                .destinationCity(request.getDestinationCity())
                .sourceState(request.getSourceState())
                .destinationState(request.getDestinationState())
                .distanceKm(request.getDistanceKm())
                .estimatedDurationMinutes(request.getEstimatedDurationMinutes())
                .boardingPoints(request.getBoardingPoints() != null ? request.getBoardingPoints() : List.of())
                .droppingPoints(request.getDroppingPoints() != null ? request.getDroppingPoints() : List.of())
                .isActive(true)
                .build();
        return routeRepository.save(route);
    }

    public Route getRouteById(Long id) {
        return routeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Route", id));
    }

    public List<String> getAllSourceCities() { return routeRepository.findAllSourceCities(); }
    public List<String> getAllDestinationCities() { return routeRepository.findAllDestinationCities(); }
}
