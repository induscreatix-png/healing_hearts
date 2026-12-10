<?php
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require __DIR__.'/config.php';

$doctors = [
    ['Ayesha Malik', 'Cardiology', 'Focuses on preventive heart care and cardiovascular wellness.'],
    ['Hamza Siddiqui', 'Dermatology', 'Provides care for common skin, hair, and nail conditions.'],
    ['Sara Khan', 'Pediatrics', 'Supports children and families with compassionate primary care.'],
    ['Omar Farooq', 'Orthopedics', 'Helps patients manage bone, joint, and mobility concerns.'],
    ['Mariam Iqbal', 'Neurology', 'Evaluates and manages neurological health concerns.'],
    ['Usman Raza', 'Psychiatry', 'Offers supportive care for mental and emotional wellbeing.'],
    ['Zainab Ahmed', 'Gynecology', 'Provides women\'s health and routine gynecological care.'],
    ['Bilal Hussain', 'Ophthalmology', 'Provides eye examinations and general vision care.'],
    ['Hira Shah', 'Dentistry', 'Supports preventive dental care and oral health.'],
    ['Danish Ali', 'Endocrinology', 'Focuses on hormone-related and metabolic health.'],
    ['Noor Fatima', 'Family Medicine', 'Provides general care for patients across different life stages.'],
    ['Kashif Mehmood', 'Gastroenterology', 'Evaluates digestive health and related concerns.'],
    ['Anum Tariq', 'Oncology', 'Supports patients through cancer evaluation and care.'],
    ['Saad Qureshi', 'Pulmonology', 'Provides care for lung and respiratory health.'],
    ['Iqra Javed', 'Otolaryngology (ENT)', 'Evaluates ear, nose, and throat health concerns.'],
];

$findUser = $pdo->prepare('SELECT id,role FROM users WHERE email=?');
$insertUser = $pdo->prepare('INSERT INTO users(name,email,password_hash,role,profile_picture) VALUES(?,?,?,"doctor",?)');
$setPicture = $pdo->prepare("UPDATE users SET profile_picture=? WHERE id=? AND (profile_picture IS NULL OR profile_picture='')");
$upsertDoctor = $pdo->prepare('INSERT INTO doctors(user_id,specialization,bio) VALUES(?,?,?) ON DUPLICATE KEY UPDATE specialization=VALUES(specialization),bio=VALUES(bio)');

$pdo->beginTransaction();
try {
    foreach ($doctors as $index => [$name, $specialization, $bio]) {
        $number = $index + 1;
        $email = sprintf('demo.doctor%02d@example.test', $number);
        $picture = sprintf('uploads/doctors/doctor-%02d.jpg', $number);

        $findUser->execute([$email]);
        $user = $findUser->fetch();
        if (!$user) {
            $passwordHash = password_hash(bin2hex(random_bytes(32)), PASSWORD_DEFAULT);
            $insertUser->execute([$name, $email, $passwordHash, $picture]);
            $userId = (int)$pdo->lastInsertId();
        } else {
            if ($user['role'] !== 'doctor') {
                throw new RuntimeException("Cannot seed $email because it belongs to a non-doctor account.");
            }
            $userId = (int)$user['id'];
            $setPicture->execute([$picture, $userId]);
        }

        $upsertDoctor->execute([$userId, $specialization, $bio]);
    }

    $pdo->commit();
    echo 'Seeded 15 demo doctors. Add their photos to backend/uploads/doctors/ using the README filenames.'.PHP_EOL;
} catch (Throwable $error) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    throw $error;
}
