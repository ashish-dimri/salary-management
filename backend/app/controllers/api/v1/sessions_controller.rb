module Api
  module V1
    class SessionsController < BaseController
      def create
        user = User.find_by(email_address: params[:email_address].to_s.strip.downcase)
        return unless user&.authenticate(params[:password].to_s)

        reset_session # new session id on sign-in prevents session fixation
        session[:user_id] = user.id
        render json: { data: { email_address: user.email_address } }
      end
    end
  end
end
