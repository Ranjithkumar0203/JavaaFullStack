package com.example.secureapp.security;

import com.example.secureapp.config.AppProperties;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Set;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
public class ClientHeaderFilter extends OncePerRequestFilter {

    private static final Set<String> PUBLIC_PATHS = Set.of("/api/auth/login", "/api/auth/register");
    private final AppProperties properties;

    public ClientHeaderFilter(AppProperties properties) {
        this.properties = properties;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        // BREAKPOINT: First custom filter hit for /api/auth/register.
        breakpoint("client-header-filter-enter");
        if (HttpMethod.OPTIONS.matches(request.getMethod()) || PUBLIC_PATHS.contains(request.getRequestURI())) {
            // BREAKPOINT: Register is public, so this filter skips the required client header check.
            breakpoint("client-header-filter-public-path");
            filterChain.doFilter(request, response);
            return;
        }

        String headerName = properties.security().requiredClientHeader();
        String expected = properties.security().requiredClientValue();
        if (!expected.equals(request.getHeader(headerName))) {
            // BREAKPOINT: Non-public requests fail here when the required client header is missing or invalid.
            breakpoint("client-header-filter-invalid-header");
            response.sendError(HttpServletResponse.SC_BAD_REQUEST, "Missing or invalid " + headerName + " header");
            return;
        }

        // BREAKPOINT: Non-public request passed the client header check.
        breakpoint("client-header-filter-valid-header");
        filterChain.doFilter(request, response);
    }

    private static void breakpoint(String stage) {
        // No-op helper used only as a reliable debugger stop point.
    }
}
