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

      def show
        render_employee(find_employee)
      end

      def create
        employee = Employee.new(employee_params)

        if employee.save
          render_employee(employee, status: :created)
        else
          render_validation_errors(employee)
        end
      end

      def update
        employee = find_employee

        if employee.update(employee_params)
          render_employee(employee)
        else
          render_validation_errors(employee)
        end
      end

      def destroy
        find_employee.destroy!
        head :no_content
      end

      private

      def employee_params
        params.expect(employee: %i[full_name email job_title department country_code salary hire_date])
      end

      def render_employee(employee, status: :ok)
        render json: { data: EmployeeSerializer.new(employee).as_json }, status: status
      end

      def find_employee
        Employee.includes(:country).find(params[:id])
      end

      def search_params
        params.permit(:q, :country, :department, :job_title, :sort, :direction, :page, :per_page)
      end
    end
  end
end
