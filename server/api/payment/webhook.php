<?php
// CORS headers MUST be set first, before any other output
include_once '../../config/cors.php';

require '../../vendor/autoload.php';
include_once '../../config/database.php';

$rootPath = realpath(__DIR__ . '/../../');

$database = new Database();
$db = $database->getConnection();

// Load environment variables
$dotenv = Dotenv\Dotenv::createImmutable($rootPath);
$dotenv->load();

// Get and verify secret key
$secretKey = $_ENV['PAYMONGO_SECRET_KEY'] ?? null;
if (!$secretKey) {
    throw new Exception('PAYMONGO_SECRET_KEY not found in .env file');
}

// Set the webhook URL 
$webhookUrl = 'https://74b5791ddf9f.ngrok-free.app/G59/server/api/orders/create_order.php';

// Events to listen for
$events = ['payment.paid', 'payment.failed']; 

$paymentId = $payload['data']['attributes']['data']['id'];

// Check if the payment_id already exists
$query = "SELECT COUNT(*) FROM orders WHERE payment_id = :payment_id";
$stmt = $db->prepare($query);
$stmt->execute([':payment_id' => $paymentId]);
$exists = $stmt->fetchColumn();

if ($exists > 0) {
    error_log("Duplicate webhook event detected for payment_id: $paymentId");
    exit;
}

try {
    // Initialize HTTP client
    $client = new \GuzzleHttp\Client();

    // Send POST request to PayMongo API to create a webhook
    $response = $client->request('POST', 'https://api.paymongo.com/v1/webhooks', [
        'headers' => [
            'Authorization' => 'Basic ' . base64_encode($secretKey . ':'),
            'Content-Type' => 'application/json',
        ],
        'json' => [
            'data' => [
                'attributes' => [
                    'url' => $webhookUrl,
                    'events' => $events,
                    'livemode' => false, 
                ]
            ]
        ]
    ]);

    // Parse the response
    $responseBody = json_decode($response->getBody(), true);

    // Output the webhook details
    echo "Webhook created successfully:\n";
    echo "ID: " . $responseBody['data']['id'] . "\n";
    echo "URL: " . $responseBody['data']['attributes']['url'] . "\n";
    echo "Events: " . implode(', ', $responseBody['data']['attributes']['events']) . "\n";
} catch (Exception $e) {
    // Handle errors
    echo "Error creating webhook: " . $e->getMessage();
}
