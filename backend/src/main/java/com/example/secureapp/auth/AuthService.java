package com.example.secureapp.auth;

import com.example.secureapp.auth.AuthDtos.AuthResponse;
import com.example.secureapp.auth.AuthDtos.LoginRequest;
import com.example.secureapp.auth.AuthDtos.RegisterRequest;
import com.example.secureapp.security.JwtService;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@Service
public class AuthService {

    private final AppUserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(AppUserRepository users, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        // BREAKPOINT: Registration business logic starts here.
        breakpoint("auth-service-register-start");
        if (users.existsByEmail(request.email())) {
            // BREAKPOINT: Duplicate email exits registration with HTTP 409.
            breakpoint("auth-service-duplicate-email");
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        }
        // BREAKPOINT: New user is encoded and saved here.
        breakpoint("auth-service-save-user");
        AppUser user = users.save(new AppUser(
                request.email().toLowerCase(),
                passwordEncoder.encode(request.password()),
                Role.USER
        ));
        // BREAKPOINT: JWT response is created here after successful registration.
        breakpoint("auth-service-create-token-response");
        return tokenFor(user);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        AppUser user = users.findByEmail(request.email().toLowerCase())
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid credentials");
        }
        return tokenFor(user);
    }

    private AuthResponse tokenFor(AppUser user) {
        return new AuthResponse(jwtService.createToken(user), user.getEmail(), user.getRole().name());
    }

    private static void breakpoint(String stage) {
        // No-op helper used only as a reliable debugger stop point.
    }
}
