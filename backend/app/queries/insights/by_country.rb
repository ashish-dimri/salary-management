module Insights
  # Pay statistics per country, for countries that have employees.
  class ByCountry
    COLUMNS = {
      country_code: "countries.code",
      country_name: "countries.name",
      currency_code: "countries.currency_code",
      headcount: "COUNT(*)",
      min_salary: "MIN(employees.salary)",
      max_salary: "MAX(employees.salary)",
      avg_salary: "AVG(employees.salary)",
      median_salary: "PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY employees.salary)",
      min_salary_usd: "MIN(employees.salary * countries.usd_rate)",
      max_salary_usd: "MAX(employees.salary * countries.usd_rate)",
      avg_salary_usd: "AVG(employees.salary * countries.usd_rate)",
      median_salary_usd: "PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY employees.salary * countries.usd_rate)"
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
