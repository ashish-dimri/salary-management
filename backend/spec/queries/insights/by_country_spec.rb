require "rails_helper"

RSpec.describe Insights::ByCountry do
  let(:india) { create(:country, code: "IN", name: "India", currency_code: "INR", usd_rate: BigDecimal("0.012")) }
  let(:usa) { create(:country, code: "US", name: "United States", currency_code: "USD", usd_rate: BigDecimal("1")) }

  before do
    create(:country, code: "GB", name: "United Kingdom", currency_code: "GBP", usd_rate: BigDecimal("1.27"))
    create(:employee, country: india, salary: 2_500_000)
    create(:employee, country: india, salary: 1_500_000)
    create(:employee, country: usa, salary: 150_000)
    create(:employee, country: usa, salary: 90_000)
    create(:employee, country: usa, salary: 120_000)
  end

  let(:rows) { described_class.new.call }
  let(:india_row) { rows.find { |row| row[:country_code] == "IN" } }

  it "lists countries with employees by headcount, largest first" do
    expect(rows.map { |row| row.slice(:country_code, :country_name, :currency_code, :headcount) }).to eq([
      { country_code: "US", country_name: "United States", currency_code: "USD", headcount: 3 },
      { country_code: "IN", country_name: "India", currency_code: "INR", headcount: 2 }
    ])
  end

  it "reports min, max, average and median salary in local currency" do
    expect(india_row).to include(
      min_salary: 1_500_000.0, max_salary: 2_500_000.0,
      avg_salary: 2_000_000.0, median_salary: 2_000_000.0
    )
  end

  it "reports the same statistics in USD for cross-country comparison" do
    expect(india_row).to include(
      min_salary_usd: 18_000.0, max_salary_usd: 30_000.0,
      avg_salary_usd: 24_000.0, median_salary_usd: 24_000.0
    )
  end
end
