<?php
// CORS headers MUST be set first, before any other output
include_once '../../config/cors.php';
require '../../vendor/autoload.php';
include_once '../../config/database.php';

$database = new Database();
$db = $database->getConnection();

// Get the input data
$data = json_decode(file_get_contents('php://input'), true);

// Validate input
if (!isset($data['email']) || !isset($data['password']) || !isset($data['name'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Missing required fields']);
    exit;
}

$email = trim($data['email']);
$password = $data['password'];
$name = trim($data['name']);

// Validate email format
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid email format']);
    exit;
}

// Validate password length
if (strlen($password) < 6) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Password must be at least 6 characters']);
    exit;
}

// Check if user already exists
$checkQuery = "SELECT user_id FROM users WHERE email = ?";
$checkStmt = $db->prepare($checkQuery);
$checkStmt->bindParam(1, $email);
$checkStmt->execute();

if ($checkStmt->rowCount() > 0) {
    http_response_code(409);
    echo json_encode(['success' => false, 'message' => 'Email already registered']);
    exit;
}

// Hash the password
$hashedPassword = password_hash($password, PASSWORD_BCRYPT);

// Insert new user
$insertQuery = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";
$insertStmt = $db->prepare($insertQuery);
$insertStmt->bindParam(1, $name);
$insertStmt->bindParam(2, $email);
$insertStmt->bindParam(3, $hashedPassword);

try {
    if ($insertStmt->execute()) {
        $userId = $db->lastInsertId();
        echo json_encode([
            'success' => true,
            'message' => 'Registration successful',
            'user' => [
                'user_id' => $userId,
                'name' => $name,
                'email' => $email,
            ],
        ]);
    } else {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Registration failed']);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
}
