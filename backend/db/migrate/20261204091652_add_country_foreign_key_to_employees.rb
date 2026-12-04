class AddCountryForeignKeyToEmployees < ActiveRecord::Migration[8.1]
  def change
    add_foreign_key :employees, :countries, column: :country_code, primary_key: :code
  end
end
