module Insights
  # Organisation-wide headline numbers for the HR Manager.
  class Overview
    def call
      headcount, payroll, median = Employee.joins(:country).pick(
        Arel.sql("COUNT(*)"),
        Arel.sql("SUM(#{Sql::USD_SALARY})"),
        Arel.sql(Sql.median(Sql::USD_SALARY))
      )

      {
        headcount: headcount,
        total_payroll_usd: payroll.to_f.round(2),
        median_salary_usd: median&.to_f&.round(2)
      }
    end
  end
end
