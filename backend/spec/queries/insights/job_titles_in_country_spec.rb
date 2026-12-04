require "rails_helper"

RSpec.describe Insights::JobTitlesInCountry do
  let(:india) { create(:country, code: "IN", name: "India", currency_code: "INR", usd_rate: BigDecimal("0.012")) }
  let(:usa) { create(:country, code: "US", name: "United States", currency_code: "USD", usd_rate: BigDecimal("1")) }

  before do
    create(:employee, country: india, job_title: "Software Engineer", salary: 2_000_000)
    create(:employee, country: india, job_title: "Software Engineer", salary: 3_000_000)
    create(:employee, country: india, job_title: "Accountant", salary: 1_000_000)
    create(:employee, country: usa, job_title: "Software Engineer", salary: 150_000)
  end

  it "summarises pay per job title in the country's currency, best paid first" do
    result = described_class.new("IN").call

    expect(result[:country_code]).to eq("IN")
    expect(result[:currency_code]).to eq("INR")
    expect(result[:job_titles]).to eq([
      { job_title: "Software Engineer", headcount: 2, min_salary: 2_000_000.0, avg_salary: 2_500_000.0, max_salary: 3_000_000.0 },
      { job_title: "Accountant", headcount: 1, min_salary: 1_000_000.0, avg_salary: 1_000_000.0, max_salary: 1_000_000.0 }
    ])
  end

  it "raises not found for an unknown country" do
    expect { described_class.new("ZZ").call }.to raise_error(ActiveRecord::RecordNotFound)
  end
end
