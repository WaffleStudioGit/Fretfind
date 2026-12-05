<?php
/**
 * Shared JSON helpers + optional PDO for FretFind PHP APIs.
 */

function ff_json_headers(): void
{
  header("Content-Type: application/json; charset=utf-8");
  header("Cache-Control: no-store");
}

function ff_json_out(array $payload, int $status = 200): void
{
  http_response_code($status);
  echo json_encode($payload, JSON_UNESCAPED_SLASHES);
  exit();
}

function ff_read_json_body(): array
{
  $raw = file_get_contents("php://input");
  if ($raw === false || $raw === "") {
    return [];
  }
  $data = json_decode($raw, true);
  return is_array($data) ? $data : [];
}

function ff_start_session(): void
{
  if (session_status() === PHP_SESSION_ACTIVE) {
    return;
  }
  session_name("fretfind_sess");
  session_set_cookie_params([
    "lifetime" => 60 * 60 * 24 * 30,
    "path" => "/",
    "secure" => (!empty($_SERVER["HTTPS"]) && $_SERVER["HTTPS"] !== "off"),
    "httponly" => true,
    "samesite" => "Lax",
  ]);
  session_start();
}

function ff_config(): array
{
  static $cfg = null;
  if ($cfg === null) {
    $cfg = require __DIR__ . "/config.php";
  }
  return $cfg;
}

function ff_db_configured(): bool
{
  $c = ff_config();
  return !empty($c["db_enabled"]) &&
    !empty($c["db_host"]) &&
    !empty($c["db_name"]) &&
    !empty($c["db_user"]);
}

/** @return PDO|null */
function ff_pdo()
{
  static $pdo = false;
  if ($pdo !== false) {
    return $pdo;
  }
  if (!ff_db_configured()) {
    $pdo = null;
    return null;
  }
  $c = ff_config();
  $dsn = sprintf(
    "mysql:host=%s;port=%d;dbname=%s;charset=%s",
    $c["db_host"],
    (int) $c["db_port"],
    $c["db_name"],
    $c["db_charset"] ?? "utf8mb4",
  );
  try {
    $pdo = new PDO($dsn, $c["db_user"], $c["db_pass"], [
      PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
      PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
      PDO::ATTR_EMULATE_PREPARES => false,
    ]);
  } catch (Throwable $e) {
    $pdo = null;
  }
  return $pdo;
}

function ff_require_db(): PDO
{
  $pdo = ff_pdo();
  if (!$pdo) {
    ff_json_out(
      [
        "ok" => false,
        "error" => "db_unavailable",
        "message" =>
          "MySQL is not configured. Copy api/config.example.php to api/config.local.php and import migrations/schema-mysql.sql. Until then, saves stay in this browser.",
      ],
      503,
    );
  }
  return $pdo;
}

function ff_current_user_id(): ?int
{
  ff_start_session();
  $id = $_SESSION["user_id"] ?? null;
  return is_int($id) || (is_string($id) && ctype_digit($id)) ? (int) $id : null;
}

function ff_require_user(): int
{
  $id = ff_current_user_id();
  if ($id === null) {
    ff_json_out(["ok" => false, "error" => "unauthorized"], 401);
  }
  return $id;
}

function ff_user_public(PDO $pdo, int $userId): ?array
{
  $stmt = $pdo->prepare(
    "SELECT id, username, email, created_at FROM users WHERE id = ? LIMIT 1",
  );
  $stmt->execute([$userId]);
  $row = $stmt->fetch();
  if (!$row) {
    return null;
  }
  return [
    "id" => (int) $row["id"],
    "username" => $row["username"],
    "email" => $row["email"],
    "createdAt" => $row["created_at"],
  ];
}
