require "rails_helper"

# In production Rails serves the built React app: its hashed assets as static
# files, and index.html for every browser route so client-side routing works.
RSpec.describe "Frontend app shell", type: :request do
  around do |example|
    original = Rails.configuration.x.spa_index
    Rails.configuration.x.spa_index = file_fixture("spa_index.html")
    example.run
  ensure
    Rails.configuration.x.spa_index = original
  end

  it "serves the app shell for a browser route, without long-term caching" do
    get "/employees/42/edit", headers: { "Accept" => "text/html" }

    expect(response).to have_http_status(:ok)
    expect(response.media_type).to eq("text/html")
    expect(response.body).to include("test frontend shell")
    expect(response.headers["Cache-Control"]).to include("no-cache")
  end

  it "serves the app shell at the root" do
    get "/", headers: { "Accept" => "text/html" }

    expect(response.body).to include("test frontend shell")
  end

  it "leaves unknown API paths as a 404 rather than the app shell" do
    get "/api/v1/nothing-here", headers: { "Accept" => "text/html" }

    expect(response).to have_http_status(:not_found)
    expect(response.body).not_to include("test frontend shell")
  end
end
