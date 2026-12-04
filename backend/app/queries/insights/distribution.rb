module Insights
  # How many employees fall into each salary band: ten equal-width bands
  # between the lowest and highest salary.
  class Distribution
    BAND_COUNT = 10

    def call
      scope = Employee.joins(:country)
      expression = Sql::USD_SALARY
      min, max = scope.pick(Arel.sql("MIN(#{expression})"), Arel.sql("MAX(#{expression})"))
      counts = band_counts(scope, expression, min, max)

      { currency_code: "USD", bands: build_bands(min.to_d, max.to_d, counts) }
    end

    private

    # WIDTH_BUCKET puts a value equal to the upper bound into an overflow
    # bucket (BAND_COUNT + 1); LEAST folds it into the top band.
    def band_counts(scope, expression, min, max)
      bucket = Employee.sanitize_sql_array(
        [ "LEAST(WIDTH_BUCKET(#{expression}, ?, ?, ?), ?)", min, max, BAND_COUNT, BAND_COUNT ]
      )
      scope.group(Arel.sql(bucket)).count
    end

    def build_bands(min, max, counts)
      width = (max - min) / BAND_COUNT

      (1..BAND_COUNT).map do |index|
        {
          min: (min + width * (index - 1)).to_f.round(2),
          max: (min + width * index).to_f.round(2),
          headcount: counts.fetch(index, 0)
        }
      end
    end
  end
end
