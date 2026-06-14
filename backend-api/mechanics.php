<?php
require_once 'db.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $action = $_GET['action'] ?? 'list';
    
    if ($action === 'list') {
        $stmt = $pdo->prepare("SELECT id, name, email, phone, address, avatar, rating, total_ratings, service_categories FROM users WHERE role = 'provider'");
        $stmt->execute();
        $mechanics = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        foreach ($mechanics as &$m) {
            if ($m['service_categories']) {
                $m['service_categories'] = json_decode($m['service_categories'], true);
            }
        }
        sendResponse(true, $mechanics, "Mechanics fetched");
    } elseif ($action === 'saved') {
        $client_id = $_GET['client_id'] ?? null;
        if (!$client_id) sendResponse(false, null, "Client ID required");
        $stmt = $pdo->prepare("
            SELECT u.id, u.name, u.email, u.phone, u.address, u.avatar, u.rating, u.total_ratings, u.service_categories 
            FROM users u
            JOIN saved_mechanics sm ON sm.provider_id = u.id
            WHERE sm.client_id = ?
        ");
        $stmt->execute([$client_id]);
        $mechanics = $stmt->fetchAll(PDO::FETCH_ASSOC);
        sendResponse(true, $mechanics, "Saved mechanics fetched");
    }
    
} elseif ($method === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true) ?? $_POST;
    $action = $_GET['action'] ?? ($data['action'] ?? '');

    if ($action === 'rate') {
        $booking_id = $data['booking_id'] ?? null;
        $provider_id = $data['provider_id'] ?? null;
        $rating = $data['rating'] ?? null;

        if (!$booking_id || !$provider_id || !$rating) {
            sendResponse(false, null, "Missing required fields");
        }

        try {
            $pdo->beginTransaction();

            // Fetch current provider ratings
            $stmt = $pdo->prepare("SELECT rating, total_ratings FROM users WHERE id = ?");
            $stmt->execute([$provider_id]);
            $provider = $stmt->fetch(PDO::FETCH_ASSOC);

            if (!$provider) {
                $pdo->rollBack();
                sendResponse(false, null, "Provider not found");
            }

            $current_rating = (float) $provider['rating'];
            $total_ratings = (int) $provider['total_ratings'];

            // Calculate new rating
            $new_total = $total_ratings + 1;
            $new_rating = (($current_rating * $total_ratings) + $rating) / $new_total;

            // Update user
            $update = $pdo->prepare("UPDATE users SET rating = ?, total_ratings = ? WHERE id = ?");
            $update->execute([$new_rating, $new_total, $provider_id]);

            // Add is_rated column if not exists to mvp_bookings
            try {
                $pdo->exec("ALTER TABLE mvp_bookings ADD COLUMN is_rated BOOLEAN DEFAULT FALSE");
            } catch (PDOException $e) {}

            $updateBooking = $pdo->prepare("UPDATE mvp_bookings SET is_rated = TRUE WHERE id = ?");
            $updateBooking->execute([$booking_id]);

            $pdo->commit();
            sendResponse(true, null, "Rating submitted successfully");

        } catch (PDOException $e) {
            $pdo->rollBack();
            sendResponse(false, null, "Error: " . $e->getMessage());
        }
    } elseif ($action === 'save') {
        $client_id = $data['client_id'] ?? null;
        $provider_id = $data['provider_id'] ?? null;
        
        if (!$client_id || !$provider_id) sendResponse(false, null, "Missing fields");

        try {
            $stmt = $pdo->prepare("INSERT IGNORE INTO saved_mechanics (client_id, provider_id) VALUES (?, ?)");
            $stmt->execute([$client_id, $provider_id]);
            sendResponse(true, null, "Mechanic saved");
        } catch (PDOException $e) {
            sendResponse(false, null, "Error: " . $e->getMessage());
        }
    } elseif ($action === 'unsave') {
        $client_id = $data['client_id'] ?? null;
        $provider_id = $data['provider_id'] ?? null;
        
        if (!$client_id || !$provider_id) sendResponse(false, null, "Missing fields");

        try {
            $stmt = $pdo->prepare("DELETE FROM saved_mechanics WHERE client_id = ? AND provider_id = ?");
            $stmt->execute([$client_id, $provider_id]);
            sendResponse(true, null, "Mechanic unsaved");
        } catch (PDOException $e) {
            sendResponse(false, null, "Error: " . $e->getMessage());
        }
    }
}
?>
