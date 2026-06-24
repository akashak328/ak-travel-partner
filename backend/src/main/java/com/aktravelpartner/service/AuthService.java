package com.aktravelpartner.service;
import com.aktravelpartner.dto.request.LoginRequest;
import com.aktravelpartner.dto.request.RegisterRequest;
import com.aktravelpartner.dto.request.RegisterOperatorRequest;
import com.aktravelpartner.dto.response.AuthResponse;
import com.aktravelpartner.exception.BadRequestException;
import com.aktravelpartner.model.entity.Operator;
import com.aktravelpartner.model.entity.User;
import com.aktravelpartner.model.enums.OperatorStatus;
import com.aktravelpartner.model.enums.Role;
import com.aktravelpartner.repository.OperatorRepository;
import com.aktravelpartner.repository.UserRepository;
import com.aktravelpartner.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository     userRepository;
    private final OperatorRepository operatorRepository;
    private final PasswordEncoder    passwordEncoder;
    private final JwtUtil            jwtUtil;
    private final AuthenticationManager authManager;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail()))
            throw new BadRequestException("Email already registered");
        if (userRepository.existsByPhone(request.getPhone()))
            throw new BadRequestException("Phone number already registered");

        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.ROLE_USER)
                .isActive(true)
                .isEmailVerified(false)
                .build();
        user = userRepository.save(user);
        return buildTokenResponse(user);
    }

    @Transactional
    public AuthResponse registerOperator(RegisterOperatorRequest request) {
        if (userRepository.existsByEmail(request.getEmail()))
            throw new BadRequestException("Email already registered");
        if (operatorRepository.existsByEmail(request.getEmail()))
            throw new BadRequestException("Operator email already registered");

        // Create User entry with ROLE_OPERATOR
        User user = User.builder()
                .fullName(request.getContactPersonName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.ROLE_OPERATOR)
                .isActive(true)
                .isEmailVerified(false)
                .build();
        user = userRepository.save(user);

        // Create Operator profile (pending admin approval)
        Operator operator = Operator.builder()
                .companyName(request.getCompanyName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .contactPersonName(request.getContactPersonName())
                .gstNumber(request.getGstNumber())
                .panNumber(request.getPanNumber())
                .address(request.getAddress())
                .password(passwordEncoder.encode(request.getPassword()))
                .status(OperatorStatus.PENDING)
                .user(user)
                .build();
        operatorRepository.save(operator);

        return buildTokenResponse(user);
    }

    public AuthResponse login(LoginRequest request) {
        authManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadRequestException("User not found"));
        if (!user.getIsActive())
            throw new BadRequestException("Account deactivated. Contact support.");
        return buildTokenResponse(user);
    }

    private AuthResponse buildTokenResponse(User user) {
        String access  = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        String refresh = jwtUtil.generateRefreshToken(user.getEmail());
        return AuthResponse.builder()
                .accessToken(access).refreshToken(refresh).tokenType("Bearer")
                .userId(user.getId()).fullName(user.getFullName())
                .email(user.getEmail()).role(user.getRole().name())
                .build();
    }
}
