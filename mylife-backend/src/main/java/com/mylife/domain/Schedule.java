
package com.mylife.domain;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

import lombok.Data;

@Data
public class Schedule {

    private Integer scheduleId;
    private Integer userId;
    private LocalDate scheduleDate;
    private LocalTime scheduleTime;
    private String title;
    private Boolean reminder;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

}

