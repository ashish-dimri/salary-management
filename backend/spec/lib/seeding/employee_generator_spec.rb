require "rails_helper"

RSpec.describe Seeding::EmployeeGenerator do
  let(:countries) { Seeding::CountryData::COUNTRIES.map { |attrs| Country.new(attrs) } }
  let(:today) { Date.new(2026, 12, 1) }

  def generate(count, seed: 42)
    described_class.new(countries: countries, seed: seed, today: today).generate(count)
  end

  it "generates the requested number of employees" do
    expect(generate(500).size).to eq(500)
  end

  it "produces records that pass Employee validations" do
    by_code = countries.index_by(&:code)

    generate(300).each do |attrs|
      employee = Employee.new(attrs.except(:country_code).merge(country: by_code.fetch(attrs[:country_code])))
      employee.validate
      messages = employee.errors.full_messages - [ "Email has already been taken" ]

      expect(messages).to be_empty, "#{attrs.inspect}: #{messages.join(', ')}"
    end
  end

  it "is deterministic for the same seed" do
    expect(generate(200, seed: 7)).to eq(generate(200, seed: 7))
  end

  it "differs for a different seed" do
    expect(generate(200, seed: 7)).not_to eq(generate(200, seed: 8))
  end

  it "gives every employee a unique email" do
    emails = generate(2_000).map { |attrs| attrs[:email] }

    expect(emails.uniq.size).to eq(2_000)
  end

  it "weights headcount towards the largest offices" do
    counts = generate(2_000).map { |attrs| attrs[:country_code] }.tally

    expect(counts.keys).to match_array(countries.map(&:code))
    expect(counts.fetch("US")).to be > 2 * counts.fetch("BR")
    expect(counts.fetch("IN")).to be > 2 * counts.fetch("JP")
  end

  it "makes common roles more frequent than senior ones" do
    counts = generate(2_000).map { |attrs| attrs[:job_title] }.tally

    expect(counts.fetch("Software Engineer")).to be > 3 * counts.fetch("Engineering Manager", 0)
  end

  it "pays in local currency at each country's pay level" do
    by_code = countries.index_by(&:code)

    generate(1_000).each do |attrs|
      role = Seeding::CountryData::JOB_TITLES.fetch(attrs[:job_title])
      multiplier = Seeding::CountryData::PAY_MULTIPLIERS.fetch(attrs[:country_code])
      usd = attrs[:salary] * by_code.fetch(attrs[:country_code]).usd_rate

      expect(usd).to be_between(role[:min_usd] * multiplier * 0.98, role[:max_usd] * multiplier * 1.02)
    end
  end

  it "clusters salaries towards the middle of each role's range" do
    by_code = countries.index_by(&:code)
    positions = generate(2_000).map do |attrs|
      role = Seeding::CountryData::JOB_TITLES.fetch(attrs[:job_title])
      multiplier = Seeding::CountryData::PAY_MULTIPLIERS.fetch(attrs[:country_code])
      usd = attrs[:salary] * by_code.fetch(attrs[:country_code]).usd_rate / multiplier
      (usd - role[:min_usd]) / (role[:max_usd] - role[:min_usd])
    end

    # A flat spread puts ~20% in the outer tenths of the range; real pay bands far fewer.
    outer = positions.count { |p| p < 0.1 || p > 0.9 }
    expect(outer.fdiv(positions.size)).to be < 0.12
  end

  it "never hires anyone after today" do
    expect(generate(1_000).map { |attrs| attrs[:hire_date] }.max).to be <= today
  end
end
