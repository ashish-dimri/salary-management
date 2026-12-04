module Seeding
  # Reference data for demo seeding. Exchange rates are fixed, illustrative
  # values as of RATE_AS_OF; live rates are out of scope (see docs/requirements.md).
  module CountryData
    RATE_AS_OF = Date.new(2026, 1, 1)

    COUNTRIES = [
      { code: "US", name: "United States",  currency_code: "USD", usd_rate: "1.0" },
      { code: "IN", name: "India",          currency_code: "INR", usd_rate: "0.012" },
      { code: "GB", name: "United Kingdom", currency_code: "GBP", usd_rate: "1.27" },
      { code: "DE", name: "Germany",        currency_code: "EUR", usd_rate: "1.08" },
      { code: "CA", name: "Canada",         currency_code: "CAD", usd_rate: "0.74" },
      { code: "FR", name: "France",         currency_code: "EUR", usd_rate: "1.08" },
      { code: "AU", name: "Australia",      currency_code: "AUD", usd_rate: "0.66" },
      { code: "SG", name: "Singapore",      currency_code: "SGD", usd_rate: "0.74" },
      { code: "JP", name: "Japan",          currency_code: "JPY", usd_rate: "0.0067" },
      { code: "BR", name: "Brazil",         currency_code: "BRL", usd_rate: "0.18" }
    ].map { |attrs| attrs.merge(usd_rate: BigDecimal(attrs[:usd_rate]), rate_as_of: RATE_AS_OF) }.freeze

    # Share of headcount per country (weights, not percentages).
    HEADCOUNT_WEIGHTS = {
      "US" => 25, "IN" => 25, "GB" => 10, "DE" => 8, "CA" => 7,
      "FR" => 5, "AU" => 5, "SG" => 5, "JP" => 5, "BR" => 5
    }.freeze

    # Local pay level relative to the US market for the same role.
    PAY_MULTIPLIERS = {
      "US" => 1.0, "IN" => 0.25, "GB" => 0.75, "DE" => 0.8, "CA" => 0.8,
      "FR" => 0.7, "AU" => 0.8, "SG" => 0.75, "JP" => 0.6, "BR" => 0.3
    }.freeze

    # US-market annual base salary range per role, and how common the role is.
    JOB_TITLES = {
      "Software Engineer"        => { department: "Engineering",      min_usd: 100_000, max_usd: 160_000, weight: 20 },
      "Senior Software Engineer" => { department: "Engineering",      min_usd: 140_000, max_usd: 200_000, weight: 10 },
      "Engineering Manager"      => { department: "Engineering",      min_usd: 170_000, max_usd: 240_000, weight: 3 },
      "QA Engineer"              => { department: "Engineering",      min_usd: 80_000,  max_usd: 120_000, weight: 5 },
      "DevOps Engineer"          => { department: "Engineering",      min_usd: 110_000, max_usd: 170_000, weight: 4 },
      "Product Manager"          => { department: "Product",          min_usd: 120_000, max_usd: 180_000, weight: 4 },
      "Product Designer"         => { department: "Product",          min_usd: 95_000,  max_usd: 150_000, weight: 3 },
      "Data Analyst"             => { department: "Data",             min_usd: 75_000,  max_usd: 115_000, weight: 4 },
      "Data Scientist"           => { department: "Data",             min_usd: 115_000, max_usd: 175_000, weight: 3 },
      "Sales Representative"     => { department: "Sales",            min_usd: 55_000,  max_usd: 90_000, weight: 10 },
      "Account Executive"        => { department: "Sales",            min_usd: 80_000,  max_usd: 140_000, weight: 6 },
      "Sales Manager"            => { department: "Sales",            min_usd: 110_000, max_usd: 170_000, weight: 2 },
      "Marketing Specialist"     => { department: "Marketing",        min_usd: 60_000,  max_usd: 95_000, weight: 4 },
      "Marketing Manager"        => { department: "Marketing",        min_usd: 100_000, max_usd: 150_000, weight: 2 },
      "Accountant"               => { department: "Finance",          min_usd: 60_000,  max_usd: 95_000, weight: 3 },
      "Financial Analyst"        => { department: "Finance",          min_usd: 75_000,  max_usd: 115_000, weight: 2 },
      "HR Generalist"            => { department: "Human Resources",  min_usd: 60_000,  max_usd: 90_000, weight: 2 },
      "Recruiter"                => { department: "Human Resources",  min_usd: 60_000,  max_usd: 100_000, weight: 2 },
      "Support Specialist"       => { department: "Customer Support", min_usd: 40_000,  max_usd: 65_000, weight: 10 },
      "Support Team Lead"        => { department: "Customer Support", min_usd: 60_000,  max_usd: 90_000, weight: 2 },
      "Operations Manager"       => { department: "Operations",       min_usd: 85_000,  max_usd: 130_000, weight: 2 }
    }.freeze

    FIRST_NAMES = %w[
      Aarav Aisha Akira Alejandro Amara Ananya Arjun Ben Camille Carlos Chloe Daniel
      Diya Elena Emma Ethan Fatima Felix Grace Hana Hiroshi Isabella Ivan James Jia
      Kavya Liam Lucas Maya Mei Mohammed Nadia Noah Olivia Priya Rafael Rohan Sakura
      Sara Sofia Thomas Wei Yuki Zara
    ].freeze

    LAST_NAMES = %w[
      Anderson Bauer Brown Chen Costa Dubois Fernandes Fischer Garcia Gupta Ito Iyer
      Johnson Kapoor Kim Kumar Lee Lopez Martin Meyer Miller Moreau Nair Nguyen Patel
      Reddy Rossi Sato Schmidt Silva Singh Smith Suzuki Tan Taylor Thompson Wang
      Williams Wilson Wong
    ].freeze
  end
end
