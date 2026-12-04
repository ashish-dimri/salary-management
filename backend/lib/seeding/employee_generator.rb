module Seeding
  # Builds realistic employee attributes for seeding. Pure Ruby with no
  # database access, so it is fast to test.
  class EmployeeGenerator
    MAX_TENURE_DAYS = 15 * 365

    def initialize(countries:, seed: 42, today: Date.current)
      @countries = countries
      @seed = seed
      @today = today
    end

    def generate(count)
      Array.new(count) { build }
    end

    private

    attr_reader :countries, :today

    def build
      first = CountryData::FIRST_NAMES.sample
      last = CountryData::LAST_NAMES.sample
      job_title, role = CountryData::JOB_TITLES.to_a.sample

      {
        full_name: "#{first} #{last}",
        email: "#{first}.#{last}@acme.example".downcase,
        job_title: job_title,
        department: role[:department],
        country_code: countries.sample.code,
        salary: rand(role[:min_usd]..role[:max_usd]),
        hire_date: today - rand(0..MAX_TENURE_DAYS)
      }
    end
  end
end
