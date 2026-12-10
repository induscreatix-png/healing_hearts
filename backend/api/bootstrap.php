<?php
define('API_ROOT', dirname(__DIR__));

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: http://127.0.0.1:5173');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Cache-Control: no-store');

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

function fail($message, $status = 400)
{
    http_response_code($status);
    echo json_encode(['error' => $message]);
    exit;
}

function out($value)
{
    echo json_encode($value);
    exit;
}

function sql($query, $params = [])
{
    global $pdo;
    $statement = $pdo->prepare($query);
    $statement->execute($params);
    return $statement;
}

function need($data, $keys)
{
    foreach ($keys as $key) {
        if (!isset($data[$key]) || trim((string)$data[$key]) === '') {
            fail('Missing field: '.$key);
        }
    }
}

function saveProfilePicture($upload)
{
    if ($upload['error'] !== UPLOAD_ERR_OK) {
        fail('Profile picture upload failed');
    }
    if ($upload['size'] > 2 * 1024 * 1024) {
        fail('Profile picture must be 2 MB or smaller');
    }

    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($upload['tmp_name']);
    $extensions = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
    if (!isset($extensions[$mime])) {
        fail('Profile picture must be a JPG, PNG, or WebP image');
    }

    $directory = API_ROOT.'/uploads/profiles';
    if (!is_dir($directory) && !mkdir($directory, 0755, true) && !is_dir($directory)) {
        fail('Could not prepare profile picture storage', 500);
    }

    $filename = bin2hex(random_bytes(16)).'.'.$extensions[$mime];
    if (!move_uploaded_file($upload['tmp_name'], $directory.'/'.$filename)) {
        fail('Could not save profile picture', 500);
    }

    return 'uploads/profiles/'.$filename;
}

function authorizationHeader()
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if ($header !== '') {
        return $header;
    }
    if (!function_exists('getallheaders')) {
        return '';
    }

    $headers = getallheaders();
    if (!is_array($headers)) {
        return '';
    }
    foreach ($headers as $name => $value) {
        if (strcasecmp($name, 'Authorization') === 0) {
            return $value;
        }
    }
    return '';
}

function auth($roles = [])
{
    $header = authorizationHeader();
    if (!preg_match('/^Bearer ([a-f0-9]{64})$/', $header, $matches)) {
        fail('Please sign in', 401);
    }

    $user = sql(
        'SELECT u.id,u.name,u.email,u.role FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>NOW()',
        [hash('sha256', $matches[1])],
    )->fetch();
    if (!$user) {
        fail('Session expired', 401);
    }
    if ($roles && !in_array($user['role'], $roles, true)) {
        fail('Access denied', 403);
    }
    return $user;
}

function linkedPatient($doctorId, $patientId)
{
    $found = sql(
        "SELECT 1 FROM appointments WHERE doctor_id=? AND patient_id=? AND status IN ('booked','completed') LIMIT 1",
        [$doctorId, $patientId],
    )->fetchColumn();
    if (!$found) {
        fail('Patient must have an appointment with this doctor', 403);
    }
}
