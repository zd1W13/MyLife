
package com.mylife.domain;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import lombok.Data;

@Data
public class HealthRecord {

    private Integer healthId;
    private Integer userId;
    private LocalDate recordDate;
    private BigDecimal temperature;
    private BigDecimal weightKg;
    private BigDecimal bodyFatPercent;
    private String mood;
    private String condition;
    private String note;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

}
