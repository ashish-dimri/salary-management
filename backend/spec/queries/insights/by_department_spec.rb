require "rails_helper"

RSpec.describe Insights::ByDepartment do
  let(:india) { create(:country, code: "IN", currency_code: "INR", usd_rate: BigDecimal("0.012")) }
  let(:usa) { create(:country, code: "US", name: "United States", currency_code: "USD", usd_rate: BigDecimal("1")) }

  before do
    create(:employee, country: india, department: "Engineering", salary: 2_500_000) # 30,000 USD
    create(:employee, country: usa, department: "Engineering", salary: 150_000)
    create(:employee, country: usa, department: "Finance", salary: 90_000)
  end

  let(:rows) { described_class.new.call }

  it "reports headcount and USD payroll cost per department, most expensive first" do
    expect(rows.map { |row| row.slice(:department, :headcount, :payroll_usd) }).to eq([
      { department: "Engineering", headcount: 2, payroll_usd: 180_000.0 },
      { department: "Finance", headcount: 1, payroll_usd: 90_000.0 }
    ])
  end

  it "reports the average salary in USD per department" do
    expect(rows.first[:avg_salary_usd]).to eq(90_000.0)
  end
end
