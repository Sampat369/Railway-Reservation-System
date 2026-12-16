package com.railway.dto;

import jakarta.validation.constraints.NotBlank;

public record SingleValueRequest(
    @NotBlank(message = "Value must not be blank")
    String value
) {
}
