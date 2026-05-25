<?php
require '../../vendor/autoload.php';
include_once '../../config/database.php';
include_once '../../config/cors.php';

$database = new Database();
$db = $database->getConnection();

try {
    // Get the raw payload
    $rawPayload = file_get_contents('php://input');
    error_log("Raw Webhook Payload: " . $rawPayload);

    // Decode the payload
    $payload = json_decode($rawPayload, true);

    // Log the decoded payload
    error_log("Decoded Webhook Payload: " . json_encode($payload));

    // Check if the payload is empty or invalid
    if (!$payload) {
        error_log("Invalid or empty payload received.");
        http_response_code(400);
        echo json_encode(['error' => 'Invalid payload']);
        exit;
    }

    // Verify the event type
    $eventType = $payload['data']['attributes']['type'] ?? null;

    if (!$eventType) {
        error_log("Event type not found in payload.");
        http_response_code(400);
        echo json_encode(['error' => 'Event type not found']);
        exit;
    }

    if ($eventType === 'payment.paid') {
        // Extract payment data
        $paymentData = $payload['data']['attributes']['data'] ?? null;
        if (!$paymentData) {
            error_log("Payment data not found in payload.");
            http_response_code(400);
            echo json_encode(['error' => 'Payment data not found']);
            exit;
        }

        // Extract metadata
        $metadata = $paymentData['attributes']['metadata'] ?? [];
        $referenceNumber = $metadata['order_id'] ?? null;
        $lineItems = json_decode($metadata['line_items'], true); // Decode the line_items string

        // Validate the line_items
        if (!is_array($lineItems)) {
            error_log("Invalid line_items format: " . $metadata['line_items']);
            http_response_code(400);
            echo json_encode(['error' => 'Invalid line_items format']);
            exit;
        }
        error_log("Line Items: " . json_encode($lineItems));

        $shippingAddress = $metadata['shipping_address'] ?? null;
        $billingAddress = $metadata['billing_address'] ?? null;

        // Validate required metadata
        if (!$referenceNumber) {
            error_log("Missing reference number in webhook payload.");
            http_response_code(400);
            echo json_encode(['error' => 'Missing reference number']);
            exit;
        }

        // Extract total amount
        $totalAmount = $paymentData['attributes']['amount'] / 100; // Convert from cents

        // Debug for duplicate webhooks and orders
        $paymentId = $payload['data']['attributes']['data']['id'] ?? null;

        // Check if the payment has already been processed
        $checkPaymentQuery = "SELECT COUNT(*) FROM orders WHERE payment_id = :payment_id";
        $checkPaymentStmt = $db->prepare($checkPaymentQuery);
        $checkPaymentStmt->execute([':payment_id' => $paymentId]);
        $paymentExists = $checkPaymentStmt->fetchColumn();

        if ($paymentExists > 0) {
            error_log("Duplicate webhook event detected for payment_id: " . $paymentId);
            http_response_code(200); // Acknowledge the webhook to prevent retries
            echo json_encode(['message' => 'Payment already processed']);
            exit;
        }

        // Insert the order into the database
        $query = "INSERT INTO orders (
            payment_id, 
            order_number, 
            customer_name,
            customer_email,
            customer_phone,
            total_amount, 
            status, 
            payment_status, 
            shipping_address, 
            billing_address, 
            created_at
        ) VALUES (
            :payment_id, 
            :order_number, 
            :customer_name,
            :customer_email,
            :customer_phone,
            :total_amount, 
            'Pending', 
            'Paid', 
            :shipping_address, 
            :billing_address, 
            NOW()
        )";
        
        $stmt = $db->prepare($query);
        $stmt->execute([
            ':payment_id' => $paymentId,
            ':order_number' => $referenceNumber,
            ':customer_name' => $paymentData['attributes']['billing']['name'] ?? null,
            ':customer_email' => $paymentData['attributes']['billing']['email'] ?? null,
            ':customer_phone' => $paymentData['attributes']['billing']['phone'] ?? null,
            ':total_amount' => $totalAmount,
            ':shipping_address' => $shippingAddress,
            ':billing_address' => $billingAddress
        ]);

        // Get the auto-incremented ID
        $orderId = $db->lastInsertId();

        // Generate the order number using the unique ID
        // $referenceNumber = 'G59_ORDER_' . $orderId;

        // Update the order with the generated order number
        $updateQuery = "UPDATE orders SET order_number = :order_number WHERE id = :id";
        $updateStmt = $db->prepare($updateQuery);
        $updateStmt->execute([
            ':order_number' => $referenceNumber,
            ':id' => $orderId
        ]);

        error_log("Order created successfully with order_number: " . $referenceNumber);

        // Insert the order items and sales records into the database
        $query = "INSERT INTO order_items (order_id, product_id, variant_id, quantity, price)
                  VALUES (:order_id, :product_id, :variant_id, :quantity, :price)";
        $stmt = $db->prepare($query);

        $salesQuery = "INSERT INTO sales (order_id, product_id, variant_id, quantity, total_price, created_at)
               VALUES (:order_id, :product_id, :variant_id, :quantity, :total_price, NOW())";
        $salesStmt = $db->prepare($salesQuery);


        foreach ($lineItems as $item) {
            $variantId = null;
            if (!empty($item['variant'])) {
                $variant = $item['variant'];
                $variantQuery = "SELECT id FROM product_variants 
                                WHERE product_id = :product_id 
                                AND size = :size 
                                AND color = :color 
                                LIMIT 1";
                $variantStmt = $db->prepare($variantQuery);
                $variantStmt->execute([
                    ':product_id' => $item['product_id'],
                    ':size' => $variant['size'] ?? null,
                    ':color' => $variant['color'] ?? null,
                ]);
                $variantId = $variantStmt->fetchColumn();
                error_log("Found variant_id: " . ($variantId ?? 'null') . " for product_id: " . $item['product_id']);
            }

            // Insert into order_items sales table
            $stmt->execute([
                ':order_id' => $orderId,
                ':product_id' => $item['product_id'],
                ':variant_id' => $variantId,
                ':quantity' => $item['quantity'],
                ':price' => $item['price']
            ]);
            
            $salesStmt->execute([
                ':order_id' => $orderId, // Use the ID of the newly created order
                ':product_id' => $item['product_id'],
                ':variant_id' => $variantId,
                ':quantity' => $item['quantity'],
                ':total_price' => $item['quantity'] * $item['price']
            ]);

            if ($variantId) {
                $updateVariantStockQuery = "UPDATE product_variants 
                                          SET stock = stock - :quantity 
                                          WHERE id = :variant_id";
                $updateVariantStockStmt = $db->prepare($updateVariantStockQuery);
                $updateVariantStockStmt->execute([
                    ':quantity' => $item['quantity'],
                    ':variant_id' => $variantId
                ]);
                error_log("Updated stock for variant_id: " . $variantId);
            }
        }

        foreach ($lineItems as $item) {
            if (!isset($item['product_id']) || empty($item['product_id'])) {
                error_log("Missing product_id for line item: " . json_encode($item));
                continue; // Skip this item
            }


            // Update stock in the products table
            try {
                $updateStockQuery = "UPDATE products SET stock = stock - :quantity WHERE product_id = :product_id";
            $updateStockStmt = $db->prepare($updateStockQuery);
            $updateStockStmt->execute([
                ':quantity' => $item['quantity'],
                ':product_id' => $item['product_id'],
            ]);
            error_log("Stock updated for product_id: " . $item['product_id']);
            } catch (Exception $e) {
                error_log("Failed to update stock for product_id: " . $item['product_id'] . ", Error: " . $e->getMessage());
            }
            
        }

        // Send email to the customer
        $customerEmail = $paymentData['attributes']['billing']['email'] ?? null;
        $customerName = $paymentData['attributes']['billing']['name'] ?? 'Customer';

        if ($customerEmail) {
            try {
                // Prepare email data
                $emailData = [
                    'order_reference' => $referenceNumber,
                    'customer_email' => $customerEmail,
                    'customer_name' => $customerName
                ];

                // Log the email attempt
                error_log("Attempting to send order confirmation email to: $customerEmail");

                // Send the email using our email service
                $client = new \GuzzleHttp\Client();
                $emailResponse = $client->request('POST', 'http://localhost/G59/server/api/emails/send-email.php', [
                    'json' => $emailData
                ]);

                $emailResult = json_decode($emailResponse->getBody()->getContents(), true);
                error_log("Email sending result: " . json_encode($emailResult));
            } catch (Exception $emailError) {
                // Log the error but don't fail the order process
                error_log("Failed to send order confirmation email: " . $emailError->getMessage());
            }
        }

        // Log success
        error_log("Order and items successfully added to the database. Order ID: $orderId");
        http_response_code(200);
        echo json_encode(['message' => 'Order created successfully']);
    } else {
        error_log("Unhandled event type: $eventType");
        http_response_code(400);
        echo json_encode(['error' => 'Unhandled event type']);
    }

    if ($eventType === 'payment.failed') {
        $paymentId = $payload['data']['attributes']['data']['id'] ?? null;

        // Update the order status to "Failed"
        $query = "UPDATE orders SET status = 'Failed', payment_status = 'Failed' WHERE payment_id = :payment_id";
        $stmt = $db->prepare($query);
        $stmt->execute([':payment_id' => $paymentId]);

        error_log("Payment failed for payment_id: " . $paymentId);
        http_response_code(200);
        echo json_encode(['message' => 'Payment failed event processed']);
        exit;
    }

} catch (Exception $e) {
    // Log the exception
    error_log("Error processing payment webhook: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Failed to process payment']);
}