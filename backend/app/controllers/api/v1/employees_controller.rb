module Api
  module V1
    class EmployeesController < BaseController
      def index
        result = EmployeeSearch.new(search_params).call

        render json: {
          data: result.records.map { |employee| EmployeeSerializer.new(employee).as_json },
          meta: { page: result.page, per_page: result.per_page, total: result.total }
        }
      end

      private

      def search_params
        params.permit(:q, :country, :department, :job_title, :sort, :direction, :page, :per_page)
      end
    end
  end
end
