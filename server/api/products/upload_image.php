<?php
/**
 * API endpoint to upload product images
 * 
 * This endpoint handles file uploads for product images
 */

// Headers
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Define upload directory
$upload_dir = "../../../uploads/products/";


// Create directory if it doesn't exist
if (!file_exists($upload_dir)) {
    mkdir($upload_dir, 0777, true);
}

// Check if file was uploaded
if(isset($_FILES["image"])) {
    $file = $_FILES["image"];
    
    // Check for errors
    if($file["error"] > 0) {
        // Set response code - 400 bad request
        http_response_code(400);
        
        // Tell the user
        echo json_encode(array("message" => "Error: " . $file["error"]));
        exit;
    }
    
    // Check file type
    $allowed_types = array("image/jpeg", "image/jpg", "image/png");
    if(!in_array($file["type"], $allowed_types)) {
        // Set response code - 400 bad request
        http_response_code(400);
        
        // Tell the user
        echo json_encode(array("message" => "Error: Only JPG, JPEG, and PNG files are allowed."));
        exit;
    }
    
    // Generate unique filename
    $filename = uniqid() . "_" . basename($file["name"]);
    $target_file = $upload_dir . $filename;
    
    // Move uploaded file
    if(move_uploaded_file($file["tmp_name"], $target_file)) {
        // Create absolute url
        $protocol = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? "https" : "http";
        $host = $_SERVER['HTTP_HOST'];
        $image_url = $protocol . "://" . $host . "/g59/uploads/products/" . $filename;
        // Set response code - 201 created
        http_response_code(201);
        
        // Tell the user
        echo json_encode(array(
            "message" => "Image uploaded successfully.",
            "url" => $image_url 
        ));
    } else {
        // Set response code - 503 service unavailable
        http_response_code(503);
        
        // Tell the user
        echo json_encode(array("message" => "Unable to upload image."));
    }
} else {
    // Set response code - 400 bad request
    http_response_code(400);
    
    // Tell the user
    echo json_encode(array("message" => "No image file provided."));
}
?>