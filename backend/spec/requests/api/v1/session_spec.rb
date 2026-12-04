require "rails_helper"

RSpec.describe "Session API", type: :request do
  let!(:user) { create(:user, email_address: "hr@acme.test", password: "correct horse battery") }

  describe "POST /api/v1/session" do
    it "signs in with valid credentials" do
      post "/api/v1/session", params: { email_address: "HR@acme.test", password: "correct horse battery" }

      expect(response).to have_http_status(:ok)
      expect(json["data"]).to eq("email_address" => "hr@acme.test")
    end

    it "rejects a wrong password without saying which field was wrong" do
      post "/api/v1/session", params: { email_address: "hr@acme.test", password: "wrong" }

      expect(response).to have_http_status(:unauthorized)
      expect(json["error"]).to eq("Invalid email or password")
    end

    it "rejects an unknown email the same way" do
      post "/api/v1/session", params: { email_address: "nobody@acme.test", password: "correct horse battery" }

      expect(response).to have_http_status(:unauthorized)
      expect(json["error"]).to eq("Invalid email or password")
    end
  end

  describe "GET /api/v1/session" do
    it "returns the signed-in user" do
      post "/api/v1/session", params: { email_address: "hr@acme.test", password: "correct horse battery" }

      get "/api/v1/session"

      expect(response).to have_http_status(:ok)
      expect(json["data"]).to eq("email_address" => "hr@acme.test")
    end

    it "returns 401 when nobody is signed in" do
      get "/api/v1/session"

      expect(response).to have_http_status(:unauthorized)
      expect(json["error"]).to eq("Not signed in")
    end
  end

  describe "DELETE /api/v1/session" do
    it "signs out" do
      post "/api/v1/session", params: { email_address: "hr@acme.test", password: "correct horse battery" }

      delete "/api/v1/session"
      expect(response).to have_http_status(:no_content)

      get "/api/v1/session"
      expect(response).to have_http_status(:unauthorized)
    end
  end
end
