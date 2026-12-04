module Seeding
  # Loads reference countries and demo employees into the database.
  #
  # Idempotent: countries are upserted, and employees are generated only into
  # an empty table, never on top of real data.
  class Seeder
    # HR credentials are passed in (from environment variables in
    # db/seeds.rb) so no password is ever committed to the repository.
    def initialize(employee_count:, seed: 42, today: Date.current, hr_email: nil, hr_password: nil)
      @employee_count = employee_count
      @seed = seed
      @today = today
      @hr_email = hr_email
      @hr_password = hr_password
    end

    BATCH_SIZE = 1_000

    def call
      Country.upsert_all(CountryData::COUNTRIES, unique_by: :code)
      seed_employees if Employee.none?
      seed_hr_user
    end

    private

    attr_reader :employee_count, :seed, :today, :hr_email, :hr_password

    def seed_hr_user
      return if hr_email.blank? || hr_password.blank?

      user = User.find_or_initialize_by(email_address: hr_email.strip.downcase)
      user.update!(password: hr_password)
    end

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
