# An ACME employee and their current annual base salary, held in the local
# currency of the country they are employed in.
class Employee < ApplicationRecord
  belongs_to :country, foreign_key: :country_code, inverse_of: :employees

  normalizes :email, with: ->(value) { value.strip.downcase }
  normalizes :full_name, :job_title, :department, with: ->(value) { value.squish }

  validates :full_name, :job_title, :department, :hire_date, presence: true
  validates :email, presence: true,
                    format: { with: URI::MailTo::EMAIL_REGEXP },
                    uniqueness: { case_sensitive: false }
  validates :salary, presence: true, numericality: { greater_than: 0 }
  validate :hire_date_cannot_be_in_the_future

  delegate :currency_code, to: :country

  def salary_in_usd
    country.to_usd(salary)
  end

  private

  def hire_date_cannot_be_in_the_future
    return if hire_date.blank? || hire_date <= Date.current

    errors.add(:hire_date, "can't be in the future")
  end
end
