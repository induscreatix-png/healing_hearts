<?php
function apiRegister($action, $data)
{
    global $pdo;

    need($data, ['name', 'email', 'password']);
    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        fail('Invalid email');
    }
    if (strlen($data['password']) < 8) {
        fail('Password must be at least 8 characters');
    }

    $role = $data['role'] ?? 'patient';
    if (!in_array($role, ['patient', 'doctor'], true)) {
        fail('Invalid account type');
    }
    if ($role === 'doctor') {
        need($data, ['specialization']);
    }

    $email = strtolower(trim($data['email']));
    $name = trim($data['name']);
    $pdo->beginTransaction();
    sql(
        'INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,?)',
        [$name, $email, password_hash($data['password'], PASSWORD_DEFAULT), $role],
    );
    if ($role === 'doctor') {
        sql(
            'INSERT INTO doctors(user_id,specialization,bio) VALUES(?,?,?)',
            [$pdo->lastInsertId(), trim($data['specialization']), trim($data['bio'] ?? '')],
        );
    }
    $pdo->commit();

    return apiLogin($action, ['email' => $email, 'password' => $data['password']]);
}

function apiLogin($action, $data)
{
    need($data, ['email', 'password']);
    $user = sql(
        'SELECT id,name,email,role,password_hash FROM users WHERE email=?',
        [strtolower(trim($data['email']))],
    )->fetch();
    if (!$user || !password_verify($data['password'], $user['password_hash'])) {
        fail('Invalid credentials', 401);
    }

    $token = bin2hex(random_bytes(32));
    sql(
        'INSERT INTO sessions(user_id,token_hash,expires_at) VALUES(?,?,DATE_ADD(NOW(),INTERVAL 12 HOUR))',
        [$user['id'], hash('sha256', $token)],
    );
    unset($user['password_hash']);
    return ['token' => $token, 'user' => $user];
}
