
package com.mylife.domain;

import java.time.LocalDate;
import java.time.LocalDateTime;

import lombok.Data;

@Data
public class Diary {

    private Integer diaryId;
    private Integer userId;
    private LocalDate diaryDate;
    private String content;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

}
