<?php
function apiListSlots($action, $data)
{
    $user = auth();
    $where = $user['role'] === 'doctor'
        ? ' WHERE s.doctor_id=?'
        : ($user['role'] === 'patient'
            ? " WHERE s.status='available'
               AND CONCAT(s.slot_date,' ',s.slot_time)>NOW()
               AND (SELECT COUNT(*) FROM appointments a
                    WHERE a.slot_id=s.id AND a.status='booked') < 50"
            : '');
    $params = $user['role'] === 'doctor' ? [$user['id']] : [];
    return sql(
        "SELECT s.*,
                (SELECT COUNT(*) FROM appointments a
                 WHERE a.slot_id=s.id AND a.status='booked') AS booked_count
         FROM slots s".$where." ORDER BY s.slot_date,s.slot_time",
        $params,
    )->fetchAll();
}

function apiListAppointments($action, $data)
{
    $user = auth();
    $where = $user['role'] === 'admin'
        ? ''
        : ' WHERE a.'.($user['role'] === 'doctor' ? 'doctor_id' : 'patient_id').'=?';
    $params = $user['role'] === 'admin' ? [] : [$user['id']];
    return sql(
        'SELECT a.*,s.slot_date,s.slot_time,s.slot_end_time,p.name patient_name,d.name doctor_name FROM appointments a JOIN slots s ON s.id=a.slot_id JOIN users p ON p.id=a.patient_id JOIN users d ON d.id=a.doctor_id'.$where.' ORDER BY s.slot_date DESC,s.slot_time DESC',
        $params,
    )->fetchAll();
}

function apiBookAppointment($action, $data)
{
    global $pdo;

    $user = auth(['patient']);
    need($data, ['doctor_id', 'slot_id']);
    $pdo->beginTransaction();
    $slot = sql(
        'SELECT * FROM slots WHERE id=? AND doctor_id=? FOR UPDATE',
        [(int)$data['slot_id'], (int)$data['doctor_id']],
    )->fetch();
    if (!$slot || $slot['status'] !== 'available' || strtotime($slot['slot_date'].' '.$slot['slot_time']) <= time()) {
        $pdo->rollBack();
        fail('Slot is no longer available');
    }
    $bookedCount = (int)sql(
        "SELECT COUNT(*) FROM appointments WHERE slot_id=? AND status='booked'",
        [$slot['id']],
    )->fetchColumn();
    if ($bookedCount >= 50) {
        $pdo->rollBack();
        fail('This appointment slot has reached the limit of 50 approved patients');
    }
    $alreadyApplied = sql(
        "SELECT id FROM appointments WHERE patient_id=? AND slot_id=? AND status IN ('requested','booked')",
        [$user['id'], $slot['id']],
    )->fetch();
    if ($alreadyApplied) {
        $pdo->rollBack();
        fail('You already applied for this appointment slot');
    }

    sql(
        "INSERT INTO appointments(patient_id,doctor_id,slot_id,status) VALUES(?,?,?,'requested')",
        [$user['id'], $slot['doctor_id'], $slot['id']],
    );
    $pdo->commit();
    return ['ok' => true];
}

function apiUpdateAppointmentStatus($action, $data)
{
    global $pdo;

    $user = auth(['patient', 'doctor']);
    need($data, ['id', 'status']);
    if (!in_array($data['status'], ['booked', 'rejected', 'cancelled', 'completed'], true)) {
        fail('Invalid status');
    }

    $pdo->beginTransaction();
    $appointment = sql(
        'SELECT a.*,s.slot_date,s.slot_time FROM appointments a JOIN slots s ON s.id=a.slot_id WHERE a.id=? FOR UPDATE',
        [(int)$data['id']],
    )->fetch();
    $canUpdate = false;
    if ($appointment && $user['role'] === 'patient' && $appointment['patient_id'] == $user['id']
        && in_array($appointment['status'], ['requested', 'booked'], true) && $data['status'] === 'cancelled') {
        $canUpdate = true;
    }
    if ($appointment && $user['role'] === 'doctor' && $appointment['doctor_id'] == $user['id']) {
        $canUpdate = ($appointment['status'] === 'requested' && in_array($data['status'], ['booked', 'rejected'], true))
            || ($appointment['status'] === 'booked' && in_array($data['status'], ['completed', 'cancelled'], true));
    }
    if (!$canUpdate) {
        $pdo->rollBack();
        fail('Cannot update appointment', 403);
    }
    if ($data['status'] === 'booked' && strtotime($appointment['slot_date'].' '.$appointment['slot_time']) <= time()) {
        $pdo->rollBack();
        fail('Cannot approve a past appointment');
    }

    if ($data['status'] === 'booked') {
        sql('SELECT * FROM slots WHERE id=? FOR UPDATE', [$appointment['slot_id']])->fetch();
        $bookedCount = (int)sql(
            "SELECT COUNT(*) FROM appointments
             WHERE slot_id=? AND status='booked'",
            [$appointment['slot_id']],
        )->fetchColumn();
        if ($bookedCount >= 50) {
            $pdo->rollBack();
            fail('This appointment slot has reached the limit of 50 approved patients');
        }
    }

    sql('UPDATE appointments SET status=? WHERE id=?', [$data['status'], $appointment['id']]);
    $pdo->commit();
    return ['ok' => true];
}

function apiCreateSlot($action, $data)
{
    $user = auth(['doctor']);
    need($data, ['slot_date', 'slot_time', 'slot_end_time']);
    if (strtotime($data['slot_date'].' '.$data['slot_time']) <= time()) {
        fail('Choose a future time');
    }
    if (strtotime($data['slot_date'].' '.$data['slot_end_time']) <= strtotime($data['slot_date'].' '.$data['slot_time'])) {
        fail('Exit time must be after coming time');
    }
    sql(
        'INSERT INTO slots(doctor_id,slot_date,slot_time,slot_end_time) VALUES(?,?,?,?)',
        [$user['id'], $data['slot_date'], $data['slot_time'], $data['slot_end_time']],
    );
    return ['ok' => true];
}
