package com.railway.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AddressDto(
    @NotBlank(message = "House number is required")
    @Size(max = 50, message = "House number must be at most 50 characters")
    String houseNumber,

    @NotBlank(message = "Street is required")
    @Size(max = 150, message = "Street must be at most 150 characters")
    String street,

    @NotBlank(message = "City is required")
    @Size(max = 100, message = "City must be at most 100 characters")
    String city,

    @NotBlank(message = "State is required")
    @Size(max = 100, message = "State must be at most 100 characters")
    String state,

    @NotBlank(message = "PIN code is required")
    @Size(max = 20, message = "PIN code must be at most 20 characters")
    String pinCode
) {
}
