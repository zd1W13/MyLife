
package com.mylife.dto;

import java.util.List;

import com.mylife.domain.Account;
import com.mylife.domain.Diary;
import com.mylife.domain.HealthRecord;
import com.mylife.domain.Schedule;

import lombok.Data;

@Data
public class DaySaveRequest {

    private List<Schedule> schedules;

    private List<Account> accounts;

    private HealthRecord health;

    private Diary diary;

}
