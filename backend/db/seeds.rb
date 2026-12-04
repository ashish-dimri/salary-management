# Loads 10 countries and 10,000 demo employees (idempotent; safe to re-run).
# All logic lives in Seeding::Seeder, which is covered by specs.
#   bin/rails db:seed
#   EMPLOYEE_COUNT=500 bin/rails db:seed
count = Integer(ENV.fetch("EMPLOYEE_COUNT", 10_000))

started = Process.clock_gettime(Process::CLOCK_MONOTONIC)
Seeding::Seeder.new(employee_count: count).call
elapsed = Process.clock_gettime(Process::CLOCK_MONOTONIC) - started

puts "Seeded #{Country.count} countries and #{Employee.count} employees in #{elapsed.round(2)}s"
