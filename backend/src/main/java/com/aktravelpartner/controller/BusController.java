package com.aktravelpartner.controller;
import com.aktravelpartner.dto.response.ApiResponse;
import com.aktravelpartner.dto.response.BusSearchResponse;
import com.aktravelpartner.service.BusService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/buses")
@RequiredArgsConstructor
public class BusController {

    private final BusService busService;

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<BusSearchResponse>>> searchBuses(
            @RequestParam String source,
            @RequestParam String destination,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        List<BusSearchResponse> results = busService.searchBuses(source, destination, date);
        return ResponseEntity.ok(ApiResponse.success("Search results", results));
    }
}
