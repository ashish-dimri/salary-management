class CreateEmployees < ActiveRecord::Migration[8.1]
  def change
    create_table :employees do |t|
      t.string :full_name, null: false
      t.string :email, null: false
      t.string :job_title, null: false
      t.string :department, null: false
      t.string :country_code, limit: 2, null: false
      t.decimal :salary, precision: 12, scale: 2, null: false
      t.date :hire_date, null: false

      t.timestamps
    end
  end
end
