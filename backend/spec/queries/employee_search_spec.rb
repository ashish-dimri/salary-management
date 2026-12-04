require "rails_helper"

RSpec.describe EmployeeSearch do
  let!(:india) { create(:country, code: "IN", name: "India", currency_code: "INR", usd_rate: BigDecimal("0.012")) }
  let!(:usa) { create(:country, code: "US", name: "United States", currency_code: "USD", usd_rate: BigDecimal("1")) }

  let!(:asha) do
    create(:employee, full_name: "Asha Rao", email: "asha@acme.test", country: india,
                      job_title: "Software Engineer", department: "Engineering", salary: 2_500_000)
  end
  let!(:bob) do
    create(:employee, full_name: "Bob Smith", email: "bob@acme.test", country: usa,
                      job_title: "Software Engineer", department: "Engineering", salary: 150_000)
  end
  let!(:chen) do
    create(:employee, full_name: "Chen Li", email: "chen@acme.test", country: usa,
                      job_title: "Accountant", department: "Finance", salary: 90_000)
  end

  def search(params = {})
    described_class.new(params).call
  end

  describe "defaults" do
    it "returns all employees ordered by name, first page" do
      result = search

      expect(result.records).to eq([ asha, bob, chen ])
      expect(result.total).to eq(3)
      expect(result.page).to eq(1)
      expect(result.per_page).to eq(25)
    end
  end

  describe "text search" do
    it "matches part of the name, ignoring case" do
      expect(search(q: "smi").records).to eq([ bob ])
    end

    it "matches part of the email" do
      expect(search(q: "chen@").records).to eq([ chen ])
    end

    it "treats SQL wildcard characters literally" do
      expect(search(q: "%").records).to be_empty
    end
  end

  describe "filters" do
    it "filters by country" do
      expect(search(country: "US").records).to contain_exactly(bob, chen)
    end

    it "filters by department" do
      expect(search(department: "Finance").records).to eq([ chen ])
    end

    it "filters by job title" do
      expect(search(job_title: "Software Engineer").records).to contain_exactly(asha, bob)
    end

    it "combines filters and search" do
      expect(search(country: "US", job_title: "Software Engineer", q: "bob").records).to eq([ bob ])
    end

    it "ignores blank filters" do
      expect(search(country: "", department: nil).total).to eq(3)
    end
  end

  describe "sorting" do
    it "sorts salary by USD equivalent so currencies are comparable" do
      # Asha: 2,500,000 INR = 30,000 USD, the lowest despite the largest local number.
      expect(search(sort: "salary").records).to eq([ asha, chen, bob ])
    end

    it "falls back to name order for unknown sort columns" do
      expect(search(sort: "password_digest; DROP TABLE").records).to eq([ asha, bob, chen ])
    end

    it "sorts descending" do
      expect(search(sort: "salary", direction: "desc").records).to eq([ bob, chen, asha ])
    end

    it "falls back to ascending for unknown directions" do
      expect(search(sort: "full_name", direction: "sideways").records).to eq([ asha, bob, chen ])
    end
  end

  describe "pagination" do
    it "returns the requested page" do
      result = search(page: 2, per_page: 2)

      expect(result.records).to eq([ chen ])
      expect(result.total).to eq(3)
      expect(result.page).to eq(2)
      expect(result.per_page).to eq(2)
    end

    it "caps the page size at 100" do
      expect(search(per_page: 5000).per_page).to eq(100)
    end

    it "clamps invalid page values to sensible defaults" do
      result = search(page: -3, per_page: 0)

      expect(result.page).to eq(1)
      expect(result.per_page).to eq(25)
    end
  end
end
