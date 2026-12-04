require "rails_helper"

RSpec.describe "API authentication", type: :request do
  [
    [ :get, "/api/v1/employees" ],
    [ :get, "/api/v1/employees/1" ],
    [ :post, "/api/v1/employees" ],
    [ :patch, "/api/v1/employees/1" ],
    [ :delete, "/api/v1/employees/1" ],
    [ :get, "/api/v1/lookups" ],
    [ :get, "/api/v1/insights/overview" ],
    [ :get, "/api/v1/insights/countries" ],
    [ :get, "/api/v1/insights/countries/IN/job_titles" ],
    [ :get, "/api/v1/insights/departments" ],
    [ :get, "/api/v1/insights/distribution" ]
  ].each do |verb, path|
    it "rejects #{verb.upcase} #{path} when not signed in" do
      public_send(verb, path)

      expect(response).to have_http_status(:unauthorized)
      expect(json["error"]).to eq("Not signed in")
    end
  end
end
