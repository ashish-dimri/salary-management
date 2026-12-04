module Seeding
  # Builds realistic employee attributes for seeding. Pure Ruby with no
  # database access, so it is fast to test. The same seed always yields the
  # same employees, which keeps demos and bug reports reproducible.
  class EmployeeGenerator
    MAX_TENURE_DAYS = 15 * 365

    def initialize(countries:, seed: 42, today: Date.current)
      @countries = countries
      @random = Random.new(seed)
      @today = today
    end

    def generate(count)
      Array.new(count) { |index| build(index) }
    end

    private

    attr_reader :countries, :random, :today

    def build(index)
      first = CountryData::FIRST_NAMES.sample(random: random)
      last = CountryData::LAST_NAMES.sample(random: random)
      job_title, role = CountryData::JOB_TITLES.to_a.sample(random: random)

      {
        full_name: "#{first} #{last}",
        email: "#{first}.#{last}.#{index + 1}@acme.example".downcase,
        job_title: job_title,
        department: role[:department],
        country_code: countries.sample(random: random).code,
        salary: random.rand(role[:min_usd]..role[:max_usd]),
        hire_date: today - random.rand(0..MAX_TENURE_DAYS)
      }
    end
  end
end
