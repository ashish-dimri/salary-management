class AddPositiveRateCheckToCountries < ActiveRecord::Migration[8.1]
  def change
    add_check_constraint :countries, "usd_rate > 0", name: "countries_usd_rate_positive"
  end
end
