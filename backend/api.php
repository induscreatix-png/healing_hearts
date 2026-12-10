<?php
require __DIR__.'/api/bootstrap.php';

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        fail('POST required', 405);
    }

    require __DIR__.'/config.php';
    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';
    $data = strpos($contentType, 'multipart/form-data') === 0
        ? $_POST
        : (json_decode(file_get_contents('php://input'), true) ?? []);
    $action = $_GET['action'] ?? '';

    $routes = [
        'register' => ['accounts', 'apiRegister'],
        'login' => ['accounts', 'apiLogin'],
        'profile' => ['profiles', 'apiGetProfile'],
        'profile_update' => ['profiles', 'apiUpdateProfile'],
        'doctors' => ['directories', 'apiListDoctors'],
        'patients' => ['directories', 'apiListPatients'],
        'articles' => ['directories', 'apiListArticles'],
        'users' => ['directories', 'apiListUsers'],
        'slots' => ['appointments', 'apiListSlots'],
        'appointments' => ['appointments', 'apiListAppointments'],
        'book' => ['appointments', 'apiBookAppointment'],
        'appointment_status' => ['appointments', 'apiUpdateAppointmentStatus'],
        'slot_create' => ['appointments', 'apiCreateSlot'],
        'records' => ['clinical', 'apiListClinicalDocuments'],
        'prescriptions' => ['clinical', 'apiListClinicalDocuments'],
        'record_create' => ['clinical', 'apiCreateClinicalDocument'],
        'prescription_create' => ['clinical', 'apiCreateClinicalDocument'],
        'doctor_create' => ['admin', 'apiCreateDoctor'],
        'patient_create' => ['admin', 'apiCreatePatient'],
        'doctor_update' => ['admin', 'apiUpdateDoctor'],
        'user_delete' => ['admin', 'apiDeleteUser'],
        'article_create' => ['admin', 'apiCreateArticle'],
        'gallery' => ['gallery', 'apiListGalleryPosts'],
        'gallery_create' => ['gallery', 'apiCreateGalleryPost'],
        'gallery_delete' => ['gallery', 'apiDeleteGalleryPost'],
    ];

    if (!isset($routes[$action])) {
        fail('Unknown action', 404);
    }

    [$module, $handler] = $routes[$action];
    require_once __DIR__.'/api/routes/'.$module.'.php';
    out(call_user_func($handler, $action, $data));
} catch (PDOException $error) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log($error->getMessage());
    fail('Database request failed; check setup or duplicate values', 500);
} catch (Throwable $error) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log($error->getMessage());
    fail('Server error', 500);
}
