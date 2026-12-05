<?php
/**
 * Loads DB settings. Without config.local.php, auth/cloud saves stay disabled;
 * guests can still search and practice, but Save / My tabs require MySQL.
 */
$defaults = [
  "db_enabled" => false,
  "db_host" => "",
  "db_port" => 3306,
  "db_name" => "",
  "db_user" => "",
  "db_pass" => "",
  "db_charset" => "utf8mb4",
];

$localFile = __DIR__ . "/config.local.php";
if (is_readable($localFile)) {
  $local = require $localFile;
  if (is_array($local)) {
    return array_merge($defaults, $local);
  }
}

return $defaults;
