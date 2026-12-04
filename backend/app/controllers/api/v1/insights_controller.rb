module Api
  module V1
    # Read-only pay insights. Each action delegates to one query object.
    class InsightsController < BaseController
      def overview
        render json: { data: Insights::Overview.new.call }
      end
    end
  end
end
