<?php
// CORS headers MUST be set first, before any other output
include_once '../../config/cors.php';

require '../../vendor/autoload.php';
use GuzzleHttp\Client;
use GuzzleHttp\Exception\RequestException;
include_once '../../config/database.php';

$database = new Database();
$db = $database->getConnection();

// Create logs directory if it doesn't exist
$logsDir = __DIR__ . '/../../logs';
if (!is_dir($logsDir)) {
    mkdir($logsDir, 0777, true);
}

// Configure error logging
ini_set('display_errors', 1);
ini_set('log_errors', 1);
error_reporting(E_ALL);
ini_set('error_log', $logsDir . '/payment.log');


// Load .env file
try {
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
    
    // Get and verify secret key
    $secret = $_ENV['PAYMONGO_SECRET_KEY'] ?? null;
    if (!$secret) {
        throw new Exception('PAYMONGO_SECRET_KEY not found in .env file');
    }
    
    // Log successful configuration
    error_log("Environment loaded successfully. Secret key exists.");
} catch (Exception $e) {
    error_log('Configuration error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Configuration error']);
    exit;
}

// Get and validate input data
$data = json_decode(file_get_contents('php://input'), true);
if (!isset($data['amount']) || !isset($data['items']) || empty($data['items'])) {
    error_log('Invalid input data received: ' . print_r($data, true));
    http_response_code(400);
    echo json_encode(['error' => 'Invalid input data']);
    exit;
}

// Extract billing details
$billing = $data['billing'];
$billingName = $billing['name'] ?? 'Unknown Name';
$billingEmail = $billing['email'] ?? 'unknown@example.com';

/**
 * Start - Validations
 */



/**
 * End - Validations
 */


try {
    $client = new Client();
    
    // Prepare line items with correct amount conversion
    $lineItems = array_map(function ($item) {
        global $db;

        if (!isset($item['product']['name'], $item['product']['price'], $item['quantity'])) {
            error_log('Invalid item data: ' . json_encode($item));
            return null; // Skip invalid items
        }

        // Get base price
        $basePrice = $item['product']['sale_price'] ?? $item['product']['price'];

        // Get variant price adjustment if variant exists
        $variantPriceAdjustment = 0;
        if (!empty($item['variant']['size']) && !empty($item['variant']['color']) && $db) {
            $variantQuery = "SELECT price_adjustment FROM product_variants 
                            WHERE product_id = :product_id 
                            AND size = :size 
                            AND color = :color";
            $variantStmt = $db->prepare($variantQuery);
            if ($variantStmt) {
                $variantStmt->execute([
                    ':product_id' => $item['product']['product_id'],
                    ':size' => $item['variant']['size'],
                    ':color' => $item['variant']['color']
                ]);
                $variantPriceAdjustment = $variantStmt->fetchColumn() ?: 0;
            }
        }

        // Calculate final price including variant adjustment
        $finalPrice = $basePrice + $variantPriceAdjustment;
        $priceInCents = (int)($finalPrice * 100); // Convert to cents
        
        error_log("Processing item: " . $item['product']['name'] . 
              " - Base Price: " . $basePrice . 
              " - Variant Adjustment: " . $variantPriceAdjustment . 
              " - Final Price: " . $finalPrice . " PHP");
        
        return [
            'currency' => 'PHP',
            'amount' => $priceInCents,
            'name' => trim($item['product']['name']),
            'description' => trim($item['product']['name']),
            'quantity' => (int)$item['quantity'],
            'product_id' => $item['product']['product_id'], 
            'variant' => [
            'size' => $item['variant']['size'] ?? null,
            'color' => $item['variant']['color'] ?? null,
        ],
        ];
    }, $data['items']);

    // Filter out null values
    $lineItems = array_filter($lineItems, function($item) {
        return $item !== null;
    });

    // Calculate and verify total amount
    $totalAmount = array_reduce($lineItems, function($carry, $item) {
        return $carry + ($item['amount'] * $item['quantity']);
    }, 0);

    error_log("Creating checkout session for total amount: " . ($totalAmount / 100) . " PHP");

    // Generate unique reference number
    $referenceNumber = 'G59_ORDER_' . time();
    
    $response = $client->request('POST', 'https://api.paymongo.com/v1/checkout_sessions', [
        'headers' => [
            'accept' => 'application/json',
            'authorization' => 'Basic ' . base64_encode($secret . ':'),
            'content-type' => 'application/json',
        ],
        'json' => [
            'data' => [
                'attributes' => [
                    'billing' => [
                        'name' => $billingName,
                        'email' => $billingEmail,
                    ],
                    'line_items' => array_map(function ($item) {
                    return [
                        'currency' => $item['currency'],
                        'amount' => $item['amount'],
                        'name' => $item['name'],
                        'description' => $item['description'],
                        'quantity' => $item['quantity'],
                    ];
                }, $lineItems),
                    'payment_method_types' => ['card', 'gcash', 'grab_pay'],
                    'send_email_receipt' => true,
                    'show_description' => true,
                    'show_line_items' => true,
                    'description' => 'G59 Merch Purchase - ' . $referenceNumber,
                    'success_url' => 'http://localhost:5174/success?ref=' . urlencode($referenceNumber),
                    'cancel_url' => 'http://localhost:5174/cart?session_id={CHECKOUT_SESSION_ID}',
                    'reference_number' => $referenceNumber,
                    'client_key' => getenv('PAYMONGO_PUBLIC_KEY'),
                    'metadata' => [
                        'order_id' => $referenceNumber,
                        'total_amount' => $totalAmount,
                        'line_items' => json_encode(array_map(function ($item) {
                        return [
                            'product_id' => $item['product_id'],
                            'quantity' => $item['quantity'],
                            'price' => $item['amount'] / 100, 
                            'variant' => [
                                'size' => $item['variant']['size'] ?? null,
                                'color' => $item['variant']['color'] ?? null,
                            ],
                        ];
                    }, $lineItems)),
                    ]
                ]
            ]
        ]
    ]);

    $checkout = json_decode($response->getBody(), true);
    
    // Enhanced logging
    error_log('PayMongo Request Headers: ' . json_encode($response->getHeaders()));
    error_log('PayMongo Response Status: ' . $response->getStatusCode());
    error_log('PayMongo Response Body: ' . json_encode($checkout));

    // Store checkout session in logs for debugging
    file_put_contents(
        $logsDir . '/checkout_sessions.log',
        date('Y-m-d H:i:s') . ' - Session ID: ' . $checkout['data']['id'] . "\n",
        FILE_APPEND
    );

    // Add debug logging
    error_log("Generated reference number: " . $referenceNumber);

    echo json_encode([
        'checkout_url' => $checkout['data']['attributes']['checkout_url'],
        'checkout_id' => $checkout['data']['id'],
        'reference' => $referenceNumber
    ]);

} catch (RequestException $e) {
    error_log('PayMongo API Error: ' . $e->getMessage());
    if ($e->hasResponse()) {
        $errorBody = $e->getResponse()->getBody();
        error_log('PayMongo Error Details: ' . $errorBody);
    }
    http_response_code(500);
    echo json_encode(['error' => 'Payment session creation failed']);
}
