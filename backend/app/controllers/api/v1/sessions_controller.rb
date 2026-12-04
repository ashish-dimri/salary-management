module Api
  module V1
    class SessionsController < BaseController
      skip_before_action :require_sign_in, only: %i[create destroy]

      def show
        render json: { data: { email_address: current_user.email_address } }
      end

      def create
        user = User.find_by(email_address: params[:email_address].to_s.strip.downcase)
        unless user&.authenticate(params[:password].to_s)
          return render json: { error: "Invalid email or password" }, status: :unauthorized
        end

        reset_session # new session id on sign-in prevents session fixation
        session[:user_id] = user.id
        render json: { data: { email_address: user.email_address } }
      end

      def destroy
        reset_session
        head :no_content
      end
    end
  end
end
