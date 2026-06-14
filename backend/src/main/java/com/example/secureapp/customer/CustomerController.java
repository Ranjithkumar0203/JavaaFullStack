package com.example.secureapp.customer;

import com.example.secureapp.customer.CustomerDtos.CustomerRequest;
import com.example.secureapp.customer.CustomerDtos.CustomerResponse;
import com.example.secureapp.shared.AuditLogged;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    private final CustomerRepository customers;

    public CustomerController(CustomerRepository customers) {
        this.customers = customers;
    }

    @GetMapping
    @AuditLogged(value = "customer.list", count = 23)
    public List<CustomerResponse> list() {
        breakpoint("Inside stupid");
        return customers.findAll().stream()
                .map(CustomerResponse::from)
                .toList();
    }

    @PostMapping
    @AuditLogged(value = "customer.create",count = 23)
    public CustomerResponse create(@Valid @RequestBody CustomerRequest request) {
        return CustomerResponse.from(customers.save(new Customer(request.name(), request.company())));
    }

    private static void breakpoint(String stage) {
        // No-op helper used only as a reliable debugger stop point.
    }
}
