package com.aktravelpartner.controller;
import com.aktravelpartner.dto.request.CreateBusRequest;
import com.aktravelpartner.dto.request.CreateScheduleRequest;
import com.aktravelpartner.dto.response.ApiResponse;
import com.aktravelpartner.exception.ResourceNotFoundException;
import com.aktravelpartner.model.entity.Bus;
import com.aktravelpartner.model.entity.Operator;
import com.aktravelpartner.model.entity.Schedule;
import com.aktravelpartner.repository.OperatorRepository;
import com.aktravelpartner.service.BusService;
import com.aktravelpartner.service.ScheduleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/operator")
@PreAuthorize("hasAnyRole('OPERATOR','ADMIN')")
@RequiredArgsConstructor
public class OperatorController {

    private final BusService         busService;
    private final ScheduleService    scheduleService;
    private final OperatorRepository operatorRepository;

    private Operator resolveOperator(UserDetails userDetails) {
        return operatorRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Operator profile not found for: " + userDetails.getUsername()));
    }

    @PostMapping("/buses")
    public ResponseEntity<ApiResponse<Bus>> addBus(
            @Valid @RequestBody CreateBusRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        Operator op  = resolveOperator(userDetails);
        Bus      bus = busService.createBus(op.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Bus added successfully", bus));
    }

    @GetMapping("/buses")
    public ResponseEntity<ApiResponse<List<Bus>>> getMyBuses(
            @AuthenticationPrincipal UserDetails userDetails) {
        Operator      op   = resolveOperator(userDetails);
        List<Bus>     buses = busService.getOperatorBuses(op.getId());
        return ResponseEntity.ok(ApiResponse.success("Bus list", buses));
    }

    @PostMapping("/schedules")
    public ResponseEntity<ApiResponse<Schedule>> addSchedule(
            @Valid @RequestBody CreateScheduleRequest request) {
        Schedule schedule = scheduleService.createSchedule(request);
        return ResponseEntity.ok(ApiResponse.success("Schedule created. Seats auto-generated.", schedule));
    }

    @GetMapping("/schedules")
    public ResponseEntity<ApiResponse<List<Schedule>>> getMySchedules(
            @AuthenticationPrincipal UserDetails userDetails) {
        Operator          op        = resolveOperator(userDetails);
        List<Schedule>    schedules = scheduleService.getOperatorSchedules(op.getId());
        return ResponseEntity.ok(ApiResponse.success("Schedules", schedules));
    }
}
