<?php
function apiGetProfile($action, $data)
{
    $user = auth();
    return sql(
        'SELECT id,name,email,role,age,cnic,father_name,address,profile_picture FROM users WHERE id=?',
        [$user['id']],
    )->fetch();
}

function apiUpdateProfile($action, $data)
{
    $user = auth();
    $age = trim($data['age'] ?? '');
    $cnic = trim($data['cnic'] ?? '');
    $fatherName = trim($data['father_name'] ?? '');
    $address = trim($data['address'] ?? '');

    if ($age !== '' && (!ctype_digit($age) || (int)$age < 1 || (int)$age > 120)) {
        fail('Age must be between 1 and 120');
    }
    if (strlen($cnic) > 20 || ($cnic !== '' && !preg_match('/^[0-9-]+$/', $cnic))) {
        fail('Enter a valid CNIC using digits and hyphens');
    }
    if (strlen($fatherName) > 120) {
        fail('Father name must be 120 characters or fewer');
    }
    if (strlen($address) > 2000) {
        fail('Address must be 2000 characters or fewer');
    }

    $picturePath = null;
    if (isset($_FILES['profile_picture']) && $_FILES['profile_picture']['error'] !== UPLOAD_ERR_NO_FILE) {
        $picturePath = saveProfilePicture($_FILES['profile_picture']);
    }

    $params = [
        $age === '' ? null : (int)$age,
        $cnic === '' ? null : $cnic,
        $fatherName === '' ? null : $fatherName,
        $address === '' ? null : $address,
    ];
    $query = 'UPDATE users SET age=?,cnic=?,father_name=?,address=?';
    if ($picturePath !== null) {
        $query .= ',profile_picture=?';
        $params[] = $picturePath;
    }
    $query .= ' WHERE id=?';
    $params[] = $user['id'];
    sql($query, $params);

    return sql(
        'SELECT id,name,email,role,age,cnic,father_name,address,profile_picture FROM users WHERE id=?',
        [$user['id']],
    )->fetch();
}
