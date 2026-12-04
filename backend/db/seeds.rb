# Loads 10 countries, 10,000 demo employees and the HR user (idempotent;
# safe to re-run). All logic lives in Seeding::Seeder, covered by specs.
#   HR_EMAIL=hr@acme.example HR_PASSWORD='choose-a-long-one' bin/rails db:seed
#   EMPLOYEE_COUNT=500 bin/rails db:seed
count = Integer(ENV.fetch("EMPLOYEE_COUNT", 10_000))

started = Process.clock_gettime(Process::CLOCK_MONOTONIC)
Seeding::Seeder.new(employee_count: count, hr_email: ENV["HR_EMAIL"], hr_password: ENV["HR_PASSWORD"]).call
elapsed = Process.clock_gettime(Process::CLOCK_MONOTONIC) - started

puts "Seeded #{Country.count} countries and #{Employee.count} employees in #{elapsed.round(2)}s"
puts "HR user not created: set HR_EMAIL and HR_PASSWORD to create one." if User.none?
