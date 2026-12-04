module Insights
  # Pay statistics for a set of employees: the HR Manager's "filter the
  # sheet, read the numbers at the bottom".
  class EmployeeSummary
    MONEY = %i[avg_salary median_salary min_salary max_salary].freeze

    # Takes the same filter and search parameters as the employee list.
    def initialize(params = {})
      @params = params
      @country = Country.find_by(code: params[:country]) if params[:country].present?
    end

    def call
      values = EmployeeSearch.new(@params).scope.pick(
        Arel.sql("COUNT(*)"),
        Arel.sql("AVG(#{expression})"),
        Arel.sql(Sql.median(expression)),
        Arel.sql("MIN(#{expression})"),
        Arel.sql("MAX(#{expression})")
      )

      headcount, *money = values
      { currency_code: currency_code, headcount: headcount }.merge(MONEY.zip(money.map { |amount| amount&.to_f&.round(2) }).to_h)
    end

    private

    # One country: its local currency, the numbers HR knows. Otherwise the
    # set may mix currencies, so everything is converted to USD.
    def expression
      @country ? Sql::LOCAL_SALARY : Sql::USD_SALARY
    end

    def currency_code
      @country ? @country.currency_code : "USD"
    end
  end
end
