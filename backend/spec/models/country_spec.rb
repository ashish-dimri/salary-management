require "rails_helper"

RSpec.describe Country do
  describe "validations" do
    it "is valid with all attributes" do
      expect(build(:country)).to be_valid
    end
  end
end
