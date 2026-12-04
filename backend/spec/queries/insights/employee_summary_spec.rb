require "rails_helper"

RSpec.describe Insights::EmployeeSummary do
  let(:india) { create(:country, code: "IN", name: "India", currency_code: "INR", usd_rate: BigDecimal("0.012")) }
  let(:usa) { create(:country, code: "US", name: "United States", currency_code: "USD", usd_rate: BigDecimal("1")) }

  before do
    create(:employee, country: india, department: "Engineering", salary: 2_500_000) # 30,000 USD
    create(:employee, country: usa, department: "Engineering", salary: 150_000)
    create(:employee, country: usa, department: "Finance", salary: 90_000)
  end

  def summary(params = {})
    described_class.new(params).call
  end

  it "summarises pay across the organisation in USD" do
    expect(summary).to eq(
      currency_code: "USD", headcount: 3,
      avg_salary: 90_000.0, median_salary: 90_000.0, min_salary: 30_000.0, max_salary: 150_000.0
    )
  end

  it "covers only the employees matching the list's filters" do
    result = summary(department: "Engineering")

    expect(result[:headcount]).to eq(2)
    expect(result[:avg_salary]).to eq(90_000.0)
    expect(result[:max_salary]).to eq(150_000.0)
  end

  it "uses the country's own currency when filtered to one country" do
    expect(summary(country: "IN")).to eq(
      currency_code: "INR", headcount: 1,
      avg_salary: 2_500_000.0, median_salary: 2_500_000.0, min_salary: 2_500_000.0, max_salary: 2_500_000.0
    )
  end

  it "reports no salary figures when nobody matches, rather than zero" do
    expect(summary(q: "nobody")).to eq(
      currency_code: "USD", headcount: 0,
      avg_salary: nil, median_salary: nil, min_salary: nil, max_salary: nil
    )
  end
end
