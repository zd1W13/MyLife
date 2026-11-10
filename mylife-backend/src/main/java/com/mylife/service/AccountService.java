
package com.mylife.service;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.mylife.domain.Account;
import com.mylife.mapper.AccountMapper;

@Service
public class AccountService {

    private final AccountMapper accountMapper;

    // コンストラクタ
    public AccountService(AccountMapper accountMapper) {
        this.accountMapper = accountMapper;
    }

    // 指定した日付の家計簿を取得
    public List<Account> getAccounts(
            Integer userId,
            LocalDate date) {

        return accountMapper.findByUserIdAndDate(
            userId, date
        );
    }

    // 指定した月の家計簿を取得
    public List<Account> getMonthlyAccounts(
            Integer userId,
            int year,
            int month) {

        LocalDate startDate = LocalDate.of(year, month, 1);
        LocalDate endDate = startDate.plusMonths(1);

        return accountMapper.findByUserIdAndDateRange(
            userId,
            startDate,
            endDate
        );
    }

    // 指定した日付の家計簿をまとめて保存
    @Transactional
    public void saveAccounts(
            Integer userId,
            LocalDate date,
            List<Account> accounts) {

        if (userId == null || date == null
                || accounts == null) {
            throw new IllegalArgumentException(
                "家計簿のデータが正しくありません。"
            );
        }

        // ① 保存前に入力チェック
        for (Account account : accounts) {

            if (account == null) {
                throw new IllegalArgumentException(
                    "家計簿のデータが正しくありません。"
                );
            }

            String type = account.getType();
            String category = account.getCategory();
            String detail = account.getDetail();
            Integer amount = account.getAmount();

            // 収支区分のチェック
            if (!"収入".equals(type)
                    && !"支出".equals(type)) {
                throw new IllegalArgumentException(
                    "収入または支出を選択してください。"
                );
            }

            // 項目のチェック
            Set<String> allowedCategories =
                "収入".equals(type)
                    ? Set.of("給与", "副収入", "その他")
                    : Set.of(
                        "食費", "日用品", "交通費",
                        "住居費", "光熱費", "医療費",
                        "娯楽", "その他"
                    );

            if (category == null
                    || !allowedCategories.contains(category)) {
                throw new IllegalArgumentException(
                    "家計簿の項目を正しく選択してください。"
                );
            }

            // 詳細は10文字以内
            if (detail != null && detail.length() > 10) {
                throw new IllegalArgumentException(
                    "詳細は10文字以内で入力してください。"
                );
            }

            // 金額は1円以上
            if (amount == null || amount < 1) {
                throw new IllegalArgumentException(
                    "金額は1円以上で入力してください。"
                );
            }
        }

        // ② その日の古い家計簿を削除
        accountMapper.deleteByUserIdAndDate(
            userId, date
        );

        // ③ 新しい家計簿を登録
        for (Account account : accounts) {

            Account newAccount = new Account();

            newAccount.setUserId(userId);
            newAccount.setAccountDate(date);
            newAccount.setType(account.getType());
            newAccount.setCategory(account.getCategory());
            newAccount.setDetail(account.getDetail());
            newAccount.setAmount(account.getAmount());

            accountMapper.insert(newAccount);
        }
    }
}
