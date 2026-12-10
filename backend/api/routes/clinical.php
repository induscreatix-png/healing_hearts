<?php
function apiListClinicalDocuments($action, $data)
{
    $user = auth();
    $table = $action === 'records' ? 'medical_records' : 'prescriptions';
    $where = $user['role'] === 'admin'
        ? ''
        : ' WHERE x.'.($user['role'] === 'doctor' ? 'doctor_id' : 'patient_id').'=?';
    $params = $user['role'] === 'admin' ? [] : [$user['id']];
    return sql(
        "SELECT x.*,p.name patient_name,d.name doctor_name FROM $table x JOIN users p ON p.id=x.patient_id JOIN users d ON d.id=x.doctor_id".$where.' ORDER BY x.created_at DESC',
        $params,
    )->fetchAll();
}

function apiCreateClinicalDocument($action, $data)
{
    $user = auth(['doctor']);
    $isRecord = $action === 'record_create';
    need($data, $isRecord
        ? ['patient_id', 'diagnosis', 'treatment']
        : ['patient_id', 'medications']);
    $patientId = (int)$data['patient_id'];
    linkedPatient($user['id'], $patientId);

    if ($isRecord) {
        sql(
            'INSERT INTO medical_records(patient_id,doctor_id,diagnosis,treatment,notes) VALUES(?,?,?,?,?)',
            [$patientId, $user['id'], $data['diagnosis'], $data['treatment'], $data['notes'] ?? ''],
        );
    } else {
        sql(
            'INSERT INTO prescriptions(patient_id,doctor_id,medications,instructions) VALUES(?,?,?,?)',
            [$patientId, $user['id'], $data['medications'], $data['instructions'] ?? ''],
        );
    }
    return ['ok' => true];
}
