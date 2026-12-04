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
  end
end
