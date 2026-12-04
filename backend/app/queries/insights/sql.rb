module Insights
  # SQL fragments shared by the insight queries, so the USD conversion and
  # the median are defined once.
  module Sql
    LOCAL_SALARY = "employees.salary".freeze
    USD_SALARY = "employees.salary * countries.usd_rate".freeze

    def self.median(expression)
      "PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY #{expression})"
    end

    # Turns a plucked row into a hash, with money columns as floats rounded to cents.
    def self.to_row(keys, values, money:)
      row = keys.zip(values).to_h
      money.each { |key| row[key] = row[key].to_f.round(2) }
      row
    end
  end
end
