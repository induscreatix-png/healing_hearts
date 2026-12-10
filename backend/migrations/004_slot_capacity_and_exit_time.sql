USE healing_hearts;

ALTER TABLE slots
    ADD COLUMN slot_end_time TIME NULL AFTER slot_time;

UPDATE slots
SET slot_end_time = slot_time
WHERE slot_end_time IS NULL;

ALTER TABLE slots
    MODIFY slot_end_time TIME NOT NULL;

UPDATE slots SET status='available';
