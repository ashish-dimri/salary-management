require "rails_helper"

RSpec.describe "Insights API", type: :request do
  let!(:india) { create(:country, code: "IN", name: "India", currency_code: "INR", usd_rate: BigDecimal("0.012")) }
  let!(:usa) { create(:country, code: "US", name: "United States", currency_code: "USD", usd_rate: BigDecimal("1")) }

  before do
    create(:employee, country: india, job_title: "Software Engineer", department: "Engineering", salary: 2_500_000)
    create(:employee, country: usa, job_title: "Software Engineer", department: "Engineering", salary: 150_000)
    create(:employee, country: usa, job_title: "Accountant", department: "Finance", salary: 90_000)
  end

  describe "GET /api/v1/insights/overview" do
    it "returns organisation-wide headline numbers" do
      get "/api/v1/insights/overview"

      expect(response).to have_http_status(:ok)
      expect(json["data"]).to eq("headcount" => 3, "total_payroll_usd" => 270_000.0, "median_salary_usd" => 90_000.0)
    end
  end

  describe "GET /api/v1/insights/countries" do
    it "returns statistics per country" do
      get "/api/v1/insights/countries"

      expect(response).to have_http_status(:ok)
      expect(json["data"].map { |row| [ row["country_code"], row["headcount"] ] }).to eq([ [ "US", 2 ], [ "IN", 1 ] ])
      expect(json["data"].last).to include("currency_code" => "INR", "avg_salary" => 2_500_000.0, "avg_salary_usd" => 30_000.0)
    end
  end
end
