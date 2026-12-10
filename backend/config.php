<?php
// XAMPP defaults; adjust if your MySQL credentials differ.
$pdo = new PDO('mysql:host=127.0.0.1;dbname=healing_hearts;charset=utf8mb4','root','',[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC,PDO::ATTR_EMULATE_PREPARES=>false]);
