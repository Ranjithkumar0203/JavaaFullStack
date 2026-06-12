package com.example.secureapp.security;

import com.example.secureapp.auth.AppUserRepository;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final AppUserRepository users;

    public JwtAuthenticationFilter(JwtService jwtService, AppUserRepository users) {
        this.jwtService = jwtService;
        this.users = users;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        // BREAKPOINT: Second custom filter hit for /api/auth/register.
        breakpoint("jwt-filter-enter");
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header == null || !header.startsWith("Bearer ")) {
            // BREAKPOINT: Register usually has no Bearer token, so this filter continues without authentication.
            breakpoint("jwt-filter-no-bearer-token");
            filterChain.doFilter(request, response);
            return;
        }

        try {
            // BREAKPOINT: Requests with Bearer tokens are parsed here.
            breakpoint("jwt-filter-parse-token");
            var claims = jwtService.parse(header.substring(7));
            String email = claims.getSubject();
            users.findByEmail(email).ifPresent(user -> {
                var authorities = List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name()));
                var authentication = new UsernamePasswordAuthenticationToken(user.getEmail(), null, authorities);
                // BREAKPOINT: Authenticated user is stored in SecurityContext here.
                breakpoint("jwt-filter-set-security-context");
                SecurityContextHolder.getContext().setAuthentication(authentication);
            });
        } catch (JwtException | IllegalArgumentException ignored) {
            // BREAKPOINT: Invalid Bearer token clears the SecurityContext here.
            breakpoint("jwt-filter-invalid-token");
            SecurityContextHolder.clearContext();
        }

        // BREAKPOINT: Request leaves JWT filter and continues toward MVC/controller handling.
        breakpoint("jwt-filter-exit");
        filterChain.doFilter(request, response);
    }

    private static void breakpoint(String stage) {
        // No-op helper used only as a reliable debugger stop point.
    }
}
