require "rails_helper"

RSpec.describe "Employees API", type: :request do
  before { sign_in }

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

    it "serializes each employee with local and USD salary" do
      get "/api/v1/employees"

      expect(json["data"].first).to eq(
        "id" => asha.id,
        "full_name" => "Asha Rao",
        "email" => "asha@acme.test",
        "job_title" => "Software Engineer",
        "department" => "Engineering",
        "country_code" => "IN",
        "country_name" => "India",
        "currency_code" => "INR",
        "salary" => 2_500_000.0,
        "salary_usd" => 30_000.0,
        "hire_date" => "2022-04-01"
      )
    end

    it "passes search, filter and sort parameters through" do
      create(:employee, full_name: "Bob Smith", country: india, department: "Finance")

      get "/api/v1/employees", params: { department: "Finance" }

      expect(json["data"].map { |e| e["full_name"] }).to eq([ "Bob Smith" ])
    end
  end

  describe "GET /api/v1/employees/:id" do
    it "returns the employee" do
      get "/api/v1/employees/#{asha.id}"

      expect(response).to have_http_status(:ok)
      expect(json["data"]["email"]).to eq("asha@acme.test")
    end

    it "returns a JSON 404 for an unknown employee" do
      get "/api/v1/employees/0"

      expect(response).to have_http_status(:not_found)
      expect(json["error"]).to eq("Not found")
    end
  end

  describe "POST /api/v1/employees" do
    let(:valid_attributes) do
      {
        full_name: "Bob Smith",
        email: "bob@acme.test",
        job_title: "Software Engineer",
        department: "Engineering",
        country_code: "IN",
        salary: "2500000",
        hire_date: "2022-04-01"
      }
    end

    it "creates the employee and returns it" do
      expect {
        post "/api/v1/employees", params: { employee: valid_attributes }
      }.to change(Employee, :count).by(1)

      expect(response).to have_http_status(:created)
      expect(json["data"]).to include("full_name" => "Bob Smith", "salary" => 2_500_000.0, "salary_usd" => 30_000.0)
    end

    it "returns field-level errors for invalid input" do
      post "/api/v1/employees", params: { employee: valid_attributes.merge(email: "nope", salary: "-5") }

      expect(response).to have_http_status(:unprocessable_content)
      expect(json["errors"].keys).to contain_exactly("email", "salary")
    end

    it "reports an unknown country against the country_code field" do
      post "/api/v1/employees", params: { employee: valid_attributes.merge(country_code: "ZZ") }

      expect(response).to have_http_status(:unprocessable_content)
      expect(json["errors"]).to have_key("country_code")
    end

    it "ignores attributes that are not permitted" do
      post "/api/v1/employees", params: { employee: valid_attributes.merge(id: 999_999) }

      expect(Employee.find_by(email: "bob@acme.test").id).not_to eq(999_999)
    end
  end

  describe "PATCH /api/v1/employees/:id" do
    it "updates the salary" do
      patch "/api/v1/employees/#{asha.id}", params: { employee: { salary: "2800000" } }

      expect(response).to have_http_status(:ok)
      expect(asha.reload.salary).to eq(2_800_000)
      expect(json["data"]["salary"]).to eq(2_800_000.0)
    end

    it "returns errors without saving invalid changes" do
      patch "/api/v1/employees/#{asha.id}", params: { employee: { salary: "0" } }

      expect(response).to have_http_status(:unprocessable_content)
      expect(json["errors"]).to have_key("salary")
      expect(asha.reload.salary).to eq(2_500_000)
    end
  end

  describe "DELETE /api/v1/employees/:id" do
    it "removes the employee" do
      expect {
        delete "/api/v1/employees/#{asha.id}"
      }.to change(Employee, :count).by(-1)

      expect(response).to have_http_status(:no_content)
    end

    it "returns 404 for an unknown employee" do
      delete "/api/v1/employees/0"

      expect(response).to have_http_status(:not_found)
    end
  end
end
