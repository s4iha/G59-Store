<?php
require_once './config/database.php';

$database = new Database();
$db = $database->getConnection();

try {
    // Get all users
    $query = "SELECT user_id, name, email, password FROM users";
    $stmt = $db->prepare($query);
    $stmt->execute();
    $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo "Users in Database:\n";
    echo str_repeat("=", 80) . "\n";
    foreach ($users as $user) {
        $passwordType = (strlen($user['password']) > 20 && strpos($user['password'], '$2') === 0) ? 'HASHED' : 'PLAINTEXT';
        printf("ID: %d | Name: %-20s | Email: %-30s | Password Type: %s\n", 
            $user['user_id'], 
            $user['name'], 
            $user['email'], 
            $passwordType
        );
        printf("  Password: %s\n", substr($user['password'], 0, 50) . (strlen($user['password']) > 50 ? '...' : ''));
    }
    
} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}
?>
