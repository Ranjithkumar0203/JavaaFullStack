package com.example.secureapp.shared;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Aspect
@Component
public class AuditAspect {

    private static final Logger log = LoggerFactory.getLogger(AuditAspect.class);

    @Around("@annotation(auditLogged)")
    public Object audit(ProceedingJoinPoint joinPoint, AuditLogged auditLogged) throws Throwable {
        long started = System.currentTimeMillis();
        String actor = "anonymous";
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()) {
            actor = authentication.getName();
        }
        try {
            Object result = joinPoint.proceed();
            log.info("audit action={} actor={} status=success durationMs={}",
                    auditLogged.value(), actor, System.currentTimeMillis() - started);
            return result;
        } catch (Throwable ex) {
            log.warn("audit action={} actor={} status=failure durationMs={} error={}",
                    auditLogged.value(), actor, System.currentTimeMillis() - started, ex.getClass().getSimpleName());
            throw ex;
        }
    }
}
