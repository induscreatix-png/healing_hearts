export const SLOT_PATIENT_LIMIT = 50;

export function countBookedAppointmentsForDate(appointments, date) {
    return appointments.filter(
        (appointment) => appointment.status === 'booked' && appointment.slot_date === date,
    ).length;
}

export function countBookedAppointmentsForSlot(appointments, slotId) {
    return appointments.filter(
        (appointment) => appointment.status === 'booked'
            && String(appointment.slot_id) === String(slotId),
    ).length;
}

export function getLocalDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
