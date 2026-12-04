module Seeding
  # Loads reference countries and demo employees into the database.
  class Seeder
    def initialize(employee_count:, seed: 42, today: Date.current)
      @employee_count = employee_count
      @seed = seed
      @today = today
    end

    def call
      Country.upsert_all(CountryData::COUNTRIES, unique_by: :code)
    end
  end
end
