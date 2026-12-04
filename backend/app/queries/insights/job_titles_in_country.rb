module Insights
  # Pay per job title within one country, in that country's currency, so
  # HR compares like with like (same role, same market, same currency).
  class JobTitlesInCountry
    COLUMNS = {
      job_title: "employees.job_title",
      headcount: "COUNT(*)",
      min_salary: "MIN(#{Sql::LOCAL_SALARY})",
      avg_salary: "AVG(#{Sql::LOCAL_SALARY})",
      max_salary: "MAX(#{Sql::LOCAL_SALARY})"
    }.freeze
    MONEY = %i[min_salary avg_salary max_salary].freeze

    def initialize(country_code)
      @country_code = country_code
    end

    def call
      country = Country.find_by(code: @country_code)

      { country_code: country.code, currency_code: country.currency_code, job_titles: job_titles(country) }
    end

    private

    def job_titles(country)
      country.employees
             .group(:job_title)
             .order(Arel.sql("AVG(#{Sql::LOCAL_SALARY}) DESC"), :job_title)
             .pluck(*COLUMNS.values.map { |sql| Arel.sql(sql) })
             .map { |values| to_row(values) }
    end

    def to_row(values)
      row = COLUMNS.keys.zip(values).to_h
      MONEY.each { |key| row[key] = row[key].to_f.round(2) }
      row
    end
  end
end
