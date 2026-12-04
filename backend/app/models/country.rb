# A country ACME employs people in, with its local currency and the fixed
# exchange rate used to compare salaries across countries in USD.
class Country < ApplicationRecord
  self.primary_key = :code

  has_many :employees, foreign_key: :country_code, inverse_of: :country, dependent: :restrict_with_error

  normalizes :code, :currency_code, with: ->(value) { value.strip.upcase }

  validates :code, presence: true, uniqueness: true, format: { with: /\A[A-Z]{2}\z/ }
  validates :name, presence: true
  validates :currency_code, presence: true, format: { with: /\A[A-Z]{3}\z/ }
  validates :usd_rate, presence: true, numericality: { greater_than: 0 }
  validates :rate_as_of, presence: true

  def to_usd(amount)
    (amount * usd_rate).round(2)
  end
end
