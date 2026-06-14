<?php
require_once 'db.php';

$action = $_GET['action'] ?? '';
$data = json_decode(file_get_contents("php://input"), true) ?? $_POST;

if ($action === 'create_booking') {
    $client_id = $data['client_id'] ?? null;
    $service_type = $data['service_type'] ?? '';
    $problem_description = $data['problem_description'] ?? '';

    if (!$client_id || empty($service_type) || empty($problem_description)) {
        sendResponse(false, null, "Missing fields");
    }

    try {
        $stmt = $pdo->prepare("INSERT INTO mvp_bookings (client_id, service_type, problem_description, status) VALUES (?, ?, ?, 'Requested')");
        $stmt->execute([$client_id, $service_type, $problem_description]);
        sendResponse(true, ["booking_id" => $pdo->lastInsertId()], "Booking created");
    } catch (PDOException $e) {
        sendResponse(false, null, "Error: " . $e->getMessage());
    }
} 
elseif ($action === 'update_status') {
    $booking_id = $data['booking_id'] ?? null;
    $status = $data['status'] ?? ''; // Requested, Accepted, On The Way, Completed
    $provider_id = $data['provider_id'] ?? null;

    if (!$booking_id || empty($status)) {
        sendResponse(false, null, "Missing booking_id or status");
    }

    try {
        if ($provider_id && $status === 'Accepted') {
            // Assign provider when accepting
            $stmt = $pdo->prepare("UPDATE mvp_bookings SET status = ?, provider_id = ? WHERE id = ?");
            $stmt->execute([$status, $provider_id, $booking_id]);
        } else {
            $stmt = $pdo->prepare("UPDATE mvp_bookings SET status = ? WHERE id = ?");
            $stmt->execute([$status, $booking_id]);
        }
        sendResponse(true, null, "Status updated to $status");
    } catch (PDOException $e) {
        sendResponse(false, null, "Error: " . $e->getMessage());
    }
}
elseif ($action === 'get_bookings') {
    $user_id = $_GET['user_id'] ?? null;
    $role = $_GET['role'] ?? 'user';

    try {
        if ($role === 'provider') {
            // Show all 'Requested' OR bookings assigned to this provider
            $stmt = $pdo->prepare("SELECT b.*, u.name as client_name, u.email as client_email 
                                   FROM mvp_bookings b 
                                   JOIN users u ON b.client_id = u.id 
                                   WHERE b.status = 'Requested' OR b.provider_id = ? 
                                   ORDER BY b.created_at DESC");
            $stmt->execute([$user_id]);
        } elseif ($role === 'admin') {
            $stmt = $pdo->query("SELECT b.*, u.name as client_name, p.name as provider_name 
                                 FROM mvp_bookings b 
                                 JOIN users u ON b.client_id = u.id 
                                 LEFT JOIN users p ON b.provider_id = p.id
                                 ORDER BY b.created_at DESC");
        } else {
            // client
            if (!$user_id) sendResponse(false, null, "Missing user_id");
            $stmt = $pdo->prepare("SELECT b.*, p.name as provider_name, p.email as provider_email
                                   FROM mvp_bookings b 
                                   LEFT JOIN users p ON b.provider_id = p.id
                                   WHERE b.client_id = ? ORDER BY b.created_at DESC");
            $stmt->execute([$user_id]);
        }
        $bookings = $stmt->fetchAll(PDO::FETCH_ASSOC);
        sendResponse(true, $bookings, "Bookings fetched");
    } catch (PDOException $e) {
        sendResponse(false, null, "Error: " . $e->getMessage());
    }
}
else {
    sendResponse(false, null, "Invalid action");
}
?>
