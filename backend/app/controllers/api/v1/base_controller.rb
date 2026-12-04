module Api
  module V1
    # Shared behaviour for all v1 endpoints: consistent JSON error responses.
    class BaseController < ApplicationController
      rescue_from ActiveRecord::RecordNotFound do
        render json: { error: "Not found" }, status: :not_found
      end
    end
  end
end
