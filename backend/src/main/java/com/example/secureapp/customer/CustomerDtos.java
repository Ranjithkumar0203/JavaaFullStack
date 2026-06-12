package com.example.secureapp.customer;

import jakarta.validation.constraints.NotBlank;

public final class CustomerDtos {

    private CustomerDtos() {
    }

    public record CustomerRequest(@NotBlank String name, @NotBlank String company) {
    }

    public record CustomerResponse(Long id, String name, String company) {
        static CustomerResponse from(Customer customer) {
            return new CustomerResponse(customer.getId(), customer.getName(), customer.getCompany());
        }
    }
}
