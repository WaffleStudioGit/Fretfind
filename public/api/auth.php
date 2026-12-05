<?php
require __DIR__ . "/bootstrap.php";

ff_json_headers();
ff_start_session();

$method = $_SERVER["REQUEST_METHOD"] ?? "GET";
$action = $_GET["action"] ?? "";

if ($method === "GET" && ($action === "me" || $action === "status")) {
  $pdo = ff_pdo();
  $configured = ff_db_configured() && $pdo !== null;
  $userId = ff_current_user_id();
  if (!$configured) {
    ff_json_out([
      "ok" => true,
      "db" => false,
      "user" => null,
      "message" => "Database not configured; using local saves only.",
    ]);
  }
  if ($userId === null) {
    ff_json_out(["ok" => true, "db" => true, "user" => null]);
  }
  $user = ff_user_public($pdo, $userId);
  if (!$user) {
    unset($_SESSION["user_id"]);
    ff_json_out(["ok" => true, "db" => true, "user" => null]);
  }
  ff_json_out(["ok" => true, "db" => true, "user" => $user]);
}

if ($method !== "POST") {
  ff_json_out(["ok" => false, "error" => "method_not_allowed"], 405);
}

$body = ff_read_json_body();
$pdo = ff_require_db();

if ($action === "register") {
  $username = trim((string) ($body["username"] ?? ""));
  $email = strtolower(trim((string) ($body["email"] ?? "")));
  $password = (string) ($body["password"] ?? "");

  if (!preg_match('/^[a-zA-Z0-9_]{3,32}$/', $username)) {
    ff_json_out(
      [
        "ok" => false,
        "error" => "bad_username",
        "message" => "Username must be 3–32 letters, numbers, or _.",
      ],
      400,
    );
  }
  if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 191) {
    ff_json_out(
      ["ok" => false, "error" => "bad_email", "message" => "Enter a valid email."],
      400,
    );
  }
  if (strlen($password) < 8 || strlen($password) > 128) {
    ff_json_out(
      [
        "ok" => false,
        "error" => "bad_password",
        "message" => "Password must be 8–128 characters.",
      ],
      400,
    );
  }

  $hash = password_hash($password, PASSWORD_DEFAULT);
  try {
    $stmt = $pdo->prepare(
      "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)",
    );
    $stmt->execute([$username, $email, $hash]);
  } catch (PDOException $e) {
    ff_json_out(
      [
        "ok" => false,
        "error" => "conflict",
        "message" => "Username or email already registered.",
      ],
      409,
    );
  }

  $userId = (int) $pdo->lastInsertId();
  session_regenerate_id(true);
  $_SESSION["user_id"] = $userId;
  $user = ff_user_public($pdo, $userId);
  ff_json_out(["ok" => true, "db" => true, "user" => $user], 201);
}

if ($action === "login") {
  $login = trim((string) ($body["login"] ?? $body["username"] ?? $body["email"] ?? ""));
  $password = (string) ($body["password"] ?? "");
  if ($login === "" || $password === "") {
    ff_json_out(
      ["ok" => false, "error" => "missing", "message" => "Login and password required."],
      400,
    );
  }

  $stmt = $pdo->prepare(
    "SELECT id, username, email, password_hash, created_at
     FROM users
     WHERE username = ? OR email = ?
     LIMIT 1",
  );
  $stmt->execute([$login, strtolower($login)]);
  $row = $stmt->fetch();
  if (!$row || !password_verify($password, $row["password_hash"])) {
    ff_json_out(
      ["ok" => false, "error" => "invalid_credentials", "message" => "Wrong login or password."],
      401,
    );
  }

  session_regenerate_id(true);
  $_SESSION["user_id"] = (int) $row["id"];
  ff_json_out([
    "ok" => true,
    "db" => true,
    "user" => [
      "id" => (int) $row["id"],
      "username" => $row["username"],
      "email" => $row["email"],
      "createdAt" => $row["created_at"],
    ],
  ]);
}

if ($action === "logout") {
  $_SESSION = [];
  if (ini_get("session.use_cookies")) {
    $p = session_get_cookie_params();
    setcookie(session_name(), "", time() - 42000, $p["path"], $p["domain"] ?? "", (bool) $p["secure"], (bool) $p["httponly"]);
  }
  session_destroy();
  ff_json_out(["ok" => true, "user" => null]);
}

ff_json_out(["ok" => false, "error" => "unknown_action"], 400);
