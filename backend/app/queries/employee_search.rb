# Finds employees for the HR list view. All work happens in the database.
class EmployeeSearch
  DEFAULT_PER_PAGE = 25
  MAX_PER_PAGE = 100

  # Request parameter => column it filters on with an exact match.
  FILTERS = { country: :country_code, department: :department, job_title: :job_title }.freeze

  # Only these columns can be sorted on; anything else falls back to name.
  # Salary sorts by USD equivalent: local amounts in different currencies
  # are not comparable (2,500,000 INR is less than 150,000 USD).
  SORTABLE = {
    "full_name" => "employees.full_name",
    "job_title" => "employees.job_title",
    "department" => "employees.department",
    "country" => "employees.country_code",
    "hire_date" => "employees.hire_date",
    "salary" => "employees.salary * countries.usd_rate"
  }.freeze
  DEFAULT_SORT = "full_name"

  Result = Data.define(:records, :total, :page, :per_page)

  def initialize(params = {})
    @params = params.to_h.symbolize_keys
  end

  def call
    records = scope.includes(:country)
                   .order(Arel.sql("#{sort_column} #{direction}"), :id)
                   .offset((page - 1) * per_page)
                   .limit(per_page)

    Result.new(records: records.to_a, total: scope.count, page: page, per_page: per_page)
  end

  # Every employee matching the filters and search, unsorted and unpaged,
  # so other queries (such as pay summaries) see exactly what the list shows.
  def scope
    filtered = apply_filters(Employee.joins(:country))
    params[:q].present? ? apply_text_search(filtered) : filtered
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

  def sort_column
    SORTABLE.fetch(params[:sort].to_s, SORTABLE.fetch(DEFAULT_SORT))
  end

  def direction
    params[:direction].to_s.downcase == "desc" ? "DESC" : "ASC"
  end

  def page
    [ params[:page].to_i, 1 ].max
  end

  def per_page
    requested = params[:per_page].to_i
    return DEFAULT_PER_PAGE if requested < 1

    [ requested, MAX_PER_PAGE ].min
  end
end
