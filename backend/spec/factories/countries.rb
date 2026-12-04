FactoryBot.define do
  factory :country do
    code { "IN" }
    name { "India" }
    currency_code { "INR" }
    usd_rate { BigDecimal("0.012") }
    rate_as_of { Date.new(2026, 1, 1) }
  end
end
