# An ACME employee and their current annual base salary, held in the local
# currency of the country they are employed in.
class Employee < ApplicationRecord
  belongs_to :country, foreign_key: :country_code, inverse_of: :employees

  validates :full_name, :job_title, :department, :hire_date, presence: true
  validates :email, presence: true,
                    format: { with: URI::MailTo::EMAIL_REGEXP },
                    uniqueness: { case_sensitive: false }
  validates :salary, presence: true, numericality: { greater_than: 0 }
end
