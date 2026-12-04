# A country ACME employs people in, with its local currency and the fixed
# exchange rate used to compare salaries across countries in USD.
class Country < ApplicationRecord
  self.primary_key = :code
end
