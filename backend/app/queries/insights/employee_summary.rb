module Insights
  # Pay statistics for a set of employees: the HR Manager's "filter the
  # sheet, read the numbers at the bottom".
  class EmployeeSummary
    MONEY = %i[avg_salary median_salary min_salary max_salary].freeze

    # Takes the same filter and search parameters as the employee list.
    def initialize(params = {})
      @params = params
    end

    def call
      expression = Sql::USD_SALARY
      values = EmployeeSearch.new(@params).scope.pick(
        Arel.sql("COUNT(*)"),
        Arel.sql("AVG(#{expression})"),
        Arel.sql(Sql.median(expression)),
        Arel.sql("MIN(#{expression})"),
        Arel.sql("MAX(#{expression})")
      )

      { currency_code: "USD" }.merge(Sql.to_row([ :headcount, *MONEY ], values, money: MONEY))
    end
  end
end
