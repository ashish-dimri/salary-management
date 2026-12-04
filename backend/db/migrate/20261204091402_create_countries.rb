class CreateCountries < ActiveRecord::Migration[8.1]
  def change
    create_table :countries, id: false do |t|
      t.string :code, limit: 2, null: false, primary_key: true
      t.string :name, null: false
      t.string :currency_code, limit: 3, null: false
      t.decimal :usd_rate, precision: 18, scale: 8, null: false
      t.date :rate_as_of, null: false

      t.timestamps
    end
  end
end
