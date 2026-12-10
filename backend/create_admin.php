<?php
// CLI only: php create_admin.php "Admin Name" "admin@example.com" "secure-password"
if(PHP_SAPI!=='cli'){http_response_code(403);exit('CLI only');}
if($argc!==4||strlen($argv[3])<8){exit('Usage: php create_admin.php "Admin Name" "admin@example.com" "password-at-least-8"'.PHP_EOL);}
require __DIR__.'/config.php';$s=$pdo->prepare("INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,'admin')");$s->execute([$argv[1],strtolower($argv[2]),password_hash($argv[3],PASSWORD_DEFAULT)]);echo "Admin created.
";
