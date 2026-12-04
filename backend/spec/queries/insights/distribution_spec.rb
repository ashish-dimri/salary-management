require "rails_helper"

RSpec.describe Insights::Distribution do
  let(:usa) { create(:country, code: "US", name: "United States", currency_code: "USD", usd_rate: BigDecimal("1")) }

  def band(result, index)
    result[:bands][index].slice(:min, :max, :headcount)
  end

  context "organisation-wide" do
    before do
      [ 10_000, 19_000, 55_000, 100_000 ].each { |salary| create(:employee, country: usa, salary: salary) }
    end

    let(:result) { described_class.new.call }

    it "splits the USD salary range into ten equal bands with headcounts" do
      expect(result[:currency_code]).to eq("USD")
      expect(result[:bands].size).to eq(10)
      expect(band(result, 0)).to eq(min: 10_000.0, max: 19_000.0, headcount: 1)
      expect(band(result, 1)).to eq(min: 19_000.0, max: 28_000.0, headcount: 1)
      expect(band(result, 5)).to eq(min: 55_000.0, max: 64_000.0, headcount: 1)
      expect(band(result, 2)).to eq(min: 28_000.0, max: 37_000.0, headcount: 0)
    end

    it "counts the highest salary in the top band, so no one is left out" do
      expect(band(result, 9)).to eq(min: 91_000.0, max: 100_000.0, headcount: 1)
      expect(result[:bands].sum { |b| b[:headcount] }).to eq(4)
    end
  end

  context "for one country" do
    let(:india) { create(:country, code: "IN", name: "India", currency_code: "INR", usd_rate: BigDecimal("0.012")) }

    before do
      create(:employee, country: india, salary: 1_000_000)
      create(:employee, country: india, salary: 2_000_000)
      create(:employee, country: usa, salary: 500_000)
    end

    it "uses that country's employees and local currency" do
      result = described_class.new(country: "IN").call

      expect(result[:currency_code]).to eq("INR")
      expect(band(result, 0)).to eq(min: 1_000_000.0, max: 1_100_000.0, headcount: 1)
      expect(result[:bands].sum { |b| b[:headcount] }).to eq(2)
    end
  end

  context "when everyone earns the same" do
    before { 3.times { create(:employee, country: usa, salary: 50_000) } }

    it "returns a single band holding everyone" do
      expect(described_class.new.call[:bands]).to eq([ { min: 50_000.0, max: 50_000.0, headcount: 3 } ])
    end
  end

  context "with no employees" do
    it "returns no bands" do
      expect(described_class.new.call).to eq(currency_code: "USD", bands: [])
    end
  end

  it "raises not found for an unknown country" do
    expect { described_class.new(country: "ZZ") }.to raise_error(ActiveRecord::RecordNotFound)
  end
end
