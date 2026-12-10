USE healing_hearts;

UPDATE appointments SET status='booked' WHERE status='';
UPDATE slots s
JOIN appointments a ON a.slot_id=s.id
SET s.status='booked'
WHERE a.status='booked' AND s.status='';

ALTER TABLE slots
    MODIFY status ENUM('available','requested','booked') NOT NULL DEFAULT 'available';

ALTER TABLE appointments
    MODIFY status ENUM('requested','booked','completed','cancelled','rejected') NOT NULL DEFAULT 'requested',
    DROP INDEX slot_id,
    ADD INDEX idx_appointments_slot (slot_id);
