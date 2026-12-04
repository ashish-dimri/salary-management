module Api
  module V1
    # Shared behaviour for all v1 endpoints: consistent JSON error responses.
    class BaseController < ApplicationController
      rescue_from ActiveRecord::RecordNotFound do
        render json: { error: "Not found" }, status: :not_found
      end

      private

      def render_validation_errors(record)
        errors = record.errors.group_by_attribute.to_h do |attribute, details|
          [ attribute, details.map(&:full_message) ]
        end

        render json: { errors: errors }, status: :unprocessable_content
      end
    end
  end
end
