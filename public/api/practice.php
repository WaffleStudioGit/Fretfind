<?php
require __DIR__ . "/bootstrap.php";

ff_json_headers();
ff_start_session();

$method = $_SERVER["REQUEST_METHOD"] ?? "GET";
$pdo = ff_require_db();
$userId = ff_require_user();

function ff_ensure_practice_table(PDO $pdo): void
{
  $pdo->exec(
    "CREATE TABLE IF NOT EXISTS practice_sync (
      user_id INT UNSIGNED NOT NULL,
      payload_json LONGTEXT NOT NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (user_id),
      CONSTRAINT fk_practice_user
        FOREIGN KEY (user_id) REFERENCES users (id)
        ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
  );
}

ff_ensure_practice_table($pdo);

if ($method === "GET") {
  $stmt = $pdo->prepare("SELECT payload_json, updated_at FROM practice_sync WHERE user_id = ? LIMIT 1");
  $stmt->execute([$userId]);
  $row = $stmt->fetch();
  if (!$row) {
    ff_json_out([
      "ok" => true,
      "notes" => new stdClass(),
      "setlists" => [],
      "follows" => [],
    ]);
  }
  $payload = json_decode((string) $row["payload_json"], true);
  if (!is_array($payload)) {
    $payload = [];
  }
  ff_json_out([
    "ok" => true,
    "notes" => $payload["notes"] ?? new stdClass(),
    "setlists" => $payload["setlists"] ?? [],
    "follows" => $payload["follows"] ?? [],
    "updatedAt" => date("c", strtotime((string) $row["updated_at"])),
  ]);
}

if ($method === "POST") {
  $body = ff_read_json_body();
  $payload = [
    "notes" => isset($body["notes"]) && is_array($body["notes"]) ? $body["notes"] : [],
    "setlists" => isset($body["setlists"]) && is_array($body["setlists"]) ? $body["setlists"] : [],
    "follows" => isset($body["follows"]) && is_array($body["follows"]) ? $body["follows"] : [],
  ];
  $json = json_encode($payload, JSON_UNESCAPED_SLASHES);
  if ($json === false) {
    ff_json_out(["ok" => false, "error" => "invalid_payload"], 400);
  }
  $stmt = $pdo->prepare(
    "INSERT INTO practice_sync (user_id, payload_json)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE payload_json = VALUES(payload_json)",
  );
  $stmt->execute([$userId, $json]);
  ff_json_out(["ok" => true]);
}

ff_json_out(["ok" => false, "error" => "method_not_allowed"], 405);
