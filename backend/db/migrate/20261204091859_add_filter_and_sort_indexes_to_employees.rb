class AddFilterAndSortIndexesToEmployees < ActiveRecord::Migration[8.1]
  def change
    add_index :employees, :country_code
    add_index :employees, %i[country_code job_title]
    add_index :employees, :department
    add_index :employees, :full_name
  end
end
