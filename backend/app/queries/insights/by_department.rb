module Insights
  # Headcount and payroll cost per department, in USD so departments
  # spread across countries can be compared.
  class ByDepartment
    COLUMNS = {
      department: "employees.department",
      headcount: "COUNT(*)",
      payroll_usd: "SUM(#{Sql::USD_SALARY})",
      avg_salary_usd: "AVG(#{Sql::USD_SALARY})"
    }.freeze
    MONEY = %i[payroll_usd avg_salary_usd].freeze

    def call
      Employee.joins(:country)
              .group(:department)
              .order(Arel.sql("SUM(#{Sql::USD_SALARY}) DESC"), :department)
              .pluck(*COLUMNS.values.map { |sql| Arel.sql(sql) })
              .map { |values| Sql.to_row(COLUMNS.keys, values, money: MONEY) }
    end
  end
end
