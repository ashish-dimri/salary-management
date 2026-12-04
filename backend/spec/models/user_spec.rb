require "rails_helper"

RSpec.describe User do
  it "authenticates with the correct password only" do
    user = create(:user, password: "correct horse battery")

    expect(user.authenticate("correct horse battery")).to eq(user)
    expect(user.authenticate("wrong")).to be(false)
  end

  it "requires a unique email address regardless of case" do
    create(:user, email_address: "hr@acme.test")

    expect(build(:user, email_address: "HR@acme.test")).not_to be_valid
  end

  it "normalizes the email address" do
    expect(build(:user, email_address: " HR@Acme.Test ").email_address).to eq("hr@acme.test")
  end
end
