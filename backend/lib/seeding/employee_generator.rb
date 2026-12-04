module Seeding
  # Builds realistic employee attributes for seeding. Pure Ruby with no
  # database access, so it is fast to test. The same seed always yields the
  # same employees, which keeps demos and bug reports reproducible.
  class EmployeeGenerator
    MAX_TENURE_DAYS = 15 * 365

    def initialize(countries:, seed: 42, today: Date.current)
      @countries = countries.index_by(&:code)
      @random = Random.new(seed)
      @today = today
      @country_weights = CountryData::HEADCOUNT_WEIGHTS.slice(*@countries.keys)
      @title_weights = CountryData::JOB_TITLES.transform_values { |role| role[:weight] }
    end

    def generate(count)
      Array.new(count) { |index| build(index) }
    end

    private

    attr_reader :countries, :random, :today, :country_weights, :title_weights

    def build(index)
      first = CountryData::FIRST_NAMES.sample(random: random)
      last = CountryData::LAST_NAMES.sample(random: random)
      job_title = weighted_pick(title_weights)
      role = CountryData::JOB_TITLES.fetch(job_title)
      country = countries.fetch(weighted_pick(country_weights))

      {
        full_name: "#{first} #{last}",
        email: "#{first}.#{last}.#{index + 1}@acme.example".downcase,
        job_title: job_title,
        department: role[:department],
        country_code: country.code,
        salary: local_salary(role, country),
        hire_date: today - random.rand(0..MAX_TENURE_DAYS)
      }
    end

    # A US-market salary for the role, scaled to the country's pay level and
    # converted to local currency, rounded to the nearest 100. Averaging two
    # uniform draws clusters salaries mid-range, closer to real pay bands
    # than a flat spread.
    def local_salary(role, country)
      position = (random.rand + random.rand) / 2
      usd = role[:min_usd] + (role[:max_usd] - role[:min_usd]) * position
      usd *= CountryData::PAY_MULTIPLIERS.fetch(country.code)

      (BigDecimal(usd.to_s) / country.usd_rate).round(-2)
    end

    # Picks a key in proportion to its weight.
    def weighted_pick(weights)
      target = random.rand(weights.values.sum)
      weights.each do |key, weight|
        return key if target < weight

        target -= weight
      end
    end
  end
end
