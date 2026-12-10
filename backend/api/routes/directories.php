<?php
function apiListDoctors($action, $data)
{
    return sql(
        'SELECT u.id,u.name,u.profile_picture,d.specialization,d.bio FROM doctors d JOIN users u ON u.id=d.user_id ORDER BY u.name',
    )->fetchAll();
}

function apiListPatients($action, $data)
{
    auth(['doctor']);
    return sql(
        "SELECT id,name,email,age,profile_picture FROM users WHERE role='patient' ORDER BY name",
    )->fetchAll();
}

function apiListArticles($action, $data)
{
    return sql(
        "SELECT * FROM articles ORDER BY CASE title WHEN 'Breast Cancer Awareness' THEN 0 WHEN 'Bone Disease Awareness: Osteoporosis' THEN 1 WHEN 'Diabetes Awareness' THEN 2 WHEN 'Heart Disease Awareness' THEN 3 WHEN 'Asthma Awareness' THEN 4 ELSE 5 END,created_at DESC",
    )->fetchAll();
}

function apiListUsers($action, $data)
{
    $user = auth(['admin', 'doctor']);
    if ($user['role'] === 'doctor') {
        return sql(
            "SELECT DISTINCT u.id,u.name,u.email,u.role FROM users u JOIN appointments a ON a.patient_id=u.id WHERE a.doctor_id=? AND a.status IN ('booked','completed')",
            [$user['id']],
        )->fetchAll();
    }

    return sql(
        'SELECT u.id,u.name,u.email,u.role,u.profile_picture,d.specialization,d.bio FROM users u LEFT JOIN doctors d ON d.user_id=u.id ORDER BY u.id DESC',
    )->fetchAll();
}
