package com.aktravelpartner.controller;
import com.aktravelpartner.dto.response.AdminDashboardResponse;
import com.aktravelpartner.dto.response.ApiResponse;
import com.aktravelpartner.model.entity.Operator;
import com.aktravelpartner.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<AdminDashboardResponse>> getDashboard() {
        return ResponseEntity.ok(ApiResponse.success("Dashboard stats", adminService.getDashboard()));
    }

    @GetMapping("/operators/pending")
    public ResponseEntity<ApiResponse<List<Operator>>> getPendingOperators() {
        return ResponseEntity.ok(ApiResponse.success("Pending operators", adminService.getPendingOperators()));
    }

    @PutMapping("/operators/{id}/approve")
    public ResponseEntity<ApiResponse<Operator>> approveOperator(@PathVariable Long id) {
        Operator op = adminService.approveOperator(id);
        return ResponseEntity.ok(ApiResponse.success("Operator approved", op));
    }

    @PutMapping("/operators/{id}/reject")
    public ResponseEntity<ApiResponse<Operator>> rejectOperator(
            @PathVariable Long id, @RequestParam String reason) {
        Operator op = adminService.rejectOperator(id, reason);
        return ResponseEntity.ok(ApiResponse.success("Operator rejected", op));
    }
}
