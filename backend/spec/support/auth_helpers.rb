module AuthHelpers
  def sign_in(user = create(:user))
    post "/api/v1/session", params: { email_address: user.email_address, password: user.password }
    expect(response).to have_http_status(:ok)
  end
end

RSpec.configure do |config|
  config.include AuthHelpers, type: :request
end
