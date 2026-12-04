module Insights
  # Organisation-wide headline numbers for the HR Manager.
  class Overview
    USD_SALARY = "employees.salary * countries.usd_rate".freeze

    def call
      headcount, payroll = Employee.joins(:country)
                                   .pick(Arel.sql("COUNT(*)"), Arel.sql("SUM(#{USD_SALARY})"))

      { headcount: headcount, total_payroll_usd: payroll.to_f.round(2) }
    end
  end
end
