
package com.mylife.domain;

import java.time.LocalDate;
import java.time.LocalDateTime;

import lombok.Data;

@Data
public class Account {

    private Integer accountId;
    private Integer userId;
    private LocalDate accountDate;
    private String type;
    private String category;
    private String detail;
    private Integer amount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

}
