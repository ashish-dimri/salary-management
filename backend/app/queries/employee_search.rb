# Finds employees for the HR list view. All work happens in the database.
class EmployeeSearch
  DEFAULT_PER_PAGE = 25

  Result = Data.define(:records, :total, :page, :per_page)

  def initialize(params = {})
    @params = params.to_h.symbolize_keys
  end

  def call
    scope = Employee.all
    records = scope.order(:full_name, :id).limit(DEFAULT_PER_PAGE)

    Result.new(records: records.to_a, total: scope.count, page: 1, per_page: DEFAULT_PER_PAGE)
  end

  private

  attr_reader :params
end
