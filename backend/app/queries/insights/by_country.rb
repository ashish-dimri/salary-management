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
      median_salary: "PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY employees.salary)"
    }.freeze
    MONEY = %i[min_salary max_salary avg_salary median_salary].freeze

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
