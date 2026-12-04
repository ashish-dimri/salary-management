module Seeding
  # Loads reference countries and demo employees into the database.
  #
  # Idempotent: countries are upserted, and employees are generated only into
  # an empty table, never on top of real data.
  class Seeder
    def initialize(employee_count:, seed: 42, today: Date.current)
      @employee_count = employee_count
      @seed = seed
      @today = today
    end

    BATCH_SIZE = 1_000

    def call
      Country.upsert_all(CountryData::COUNTRIES, unique_by: :code)
      seed_employees if Employee.none?
    end

    private

    attr_reader :employee_count, :seed, :today

    # Bulk insert in batches: one INSERT per 1,000 rows instead of one per
    # employee. Model validations are skipped here; the generator's output is
    # covered by specs and the database constraints still apply.
    def seed_employees
      generator = EmployeeGenerator.new(countries: Country.all.to_a, seed: seed, today: today)

      generator.generate(employee_count).each_slice(BATCH_SIZE) do |batch|
        Employee.insert_all!(batch)
      end
    end
  end
end
