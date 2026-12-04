# The JSON shape of an employee, shared by every endpoint that returns one.
class EmployeeSerializer
  def initialize(employee)
    @employee = employee
  end

  def as_json(*)
    { id: employee.id }
  end

  private

  attr_reader :employee
end
