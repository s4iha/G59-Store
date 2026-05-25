<?php
// CORS headers MUST be set first, before any other output
include_once '../../config/cors.php';
require '../../config/database.php';

// Set error handling
error_reporting(E_ALL);
ini_set('display_errors', 0);
set_error_handler(function($errno, $errstr, $errfile, $errline) {
    error_log("PHP Error [$errno]: $errstr in $errfile:$errline");
    return true;
});

$database = new Database();
$db = $database->getConnection();

// Get the input data
$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true);

error_log("=== Login Request ===");
error_log("Raw input: " . $rawInput);

$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';

// Validate input
if (empty($email) || empty($password)) {
    error_log("Missing email or password");
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Email and password are required']);
    exit;
}

error_log("Attempting login for email: $email");

try {
    // Check if the user exists
    $query = "SELECT * FROM users WHERE email = ?";
    $stmt = $db->prepare($query);
    $stmt->bindParam(1, $email);
    $stmt->execute();
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        error_log("User not found with email: $email");
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Invalid email or password']);
        exit;
    }

    error_log("User found: " . $user['name']);
    error_log("Password hash type: " . (strpos($user['password'], '$2') === 0 ? 'BCRYPT' : 'PLAINTEXT/UNKNOWN'));

    // Verify the password using password_verify for hashed passwords
    if (password_verify($password, $user['password'])) {
        error_log("Password verification successful for: $email");
        http_response_code(200);
        echo json_encode([
            'success' => true,
            'message' => 'Login successful',
            'user' => [
                'user_id' => $user['user_id'],
                'name' => $user['name'],
                'email' => $user['email'],
            ],
        ]);
    } else {
        error_log("Password verification failed for: $email");
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Invalid email or password']);
    }

} catch (Exception $e) {
    error_log("Login error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error: ' . $e->getMessage()]);
}
