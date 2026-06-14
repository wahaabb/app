<?php
require_once 'db.php';

$action = $_GET['action'] ?? 'get_services';

if ($action === 'get_services') {
    $services = [
        ["id" => 1, "name" => "Plumbing", "description" => "Leak repairs, pipe fitting, and general plumbing services", "price" => "Rs. 499", "icon" => "water"],
        ["id" => 2, "name" => "Electrical", "description" => "Wiring, appliance repair, and electrical system diagnostics", "price" => "Rs. 399", "icon" => "flash"],
        ["id" => 3, "name" => "AC Repair", "description" => "AC servicing, gas refilling, and maintenance", "price" => "Rs. 799", "icon" => "snow"],
        ["id" => 4, "name" => "Cleaning", "description" => "Deep cleaning for home and office spaces", "price" => "Rs. 999", "icon" => "color-wand"],
        ["id" => 5, "name" => "Carpentry", "description" => "Furniture repair, assembly, and custom woodwork", "price" => "Rs. 599", "icon" => "hammer"],
        ["id" => 6, "name" => "Painting", "description" => "Interior and exterior wall painting services", "price" => "Rs. 1299", "icon" => "brush"]
    ];
    sendResponse(true, $services, "Services fetched");
} else {
    sendResponse(false, null, "Invalid action");
}
?>
