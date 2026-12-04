# An ACME employee and their current annual base salary, held in the local
# currency of the country they are employed in.
class Employee < ApplicationRecord
  belongs_to :country, foreign_key: :country_code, inverse_of: :employees
end
