module Api
  module V1
    # Read-only pay insights. Each action delegates to one query object.
    class InsightsController < BaseController
      def overview
        render json: { data: Insights::Overview.new.call }
      end

      def countries
        render json: { data: Insights::ByCountry.new.call }
      end

      def job_titles
        render json: { data: Insights::JobTitlesInCountry.new(params[:country_code]).call }
      end

      def departments
        render json: { data: Insights::ByDepartment.new.call }
      end

      def distribution
        render json: { data: Insights::Distribution.new(country: params[:country]).call }
      end

      # Takes the employee list's filters, so the numbers match what is listed.
      def summary
        filters = params.permit(:q, :country, :department, :job_title).to_h.symbolize_keys
        render json: { data: Insights::EmployeeSummary.new(filters).call }
      end
    end
  end
end
