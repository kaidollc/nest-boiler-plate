-- Create the database (if it doesn't exist)
CREATE DATABASE IF NOT EXISTS opriox;

-- Create the user if it doesn't exist
CREATE USER IF NOT EXISTS 'opriox-dev'@'%' IDENTIFIED WITH mysql_native_password BY 'opriox-dev';

-- Grant privileges to the user on a particular db
GRANT ALL PRIVILEGES ON opriox.* TO 'opriox-dev'@'%';

-- Save changes
FLUSH PRIVILEGES;
