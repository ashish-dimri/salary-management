module Api
  module V1
    # Reference values the UI needs for filters and forms.
    class LookupsController < BaseController
      def show
        render json: {
          data: {
            countries: countries,
            departments: Employee.distinct.order(:department).pluck(:department),
            job_titles: Employee.distinct.order(:job_title).pluck(:job_title)
          }
        }
      end

      private

      def countries
        Country.order(:name).map do |country|
          {
            code: country.code,
            name: country.name,
            currency_code: country.currency_code,
            usd_rate: country.usd_rate.to_f,
            rate_as_of: country.rate_as_of.iso8601
          }
        end
      end
    end
  end
end
