require "rails_helper"

RSpec.describe Country do
  describe "validations" do
    it "is valid with all attributes" do
      expect(build(:country)).to be_valid
    end

    it "requires a two-letter ISO country code" do
      expect(build(:country, code: nil)).not_to be_valid
      expect(build(:country, code: "IND")).not_to be_valid
      expect(build(:country, code: "I1")).not_to be_valid
    end

    it "requires a unique code" do
      create(:country, code: "IN")

      expect(build(:country, code: "IN")).not_to be_valid
    end

    it "requires a name" do
      expect(build(:country, name: " ")).not_to be_valid
    end

    it "requires a three-letter ISO currency code" do
      expect(build(:country, currency_code: nil)).not_to be_valid
      expect(build(:country, currency_code: "RUPEE")).not_to be_valid
    end

    it "requires a positive USD exchange rate" do
      expect(build(:country, usd_rate: nil)).not_to be_valid
      expect(build(:country, usd_rate: 0)).not_to be_valid
      expect(build(:country, usd_rate: -1)).not_to be_valid
    end

    it "requires the date the rate applies from" do
      expect(build(:country, rate_as_of: nil)).not_to be_valid
    end
  end

  describe "database constraints" do
    it "rejects a non-positive rate even when model validations are skipped" do
      country = create(:country)

      expect { country.update_column(:usd_rate, 0) }.to raise_error(ActiveRecord::CheckViolation)
    end
  end

  describe "normalization" do
    it "upcases and strips country and currency codes" do
      country = build(:country, code: " in ", currency_code: "inr ")

      expect(country.code).to eq("IN")
      expect(country.currency_code).to eq("INR")
    end
  end

  describe "#to_usd" do
    it "converts a local amount to USD rounded to cents" do
      country = build(:country, usd_rate: BigDecimal("0.012"))

      expect(country.to_usd(BigDecimal("2500000"))).to eq(BigDecimal("30000.00"))
      expect(country.to_usd(BigDecimal("1234.56"))).to eq(BigDecimal("14.81"))
    end
  end

  describe "deletion" do
    it "cannot be deleted while employees belong to it" do
      country = create(:country)
      create(:employee, country: country)

      expect(country.destroy).to be(false)
      expect(country.errors[:base]).to be_present
    end
  end
end
