<?php
function apiCreateDoctor($action, $data)
{
    global $pdo;

    auth(['admin']);
    need($data, ['name', 'email', 'password', 'specialization']);
    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL) || strlen($data['password']) < 8) {
        fail('Valid email and 8+ character password required');
    }

    $pdo->beginTransaction();
    sql(
        'INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,"doctor")',
        [$data['name'], strtolower($data['email']), password_hash($data['password'], PASSWORD_DEFAULT)],
    );
    $userId = $pdo->lastInsertId();
    sql(
        'INSERT INTO doctors(user_id,specialization,bio) VALUES(?,?,?)',
        [$userId, $data['specialization'], $data['bio'] ?? ''],
    );
    $pdo->commit();
    return ['ok' => true];
}

function apiCreatePatient($action, $data)
{
    auth(['admin']);
    need($data, ['name', 'email', 'password']);

    $name = trim($data['name']);
    $email = strtolower(trim($data['email']));
    $password = $data['password'];
    if ($name === '' || strlen($name) > 120 || !filter_var($email, FILTER_VALIDATE_EMAIL)
        || strlen($email) > 190 || strlen($password) < 8) {
        fail('Enter a valid name, email, and password with at least 8 characters');
    }

    sql(
        'INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,?)',
        [$name, $email, password_hash($password, PASSWORD_DEFAULT), 'patient'],
    );
    return ['ok' => true];
}

function apiUpdateDoctor($action, $data)
{
    global $pdo;

    auth(['admin']);
    need($data, ['id', 'name', 'email', 'specialization']);
    $doctorId = (int)$data['id'];
    $name = trim($data['name']);
    $email = strtolower(trim($data['email']));
    $specialization = trim($data['specialization']);
    $bio = trim((string)($data['bio'] ?? ''));
    if ($doctorId < 1 || strlen($name) > 120 || strlen($email) > 190
        || strlen($specialization) > 150 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        fail('Enter a valid doctor name, email, and specialization');
    }

    $pdo->beginTransaction();
    $doctor = sql(
        "SELECT id FROM users WHERE id=? AND role='doctor' FOR UPDATE",
        [$doctorId],
    )->fetch();
    if (!$doctor) {
        $pdo->rollBack();
        fail('Doctor account not found', 404);
    }
    if (sql('SELECT 1 FROM users WHERE email=? AND id<>? LIMIT 1', [$email, $doctorId])->fetchColumn()) {
        $pdo->rollBack();
        fail('That email address is already in use');
    }

    sql('UPDATE users SET name=?,email=? WHERE id=?', [$name, $email, $doctorId]);
    sql('UPDATE doctors SET specialization=?,bio=? WHERE user_id=?', [$specialization, $bio, $doctorId]);
    $pdo->commit();
    return ['ok' => true];
}

function apiDeleteUser($action, $data)
{
    global $pdo;

    auth(['admin']);
    need($data, ['id']);
    $userId = (int)$data['id'];
    if ($userId < 1) {
        fail('Invalid account id');
    }

    $pdo->beginTransaction();
    $target = sql(
        'SELECT id,role,profile_picture FROM users WHERE id=? FOR UPDATE',
        [$userId],
    )->fetch();
    if (!$target) {
        $pdo->rollBack();
        fail('Account not found', 404);
    }
    if (!in_array($target['role'], ['doctor', 'patient'], true)) {
        $pdo->rollBack();
        fail('Only doctor and patient accounts can be deleted', 403);
    }

    if ($target['role'] === 'doctor') {
        sql('DELETE FROM medical_records WHERE doctor_id=?', [$userId]);
        sql('DELETE FROM prescriptions WHERE doctor_id=?', [$userId]);
        sql('DELETE FROM appointments WHERE doctor_id=?', [$userId]);
        sql('DELETE FROM slots WHERE doctor_id=?', [$userId]);
        sql('DELETE FROM doctors WHERE user_id=?', [$userId]);
    } else {
        sql(
            "UPDATE slots s JOIN appointments a ON a.slot_id=s.id SET s.status='available' WHERE a.patient_id=? AND a.status IN ('requested','booked') AND (s.slot_date>CURDATE() OR (s.slot_date=CURDATE() AND s.slot_time>CURTIME()))",
            [$userId],
        );
        sql('DELETE FROM medical_records WHERE patient_id=?', [$userId]);
        sql('DELETE FROM prescriptions WHERE patient_id=?', [$userId]);
        sql('DELETE FROM appointments WHERE patient_id=?', [$userId]);
    }

    sql('DELETE FROM users WHERE id=?', [$userId]);
    $pdo->commit();
    return removeProfilePicture($target['profile_picture'] ?? '');
}

function removeProfilePicture($picturePath)
{
    $prefix = 'uploads/profiles/';
    if (strpos($picturePath, $prefix) !== 0) {
        return ['ok' => true];
    }

    $pictureName = substr($picturePath, strlen($prefix));
    if ($pictureName === '' || basename($pictureName) !== $pictureName) {
        return ['ok' => true];
    }

    $pictureFile = API_ROOT.'/uploads/profiles/'.$pictureName;
    if (is_file($pictureFile) && !unlink($pictureFile)) {
        error_log('Deleted account but could not remove profile picture: '.$pictureFile);
        return ['ok' => true, 'warning' => 'Account deleted, but its profile picture could not be removed'];
    }
    return ['ok' => true];
}

function apiCreateArticle($action, $data)
{
    auth(['admin']);
    need($data, ['title', 'category', 'content']);
    sql(
        'INSERT INTO articles(title,category,content) VALUES(?,?,?)',
        [$data['title'], $data['category'], $data['content']],
    );
    return ['ok' => true];
}
