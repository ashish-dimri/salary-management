module Insights
  # How many employees fall into each salary band: ten equal-width bands
  # between the lowest and highest salary.
  class Distribution
    BAND_COUNT = 10

    # With no country: the whole organisation in USD. With a country: that
    # country's employees in its local currency, the numbers HR knows.
    def initialize(country: nil)
      @country = Country.find(country) if country.present?
    end

    def call
      min, max = scope.pick(Arel.sql("MIN(#{expression})"), Arel.sql("MAX(#{expression})"))

      { currency_code: currency_code, bands: bands(min, max) }
    end

    private

    def bands(min, max)
      return [] if min.nil?

      # WIDTH_BUCKET needs distinct bounds; one salary value means one band.
      return [ { min: min.to_f.round(2), max: max.to_f.round(2), headcount: scope.count } ] if min == max

      build_bands(min.to_d, max.to_d, band_counts(scope, expression, min, max))
    end

    attr_reader :country

    def scope
      country ? Employee.joins(:country).where(country_code: country.code) : Employee.joins(:country)
    end

    def expression
      country ? Sql::LOCAL_SALARY : Sql::USD_SALARY
    end

    def currency_code
      country ? country.currency_code : "USD"
    end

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
