# The HR Manager who signs in to the app. Passwords are stored as bcrypt
# digests via has_secure_password, never in plain text.
class User < ApplicationRecord
  has_secure_password

  normalizes :email_address, with: ->(value) { value.strip.downcase }

  validates :email_address, presence: true, uniqueness: true
end
