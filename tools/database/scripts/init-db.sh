echo "Initializing MySQL user and database..."
mysql --version

mysql -u root -p < tools/database/scripts/mysql-init.sql
