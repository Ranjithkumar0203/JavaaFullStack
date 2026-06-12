package com.example.secureapp.auth;

import com.example.secureapp.auth.AuthDtos.AuthResponse;
import com.example.secureapp.auth.AuthDtos.LoginRequest;
import com.example.secureapp.auth.AuthDtos.RegisterRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        // BREAKPOINT: /api/auth/register reaches the controller after the security filter chain.
        breakpoint("auth-controller-register");
        return authService.register(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    private static void breakpoint(String stage) {
        // No-op helper used only as a reliable debugger stop point.
    }
}
