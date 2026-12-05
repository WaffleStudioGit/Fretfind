<?php
/**
 * Copy this file to config.local.php on the server and fill InfinityFree MySQL values.
 *
 * InfinityFree dashboard → MySQL Databases:
 *   - host is often sqlXXX.infinityfree.com (not localhost)
 *   - database / username / password from the panel
 *
 * Path after FTP: htdocs/api/config.local.php
 * Do NOT commit config.local.php (gitignored).
 */
return [
  "db_enabled" => true,
  "db_host" => "sqlXXX.infinityfree.com",
  "db_port" => 3306,
  "db_name" => "YOUR_DB_NAME",
  "db_user" => "YOUR_DB_USER",
  "db_pass" => "YOUR_DB_PASSWORD",
  "db_charset" => "utf8mb4",
];
