function escapeHtml(value) {
    const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(value || '').replace(/[&<>"']/g, (character) => entities[character]);
}

export function printPrescription(prescription) {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(
        `<html><body><h1>Healing Hearts &amp; Mind</h1>` +
        `<h2>Prescription #${escapeHtml(prescription.id)}</h2>` +
        `<p>Patient: ${escapeHtml(prescription.patient_name)}</p>` +
        `<p>Doctor: ${escapeHtml(prescription.doctor_name)}</p>` +
        `<p>Medication: ${escapeHtml(prescription.medications)}</p>` +
        `<p>Instructions: ${escapeHtml(prescription.instructions)}</p>` +
        `<p>Date: ${escapeHtml(prescription.created_at)}</p></body></html>`,
    );
    printWindow.document.close();
    printWindow.print();
}
