require "rails_helper"

RSpec.describe "Lookups API", type: :request do
  before do
    create(:country, code: "US", name: "United States", currency_code: "USD", usd_rate: BigDecimal("1"))
    create(:country, code: "IN", name: "India", currency_code: "INR", usd_rate: BigDecimal("0.012"),
                     rate_as_of: Date.new(2026, 1, 1))
  end

  describe "GET /api/v1/lookups" do
    it "lists countries by name with currency and the fixed rate's date" do
      get "/api/v1/lookups"

      expect(response).to have_http_status(:ok)
      expect(json["data"]["countries"].map { |c| c["code"] }).to eq([ "IN", "US" ])
      expect(json["data"]["countries"].first).to eq(
        "code" => "IN", "name" => "India", "currency_code" => "INR", "usd_rate" => 0.012, "rate_as_of" => "2026-01-01"
      )
    end
  end
end
