class AddUniqueLowerEmailIndexToEmployees < ActiveRecord::Migration[8.1]
  def change
    add_index :employees, "lower(email)", unique: true, name: "index_employees_on_lower_email"
  end
end
