require "rails_helper"

RSpec.describe Insights::Overview do
  let(:india) { create(:country, code: "IN", currency_code: "INR", usd_rate: BigDecimal("0.012")) }
  let(:usa) { create(:country, code: "US", name: "United States", currency_code: "USD", usd_rate: BigDecimal("1")) }

  context "with employees in several currencies" do
    before do
      create(:employee, country: india, salary: 2_500_000) # 30,000 USD
      create(:employee, country: usa, salary: 150_000)
      create(:employee, country: usa, salary: 90_000)
    end

    it "reports headcount and total annual payroll in USD" do
      result = described_class.new.call

      expect(result[:headcount]).to eq(3)
      expect(result[:total_payroll_usd]).to eq(270_000.0)
    end

    it "reports the median salary in USD" do
      expect(described_class.new.call[:median_salary_usd]).to eq(90_000.0)
    end
  end

  context "with no employees" do
    it "reports zero headcount and payroll, and no median" do
      expect(described_class.new.call).to eq(headcount: 0, total_payroll_usd: 0.0, median_salary_usd: nil)
    end
  end
end
