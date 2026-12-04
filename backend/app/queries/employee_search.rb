# Finds employees for the HR list view. All work happens in the database.
class EmployeeSearch
  DEFAULT_PER_PAGE = 25

  # Request parameter => column it filters on with an exact match.
  FILTERS = { country: :country_code, department: :department, job_title: :job_title }.freeze

  Result = Data.define(:records, :total, :page, :per_page)

  def initialize(params = {})
    @params = params.to_h.symbolize_keys
  end

  def call
    scope = apply_filters(Employee.all)
    scope = apply_text_search(scope) if params[:q].present?
    records = scope.order(:full_name, :id).limit(DEFAULT_PER_PAGE)

    Result.new(records: records.to_a, total: scope.count, page: 1, per_page: DEFAULT_PER_PAGE)
  end

  private

  attr_reader :params

  def apply_filters(scope)
    FILTERS.reduce(scope) do |filtered, (param, column)|
      params[param].present? ? filtered.where(column => params[param]) : filtered
    end
  end

  def apply_text_search(scope)
    term = "%#{Employee.sanitize_sql_like(params[:q].strip)}%"
    scope.where("employees.full_name ILIKE :term OR employees.email ILIKE :term", term: term)
  end
end
