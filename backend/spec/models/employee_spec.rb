require "rails_helper"

RSpec.describe Employee do
  describe "validations" do
    it "is valid with all attributes" do
      expect(build(:employee)).to be_valid
    end
  end
end
