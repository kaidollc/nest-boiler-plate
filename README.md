before running following command, following packages will be need
npm i sequelize-typescript-generator -g
npm i mysql2 -g
 npx stg -D mysql -h localhost -p 3306 -d rehensehen -u rehensehen-dev -x rehensehen-dev --indices --case pascal:camel --associations-file 'tools/database/rehensehen.associations.csv' --out-dir 'src/database/models/test' --sequelize-logs true --clean

# 26th July - Create a unified user for database
CREATE USER 'rehensehen-dev'@'%' IDENTIFIED BY 'rehensehen-dev';

GRANT ALL PRIVILEGES ON rehensehen.* TO 'rehensehen-dev'@'%';
FLUSH PRIVILEGES;

#user
1:N, id, createdBy, user, role, CreatedByUser
1:N, id, updatedBy, user, role, UpdatedByUser
1:N, id, deletedBy, user, role, DeletedByUser
#user_role
1:N, id, createdBy, user, user_role, CreatedByUser
1:N, id, updatedBy, user, user_role, UpdatedByUser
1:N, id, deletedBy, user, user_role, DeletedByUser
1:N, id, role_id, role, user_role, Role
1:N, id, user_id, user, user_role, TargetUser
#role_permission_frontend
1:N, id, createdBy, user, role_permission_frontend, CreatedByUser
1:N, id, updatedBy, user, role_permission_frontend, UpdatedByUser
1:N, id, deletedBy, user, role_permission_frontend, DeletedByUser
1:N, id, role_id, role, role_permission_frontend, Role
1:N, id, route_frontend_id, route_frontend, role_permission_frontend, RouteFrontend
#role_permission_backend
1:N, id, createdBy, user, role_permission_backend, CreatedByUser
1:N, id, updatedBy, user, role_permission_backend, UpdatedByUser
1:N, id, deletedBy, user, role_permission_backend, DeletedByUser
1:N, id, role_id, role, role_permission_backend, Role
1:N, id, route_backend_id, route_backend, role_permission_backend, RouteBackend

# next roleguard setmetadata