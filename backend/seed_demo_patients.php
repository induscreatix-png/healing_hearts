<?php
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require __DIR__.'/config.php';

$patients = [
    'Ali Hassan',
    'Fatima Noor',
    'Ahmed Khan',
    'Amina Raza',
    'Muhammad Usman',
    'Zoya Malik',
    'Hassan Tariq',
    'Mariam Shah',
    'Hamza Iqbal',
    'Iqra Ahmed',
    'Danish Khan',
    'Hira Qureshi',
    'Saad Mahmood',
    'Anum Farooq',
    'Omar Siddiqui',
];

$password = 'Patient123';
$passwordHash = password_hash($password, PASSWORD_DEFAULT);
$findUser = $pdo->prepare('SELECT id,role FROM users WHERE email=?');
$insertUser = $pdo->prepare('INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,\'patient\')');

$pdo->beginTransaction();
try {
    foreach ($patients as $index => $name) {
        $number = $index + 1;
        $email = sprintf('patient%02d@example.test', $number);

        $findUser->execute([$email]);
        $user = $findUser->fetch();

        if (!$user) {
            $insertUser->execute([$name, $email, $passwordHash]);
        } elseif ($user['role'] !== 'patient') {
            throw new RuntimeException("Cannot seed $email because it belongs to a non-patient account.");
        }
    }

    $pdo->commit();
    echo "Seeded 15 default patients.\n";
    echo "Password for every patient: $password\n";
    echo "Example login: patient01@example.test\n";
} catch (Throwable $error) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    throw $error;
}
