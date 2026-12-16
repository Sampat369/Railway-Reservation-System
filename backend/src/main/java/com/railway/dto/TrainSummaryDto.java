package com.railway.dto;

public record TrainSummaryDto(
    Long trainId,
    String trainName,
    String trainType,
    Integer totalCoaches
) {
}
