FactoryBot.define do
  factory :employee do
    sequence(:full_name) { |n| "Employee #{n}" }
    sequence(:email) { |n| "employee#{n}@acme.test" }
    job_title { "Software Engineer" }
    department { "Engineering" }
    country { Country.find_by(code: "IN") || association(:country) }
    salary { BigDecimal("2500000") }
    hire_date { Date.new(2022, 4, 1) }
  end
end
