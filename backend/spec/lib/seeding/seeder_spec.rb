require "rails_helper"

RSpec.describe Seeding::Seeder do
  def seed!(count: 50)
    described_class.new(employee_count: count, today: Date.new(2026, 12, 1)).call
  end

  it "loads all reference countries" do
    seed!

    expect(Country.pluck(:code)).to match_array(Seeding::CountryData::COUNTRIES.map { |c| c[:code] })
  end

  it "inserts the requested number of employees" do
    seed!(count: 120)

    expect(Employee.count).to eq(120)
  end

  it "is safe to run twice" do
    seed!(count: 30)
    seed!(count: 30)

    expect(Country.count).to eq(Seeding::CountryData::COUNTRIES.size)
    expect(Employee.count).to eq(30)
  end

  it "does not add generated employees when employees already exist" do
    create(:employee, country: create(:country, code: "US", currency_code: "USD", usd_rate: 1))

    seed!(count: 30)

    expect(Employee.count).to eq(1)
  end

  it "restores reference exchange rates on re-run" do
    seed!
    Country.find("IN").update!(usd_rate: BigDecimal("0.5"))

    seed!

    expect(Country.find("IN").usd_rate).to eq(BigDecimal("0.012"))
  end

  describe "HR user" do
    def seed_with(email:, password:)
      described_class.new(employee_count: 0, hr_email: email, hr_password: password).call
    end

    it "creates the HR user from the given credentials" do
      seed_with(email: "hr@acme.test", password: "a long secret phrase")

      expect(User.find_by(email_address: "hr@acme.test")&.authenticate("a long secret phrase")).to be_truthy
    end

    it "updates the password on re-run, so credentials can be rotated" do
      seed_with(email: "hr@acme.test", password: "a long secret phrase")
      seed_with(email: "hr@acme.test", password: "a brand new phrase")

      expect(User.count).to eq(1)
      expect(User.sole.authenticate("a brand new phrase")).to be_truthy
    end

    it "skips the HR user when no credentials are provided" do
      seed_with(email: nil, password: nil)

      expect(User.count).to eq(0)
    end
  end
end
