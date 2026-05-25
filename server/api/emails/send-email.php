<?php
require './../../vendor/autoload.php';
include_once '../../config/cors.php';

// Load environment variables if you're using them
// Get absolute path to server directory
$rootPath = realpath(__DIR__ . '/../../');
    
// Debug log the absolute path
error_log("Absolute path to server root: " . $rootPath);
error_log("Checking for .env file at: " . $rootPath . '/.env');

// Verify .env file exists
if (!file_exists($rootPath . '/.env')) {
    throw new Exception('.env file not found at: ' . $rootPath . '/.env');
}

$dotenv = Dotenv\Dotenv::createImmutable($rootPath);
$dotenv->load();

// Configure error logging
ini_set('display_errors', 1);
ini_set('log_errors', 1);
error_reporting(E_ALL);
ini_set('error_log', realpath(__DIR__ . '/../../../logs/email.log'));

// Get input data
$data = json_decode(file_get_contents('php://input'), true);

// Log the incoming request
error_log("Email request received: " . json_encode($data));

// Validate input
if (!isset($data['order_reference']) || !isset($data['customer_email']) || !isset($data['customer_name'])) {
    error_log('Missing required fields for email');
    http_response_code(400);
    echo json_encode(['error' => 'Missing required fields']);
    exit;
}

// Extract data
$orderReference = $data['order_reference'];
$customerEmail = $data['customer_email'];
$customerName = $data['customer_name'];

// Extract data
$orderId = $data['order_id']; // Assuming you pass the order ID from the frontend

// Fetch the order from the database
$query = "SELECT order_number FROM orders WHERE id = ?";
$stmt = $db->prepare($query);
$stmt->bind_param("i", $orderId);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $order = $result->fetch_assoc();
    $orderReference = $order['order_number']; // Use the order_number as the reference
} else {
    error_log("Order not found for ID: " . $orderId);
    http_response_code(404);
    echo json_encode(['error' => 'Order not found']);
    exit;
}

// Base URL for the address form - adjust this to your actual frontend URL
$addressFormUrl = "http://localhost:5175/address-form?ref=" . urlencode($orderReference);

try {
    // Initialize email client (using PHPMailer)
    $mail = new PHPMailer\PHPMailer\PHPMailer(true);
    
    // Server settings - use environment variables or defaults
    $mail->isSMTP();
    $mail->Host = $_ENV['SMTP_HOST'] ?? 'smtp.mailtrap.io'; // Default for testing
    $mail->SMTPAuth = true;
    $mail->Username = $_ENV['SMTP_USERNAME'] ?? '';
    $mail->Password = $_ENV['SMTP_PASSWORD'] ?? '';
    $mail->SMTPSecure = PHPMailer\PHPMailer\PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port = $_ENV['SMTP_PORT'] ?? 587;
    
    // Recipients
    $mail->setFrom($_ENV['SMTP_FROM_EMAIL'] ?? 'noreply@g59merch.com', 'G59 Merch');
    $mail->addAddress($customerEmail, $customerName);
    
    // Content
    $mail->isHTML(true);
    $mail->Subject = 'Complete Your G59 Merch Order';
    
    // Get email template
    $templatePath = __DIR__ . '/templates/order-address.php';
    if (file_exists($templatePath)) {
        // Include the template file and capture its output
        ob_start();
        include $templatePath;
        $emailBody = ob_get_clean();
    } else {
        // Fallback to inline template if file doesn't exist
        $emailBody = getDefaultEmailTemplate($customerName, $orderReference, $addressFormUrl);
    }
    
    $mail->Body = $emailBody;
    
    // Plain text alternative
    $mail->AltBody = "Hello {$customerName},\n\nThank you for your purchase! Your payment has been successfully processed.\n\nTo complete your order, we need your shipping address. Please visit: {$addressFormUrl}?ref={$orderReference}&source=email\n\nOrder Reference: {$orderReference}\n\nThank you for shopping with G59 Merch!";
    
    // Send email
    $mail->send();
    
    // Log success
    error_log("Email sent successfully to {$customerEmail} for order {$orderReference}");
    
    // Return success response
    echo json_encode([
        'success' => true,
        'message' => 'Email sent successfully'
    ]);
    
} catch (Exception $e) {
    error_log("Email sending failed: " . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'error' => 'Email could not be sent',
        'details' => $e->getMessage()
    ]);
}

// Default email template function
function getDefaultEmailTemplate($customerName, $orderReference, $addressFormUrl) {
    return <<<HTML
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="padding: 20px; background-color: #f9f9f9; text-align: center;">
            <h1 style="color: #333; margin: 0;">G59 Merch</h1>
        </div>
        
        <div style="padding: 20px; background-color: #ffffff; border: 1px solid #eaeaea;">
            <h2 style="color: #333;">Complete Your Order</h2>
            
            <p>Hello {$customerName},</p>
            
            <p>Thank you for your purchase! Your payment has been successfully processed.</p>
            
            <p>To complete your order, we need your shipping address. Please click the button below to provide your shipping details:</p>
            
            <div style="text-align: center; margin: 30px 0;">
                <a 
                    href="{$addressFormUrl}?ref={$orderReference}&source=email"
                    style="background-color: #000000; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;"
                >
                    Complete Shipping Information
                </a>
            </div>
            
            <p>Order Reference: <strong>{$orderReference}</strong></p>
            
            <p>If you have any questions or need assistance, please contact our customer support.</p>
            
            <p>Thank you for shopping with G59 Merch!</p>
        </div>
        
        <div style="padding: 20px; background-color: #f9f9f9; text-align: center; font-size: 12px; color: #666;">
            <p>© 2023 G59 Merch. All rights reserved.</p>
            <p>If you did not make this purchase, please contact us immediately.</p>
        </div>
    </div>
HTML;
}
