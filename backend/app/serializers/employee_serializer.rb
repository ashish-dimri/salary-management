# The JSON shape of an employee, shared by every endpoint that returns one.
class EmployeeSerializer
  def initialize(employee)
    @employee = employee
  end

  def as_json(*)
    {
      id: employee.id,
      full_name: employee.full_name,
      email: employee.email,
      job_title: employee.job_title,
      department: employee.department,
      country_code: employee.country_code,
      country_name: employee.country.name,
      currency_code: employee.currency_code,
      salary: employee.salary.to_f,
      salary_usd: employee.salary_in_usd.to_f,
      hire_date: employee.hire_date.iso8601
    }
  end

  private

  attr_reader :employee
end
