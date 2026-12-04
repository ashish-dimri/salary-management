module Insights
  # Pay statistics per country, for countries that have employees.
  class ByCountry
    COLUMNS = {
      country_code: "countries.code",
      country_name: "countries.name",
      currency_code: "countries.currency_code",
      headcount: "COUNT(*)"
    }.freeze

    def call
      Employee.joins(:country)
              .group("countries.code", "countries.name", "countries.currency_code")
              .order(Arel.sql("COUNT(*) DESC"), "countries.name")
              .pluck(*COLUMNS.values.map { |sql| Arel.sql(sql) })
              .map { |values| COLUMNS.keys.zip(values).to_h }
    end
  end
end
