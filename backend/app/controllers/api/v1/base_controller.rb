module Api
  module V1
    # Shared behaviour for all v1 endpoints: consistent JSON error responses.
    class BaseController < ApplicationController
      # The `country` association error belongs to the `country_code` field
      # the client actually sent.
      FIELD_NAMES = { country: :country_code }.freeze

      before_action :require_sign_in

      rescue_from ActiveRecord::RecordNotFound do
        render json: { error: "Not found" }, status: :not_found
      end

      private

      def current_user
        @current_user ||= User.find_by(id: session[:user_id]) if session[:user_id]
      end

      def require_sign_in
        render json: { error: "Not signed in" }, status: :unauthorized unless current_user
      end

      def render_validation_errors(record)
        errors = record.errors.group_by_attribute.to_h do |attribute, details|
          [ FIELD_NAMES.fetch(attribute, attribute), details.map(&:full_message) ]
        end

        render json: { errors: errors }, status: :unprocessable_content
      end
    end
  end
end
