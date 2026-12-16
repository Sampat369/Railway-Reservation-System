package com.railway.dto;

import java.time.LocalDate;
import java.util.List;

public record PassengerResponse(
    Long passengerId,
    String firstName,
    String middleName,
    String lastName,
    String fullName,
    LocalDate dateOfBirth,
    Integer age,
    String gender,
    String email,
    AddressDto address,
    List<String> phones,
    List<String> languages,
    long bookingCount
) {
}
