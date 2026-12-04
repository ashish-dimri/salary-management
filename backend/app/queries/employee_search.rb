# Finds employees for the HR list view. All work happens in the database.
class EmployeeSearch
  DEFAULT_PER_PAGE = 25

  Result = Data.define(:records, :total, :page, :per_page)

  def initialize(params = {})
    @params = params.to_h.symbolize_keys
  end

  def call
    scope = Employee.all
    scope = scope.where(country_code: params[:country]) if params[:country].present?
    scope = scope.where(department: params[:department]) if params[:department].present?
    scope = scope.where(job_title: params[:job_title]) if params[:job_title].present?
    scope = apply_text_search(scope) if params[:q].present?
    records = scope.order(:full_name, :id).limit(DEFAULT_PER_PAGE)

    Result.new(records: records.to_a, total: scope.count, page: 1, per_page: DEFAULT_PER_PAGE)
  end

  private

  attr_reader :params

  def apply_text_search(scope)
    term = "%#{Employee.sanitize_sql_like(params[:q].strip)}%"
    scope.where("employees.full_name ILIKE :term OR employees.email ILIKE :term", term: term)
  end
end
