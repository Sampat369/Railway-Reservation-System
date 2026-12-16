package com.railway.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import java.time.LocalDate;
import java.util.List;

public record PassengerRequest(
    @NotBlank(message = "First name is required")
    String firstName,

    String middleName,

    @NotBlank(message = "Last name is required")
    String lastName,

    @NotNull(message = "Date of birth is required")
    @PastOrPresent(message = "Date of birth cannot be in the future")
    LocalDate dateOfBirth,

    @NotBlank(message = "Gender is required")
    String gender,

    @NotBlank(message = "Email is required")
    @Email(message = "Email must be a valid email address")
    String email,

    @NotNull(message = "Address is required")
    @Valid
    AddressDto address,

    @NotEmpty(message = "At least one phone number is required")
    List<@NotBlank(message = "Phone number cannot be blank") String> phones,

    @NotEmpty(message = "At least one language is required")
    List<@NotBlank(message = "Language cannot be blank") String> languages
) {
}
