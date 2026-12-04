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
end
