require "rails_helper"

RSpec.describe Employee do
  describe "validations" do
    it "is valid with all attributes" do
      expect(build(:employee)).to be_valid
    end

    %i[full_name email job_title department hire_date country].each do |attribute|
      it "requires #{attribute}" do
        expect(build(:employee, attribute => nil)).not_to be_valid
      end
    end

    it "requires a well-formed email" do
      expect(build(:employee, email: "not-an-email")).not_to be_valid
    end

    it "requires a unique email regardless of case" do
      create(:employee, email: "asha@acme.test")

      expect(build(:employee, email: "ASHA@acme.test")).not_to be_valid
    end

    it "requires a positive salary" do
      expect(build(:employee, salary: nil)).not_to be_valid
      expect(build(:employee, salary: 0)).not_to be_valid
      expect(build(:employee, salary: -100)).not_to be_valid
    end

    it "rejects a hire date in the future" do
      expect(build(:employee, hire_date: Date.current + 1)).not_to be_valid
    end
  end

  describe "database constraints" do
    let(:employee) { create(:employee) }

    it "rejects a non-positive salary even when validations are skipped" do
      expect { employee.update_column(:salary, 0) }.to raise_error(ActiveRecord::CheckViolation)
    end

    it "rejects a duplicate email in different case even when validations are skipped" do
      create(:employee, email: "asha@acme.test")

      expect { employee.update_column(:email, "ASHA@acme.test") }.to raise_error(ActiveRecord::RecordNotUnique)
    end

    it "rejects an unknown country even when validations are skipped" do
      expect { employee.update_column(:country_code, "ZZ") }.to raise_error(ActiveRecord::InvalidForeignKey)
    end
  end

  describe "normalization" do
    it "lowercases and strips the email" do
      expect(build(:employee, email: "  Asha.Rao@ACME.test ").email).to eq("asha.rao@acme.test")
    end

    it "collapses extra whitespace in names, titles and departments" do
      employee = build(:employee, full_name: " Asha   Rao ", job_title: "Software  Engineer ", department: " Engineering")

      expect(employee.full_name).to eq("Asha Rao")
      expect(employee.job_title).to eq("Software Engineer")
      expect(employee.department).to eq("Engineering")
    end
  end

  describe "#salary_in_usd" do
    it "converts the local salary using the country's fixed rate" do
      country = build(:country, usd_rate: BigDecimal("0.012"))
      employee = build(:employee, country: country, salary: BigDecimal("2500000"))

      expect(employee.salary_in_usd).to eq(BigDecimal("30000.00"))
    end
  end

  describe "#currency_code" do
    it "is the currency of the employee's country" do
      employee = build(:employee, country: build(:country, currency_code: "INR"))

      expect(employee.currency_code).to eq("INR")
    end
  end
end
