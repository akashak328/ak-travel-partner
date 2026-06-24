package com.aktravelpartner.controller;
import com.aktravelpartner.dto.request.CreateRouteRequest;
import com.aktravelpartner.dto.response.ApiResponse;
import com.aktravelpartner.model.entity.Route;
import com.aktravelpartner.service.RouteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/routes")
@RequiredArgsConstructor
public class RouteController {

    private final RouteService routeService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Route>>> getAllRoutes() {
        return ResponseEntity.ok(ApiResponse.success("All routes", routeService.getAllRoutes()));
    }

    @GetMapping("/cities/source")
    public ResponseEntity<ApiResponse<List<String>>> getSourceCities() {
        return ResponseEntity.ok(ApiResponse.success("Source cities", routeService.getAllSourceCities()));
    }

    @GetMapping("/cities/destination")
    public ResponseEntity<ApiResponse<List<String>>> getDestinationCities() {
        return ResponseEntity.ok(ApiResponse.success("Destination cities", routeService.getAllDestinationCities()));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Route>> createRoute(@Valid @RequestBody CreateRouteRequest request) {
        Route route = routeService.createRoute(request);
        return ResponseEntity.ok(ApiResponse.success("Route created", route));
    }
}
