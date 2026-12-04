require "rails_helper"

RSpec.describe "Insights API", type: :request do
  before { sign_in }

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

  describe "GET /api/v1/insights/countries/:country_code/job_titles" do
    it "returns pay per job title within the country" do
      get "/api/v1/insights/countries/US/job_titles"

      expect(response).to have_http_status(:ok)
      expect(json["data"]["currency_code"]).to eq("USD")
      expect(json["data"]["job_titles"].map { |row| row["job_title"] }).to eq([ "Software Engineer", "Accountant" ])
    end

    it "returns 404 for an unknown country" do
      get "/api/v1/insights/countries/ZZ/job_titles"

      expect(response).to have_http_status(:not_found)
    end
  end

  describe "GET /api/v1/insights/departments" do
    it "returns payroll per department" do
      get "/api/v1/insights/departments"

      expect(response).to have_http_status(:ok)
      expect(json["data"].first).to include("department" => "Engineering", "headcount" => 2, "payroll_usd" => 180_000.0)
    end
  end

  describe "GET /api/v1/insights/distribution" do
    it "returns organisation-wide bands in USD" do
      get "/api/v1/insights/distribution"

      expect(response).to have_http_status(:ok)
      expect(json["data"]["currency_code"]).to eq("USD")
      expect(json["data"]["bands"].sum { |b| b["headcount"] }).to eq(3)
    end

    it "returns one country's bands in local currency" do
      get "/api/v1/insights/distribution", params: { country: "US" }

      expect(json["data"]["currency_code"]).to eq("USD")
      expect(json["data"]["bands"].sum { |b| b["headcount"] }).to eq(2)
    end

    it "returns 404 for an unknown country" do
      get "/api/v1/insights/distribution", params: { country: "ZZ" }

      expect(response).to have_http_status(:not_found)
    end
  end

  describe "GET /api/v1/insights/summary" do
    it "summarises pay for the employees matching the list filters" do
      get "/api/v1/insights/summary", params: { country: "US", department: "Engineering" }

      expect(response).to have_http_status(:ok)
      expect(json["data"]).to include("currency_code" => "USD", "headcount" => 1, "avg_salary" => 150_000.0)
    end
  end
end
