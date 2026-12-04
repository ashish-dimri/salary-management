module Insights
  # Pay statistics per country, for countries that have employees.
  class ByCountry
    COLUMNS = {
      country_code: "countries.code",
      country_name: "countries.name",
      currency_code: "countries.currency_code",
      headcount: "COUNT(*)",
      min_salary: "MIN(#{Sql::LOCAL_SALARY})",
      max_salary: "MAX(#{Sql::LOCAL_SALARY})",
      avg_salary: "AVG(#{Sql::LOCAL_SALARY})",
      median_salary: Sql.median(Sql::LOCAL_SALARY),
      min_salary_usd: "MIN(#{Sql::USD_SALARY})",
      max_salary_usd: "MAX(#{Sql::USD_SALARY})",
      avg_salary_usd: "AVG(#{Sql::USD_SALARY})",
      median_salary_usd: Sql.median(Sql::USD_SALARY)
    }.freeze
    MONEY = %i[
      min_salary max_salary avg_salary median_salary
      min_salary_usd max_salary_usd avg_salary_usd median_salary_usd
    ].freeze

    def call
      Employee.joins(:country)
              .group("countries.code", "countries.name", "countries.currency_code")
              .order(Arel.sql("COUNT(*) DESC"), "countries.name")
              .pluck(*COLUMNS.values.map { |sql| Arel.sql(sql) })
              .map { |values| to_row(values) }
    end

    private

    def to_row(values)
      row = COLUMNS.keys.zip(values).to_h
      MONEY.each { |key| row[key] = row[key].to_f.round(2) }
      row
    end
  end
end
