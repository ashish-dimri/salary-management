require "rails_helper"

RSpec.describe "Employees API", type: :request do
  let!(:india) { create(:country, code: "IN", name: "India", currency_code: "INR", usd_rate: BigDecimal("0.012")) }
  let!(:asha) do
    create(:employee, full_name: "Asha Rao", email: "asha@acme.test", country: india,
                      job_title: "Software Engineer", department: "Engineering",
                      salary: 2_500_000, hire_date: Date.new(2022, 4, 1))
  end

  describe "GET /api/v1/employees" do
    it "returns a page of employees with pagination metadata" do
      create(:employee, full_name: "Bob Smith", country: india)

      get "/api/v1/employees", params: { per_page: 1 }

      expect(response).to have_http_status(:ok)
      expect(json["data"].size).to eq(1)
      expect(json["meta"]).to eq("page" => 1, "per_page" => 1, "total" => 2)
    end
  end
end
