<?php
require_once './config/database.php';

$database = new Database();
$db = $database->getConnection();

// Get table structure
$result = $db->query('DESCRIBE orders');
$columns = $result->fetchAll(PDO::FETCH_ASSOC);

echo "Orders Table Columns:\n";
echo str_repeat("=", 60) . "\n";
foreach ($columns as $col) {
    printf("%-25s %-30s %-10s\n", $col['Field'], $col['Type'], ($col['Null'] === 'YES' ? 'NULL' : 'NOT NULL'));
}
?>
