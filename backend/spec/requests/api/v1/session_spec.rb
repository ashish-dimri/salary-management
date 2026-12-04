require "rails_helper"

RSpec.describe "Session API", type: :request do
  let!(:user) { create(:user, email_address: "hr@acme.test", password: "correct horse battery") }

  describe "POST /api/v1/session" do
    it "signs in with valid credentials" do
      post "/api/v1/session", params: { email_address: "HR@acme.test", password: "correct horse battery" }

      expect(response).to have_http_status(:ok)
      expect(json["data"]).to eq("email_address" => "hr@acme.test")
    end
  end
end
